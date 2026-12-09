const nodemailer = require('nodemailer');
const env = require('../config/env');

function createTransporter() {
  if (!env.smtp.host || !env.smtp.user) return null;
  return nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
}

async function sendNewAppointmentNotification(appointment) {
  const transporter = createTransporter();
  if (!transporter || !env.smtp.notifyEmail) {
    console.log('[Mail] SMTP no configurado. Nuevo turno registrado:', {
      paciente: appointment.guestName,
      fecha: appointment.date,
      modalidad: appointment.modality,
    });
    return;
  }

  const dateStr = new Date(appointment.date).toLocaleString('es-AR', {
    dateStyle: 'full',
    timeStyle: 'short',
  });

  await transporter.sendMail({
    from: env.smtp.from,
    to: env.smtp.notifyEmail,
    subject: `Nuevo turno solicitado: ${appointment.guestName} (${appointment.modality})`,
    html: `
      <h2>Nuevo turno desde la web</h2>
      <p><strong>Paciente:</strong> ${appointment.guestName}</p>
      <p><strong>Teléfono / WhatsApp:</strong> ${appointment.guestPhone}</p>
      <p><strong>Email:</strong> ${appointment.guestEmail || 'No informado'}</p>
      <p><strong>Modalidad:</strong> ${appointment.modality}</p>
      <p><strong>Fecha y hora:</strong> ${dateStr}</p>
    `,
  });
}

async function sendVerificationCodeEmail(email, fullName, code) {
  const transporter = createTransporter();
  if (!transporter) {
    console.log(`[Mail] Código de verificación para ${email}: ${code}`);
    return;
  }

  await transporter.sendMail({
    from: env.smtp.from,
    to: email,
    subject: 'Código de verificación de cuenta | Lic. Benjamín Crocco',
    html: `
      <h2>Hola ${fullName},</h2>
      <p>Tu código de verificación de 6 dígitos es:</p>
      <p style="font-size:28px;font-weight:bold;letter-spacing:4px;color:#2e6a6e;">${code}</p>
      <p>Este código vence en 15 minutos.</p>
    `,
  });
}

async function sendResetPasswordEmail(email, fullName, code) {
  const transporter = createTransporter();
  if (!transporter) {
    console.log(`[Mail] Código de recuperación para ${email}: ${code}`);
    return;
  }

  await transporter.sendMail({
    from: env.smtp.from,
    to: email,
    subject: 'Recuperar contraseña | Lic. Benjamín Crocco',
    html: `
      <h2>Hola ${fullName},</h2>
      <p>Recibimos una solicitud para restablecer tu contraseña. Tu código de 6 dígitos es:</p>
      <p style="font-size:28px;font-weight:bold;letter-spacing:4px;color:#2e6a6e;">${code}</p>
      <p>Este código vence en 15 minutos. Si no solicitaste este cambio, ignorá este correo.</p>
    `,
  });
}

module.exports = {
  sendNewAppointmentNotification,
  sendVerificationCodeEmail,
  sendResetPasswordEmail,
};
