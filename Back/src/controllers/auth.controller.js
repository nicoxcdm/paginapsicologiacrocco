const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../db/prisma');
const env = require('../config/env');
const { sendVerificationCodeEmail, sendResetPasswordEmail } = require('../services/mail.service');

function signUserToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, fullName: user.fullName, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function generateSixDigitCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function register(req, res, next) {
  try {
    const { fullName, email, phone, password } = req.body || {};
    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({ error: 'Completá nombre, email, teléfono/WhatsApp y contraseña.' });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres.' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ error: 'Ya existe una cuenta registrada con ese email.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const code = generateSixDigitCode();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        fullName: fullName.trim(),
        phone: phone.trim(),
        role: 'PATIENT',
        emailVerified: false,
        verificationCode: code,
        verificationExpiresAt: expiresAt,
      },
    });

    const existingPatient = await prisma.patient.findFirst({
      where: {
        OR: [{ email: normalizedEmail }, { phone: phone.trim() }],
        userId: null,
      },
    });

    if (existingPatient) {
      await prisma.patient.update({
        where: { id: existingPatient.id },
        data: { userId: user.id },
      });
    } else {
      await prisma.patient.create({
        data: {
          userId: user.id,
          fullName: user.fullName,
          phone: phone.trim(),
          email: normalizedEmail,
        },
      });
    }

    await sendVerificationCodeEmail(user.email, user.fullName, code);

    return res.status(201).json({
      requiresVerification: true,
      email: user.email,
      message: 'Cuenta creada. Ingresá el código de 6 dígitos enviado a tu email.',
      ...(env.smtp.host ? {} : { devCode: code }),
    });
  } catch (err) {
    return next(err);
  }
}

async function verifyEmail(req, res, next) {
  try {
    const { email, code } = req.body || {};
    if (!email || !code) {
      return res.status(400).json({ error: 'Email y código de verificación requeridos.' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user) {
      return res.status(404).json({ error: 'Cuenta no encontrada.' });
    }
    if (user.emailVerified) {
      const token = signUserToken(user);
      return res.json({
        token,
        user: { id: user.id, email: user.email, fullName: user.fullName, phone: user.phone, role: user.role },
      });
    }
    if (
      user.verificationCode !== String(code).trim() ||
      !user.verificationExpiresAt ||
      user.verificationExpiresAt < new Date()
    ) {
      return res.status(400).json({ error: 'Código inválido o vencido.' });
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        verificationCode: null,
        verificationExpiresAt: null,
      },
    });

    const token = signUserToken(updated);
    return res.json({
      token,
      user: {
        id: updated.id,
        email: updated.email,
        fullName: updated.fullName,
        phone: updated.phone,
        role: updated.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function resendVerification(req, res, next) {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ error: 'Email requerido.' });

    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user) return res.status(404).json({ error: 'Cuenta no encontrada.' });
    if (user.emailVerified) return res.json({ message: 'Tu email ya está verificado.' });

    const code = generateSixDigitCode();
    await prisma.user.update({
      where: { id: user.id },
      data: {
        verificationCode: code,
        verificationExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    await sendVerificationCodeEmail(user.email, user.fullName, code);
    return res.json({
      message: 'Te enviamos un nuevo código de 6 dígitos.',
      ...(env.smtp.host ? {} : { devCode: code }),
    });
  } catch (err) {
    return next(err);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ error: 'Ingresá tu email.' });

    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user) {
      return res.json({ message: 'Si el correo existe, enviamos un código de 6 dígitos.' });
    }

    const code = generateSixDigitCode();
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetCode: code,
        resetExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    await sendResetPasswordEmail(user.email, user.fullName, code);
    return res.json({
      message: 'Se envió un código de recuperación de 6 dígitos a tu correo.',
      ...(env.smtp.host ? {} : { devCode: code }),
    });
  } catch (err) {
    return next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    const { email, code, newPassword } = req.body || {};
    if (!email || !code || !newPassword) {
      return res.status(400).json({ error: 'Completá email, código y nueva contraseña.' });
    }
    if (String(newPassword).length < 8) {
      return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 8 caracteres.' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (
      !user ||
      user.resetCode !== String(code).trim() ||
      !user.resetExpiresAt ||
      user.resetExpiresAt < new Date()
    ) {
      return res.status(400).json({ error: 'Código inválido o vencido.' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetCode: null,
        resetExpiresAt: null,
        emailVerified: true,
      },
    });

    return res.json({ message: 'Contraseña actualizada con éxito. Ya podés iniciar sesión.' });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña requeridos.' });
    }

    const user = await prisma.user.findUnique({ where: { email: String(email).toLowerCase().trim() } });
    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    if (user.role === 'PATIENT' && !user.emailVerified) {
      return res.status(403).json({
        error: 'Tenés que validar tu email antes de ingresar.',
        requiresVerification: true,
        email: user.email,
      });
    }

    const token = signUserToken(user);

    return res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role,
        matricula: user.matricula,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function me(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.sub },
      select: { id: true, email: true, fullName: true, phone: true, role: true, matricula: true },
    });
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado.' });
    return res.json({ user });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
  login,
  me,
};
