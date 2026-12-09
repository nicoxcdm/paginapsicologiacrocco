const path = require('path');
const fs = require('fs');
const prisma = require('../db/prisma');

// ==========================================
// AGENDA Y TURNOS (CLÍNICA)
// ==========================================
async function listAppointments(req, res, next) {
  try {
    const { from, to, status, paymentStatus } = req.query;
    const where = {};
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to) where.date.lte = new Date(to);
    }
    if (status) where.status = status;
    if (paymentStatus) where.paymentStatus = paymentStatus;

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        patient: { select: { id: true, fullName: true, phone: true } },
      },
      orderBy: { date: 'asc' },
    });

    return res.json({ appointments });
  } catch (err) {
    return next(err);
  }
}

async function createAppointment(req, res, next) {
  try {
    const { patientId, guestName, guestPhone, guestEmail, reason, date, modality, feeAmount, internalNotes } =
      req.body || {};

    if (!date || (!patientId && (!guestName || !guestPhone))) {
      return res.status(400).json({ error: 'Indicá fecha y un paciente (o nombre y teléfono).' });
    }

    let resolvedName = guestName;
    let resolvedPhone = guestPhone;
    let resolvedEmail = guestEmail || null;

    if (patientId) {
      const patient = await prisma.patient.findUnique({ where: { id: patientId } });
      if (!patient) return res.status(404).json({ error: 'Paciente no encontrado.' });
      resolvedName = patient.fullName;
      resolvedPhone = patient.phone;
      resolvedEmail = patient.email;
    }

    const appointment = await prisma.appointment.create({
      data: {
        patientId: patientId || null,
        guestName: resolvedName,
        guestPhone: resolvedPhone,
        guestEmail: resolvedEmail,
        reason: reason || null,
        date: new Date(date),
        modality: modality || 'PRESENCIAL',
        status: 'CONFIRMADO',
        paymentStatus: 'PENDIENTE',
        feeAmount: feeAmount !== undefined && feeAmount !== '' ? Number(feeAmount) : null,
        internalNotes: internalNotes || null,
      },
    });

    return res.status(201).json({ appointment });
  } catch (err) {
    return next(err);
  }
}

async function updateAppointment(req, res, next) {
  try {
    const { id } = req.params;
    const { date, modality, status, paymentStatus, feeAmount, cancelledLate, internalNotes, patientId } =
      req.body || {};

    const data = {};
    if (date !== undefined) data.date = new Date(date);
    if (modality !== undefined) data.modality = modality;
    if (feeAmount !== undefined) data.feeAmount = feeAmount === '' || feeAmount === null ? null : Number(feeAmount);
    if (internalNotes !== undefined) data.internalNotes = internalNotes;
    if (patientId !== undefined) data.patientId = patientId || null;

    // Regla clave del consultorio: si se cancela sobre la hora, queda automáticamente como ADEUDADO
    if (cancelledLate === true || status === 'CANCELADO_SOBRE_LA_HORA') {
      data.status = 'CANCELADO_SOBRE_LA_HORA';
      data.cancelledLate = true;
      data.paymentStatus = paymentStatus || 'ADEUDADO';
    } else {
      if (status !== undefined) data.status = status;
      if (cancelledLate !== undefined) data.cancelledLate = cancelledLate;
      if (paymentStatus !== undefined) data.paymentStatus = paymentStatus;
    }

    const appointment = await prisma.appointment.update({
      where: { id },
      data,
    });

    return res.json({ appointment });
  } catch (err) {
    return next(err);
  }
}

// ==========================================
// PACIENTES (CLÍNICA)
// ==========================================
async function listPatients(req, res, next) {
  try {
    const { q } = req.query;
    const where = q
      ? {
          OR: [
            { fullName: { contains: String(q), mode: 'insensitive' } },
            { phone: { contains: String(q), mode: 'insensitive' } },
            { email: { contains: String(q), mode: 'insensitive' } },
          ],
        }
      : {};

    const patients = await prisma.patient.findMany({
      where,
      include: {
        _count: { select: { appointments: true, evolutions: true } },
        appointments: {
          where: { paymentStatus: 'ADEUDADO' },
          select: { id: true, feeAmount: true },
        },
      },
      orderBy: { fullName: 'asc' },
    });

    return res.json({ patients });
  } catch (err) {
    return next(err);
  }
}

async function getPatientDetail(req, res, next) {
  try {
    const { id } = req.params;
    const patient = await prisma.patient.findUnique({
      where: { id },
      include: {
        appointments: { orderBy: { date: 'desc' } },
        evolutions: {
          orderBy: { sessionDate: 'desc' },
          include: { attachments: true },
        },
        attachments: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!patient) return res.status(404).json({ error: 'Paciente no encontrado.' });
    return res.json({ patient });
  } catch (err) {
    return next(err);
  }
}

async function createPatient(req, res, next) {
  try {
    const { fullName, phone, email, birthDate, initialReason, modality, notes } = req.body || {};
    if (!fullName || !phone) {
      return res.status(400).json({ error: 'Nombre completo y teléfono son obligatorios.' });
    }

    const patient = await prisma.patient.create({
      data: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email ? email.trim().toLowerCase() : null,
        birthDate: birthDate ? new Date(birthDate) : null,
        initialReason: initialReason || null,
        modality: modality || 'PRESENCIAL',
        notes: notes || null,
      },
    });

    return res.status(201).json({ patient });
  } catch (err) {
    return next(err);
  }
}

async function updatePatient(req, res, next) {
  try {
    const { id } = req.params;
    const { fullName, phone, email, birthDate, initialReason, modality, notes, isActive } = req.body || {};
    const patient = await prisma.patient.update({
      where: { id },
      data: {
        ...(fullName !== undefined && { fullName: fullName.trim() }),
        ...(phone !== undefined && { phone: phone.trim() }),
        ...(email !== undefined && { email: email ? email.trim().toLowerCase() : null }),
        ...(birthDate !== undefined && { birthDate: birthDate ? new Date(birthDate) : null }),
        ...(initialReason !== undefined && { initialReason }),
        ...(modality !== undefined && { modality }),
        ...(notes !== undefined && { notes }),
        ...(isActive !== undefined && { isActive }),
      },
    });
    return res.json({ patient });
  } catch (err) {
    return next(err);
  }
}

// ==========================================
// EVOLUCIONES Y ADJUNTOS CLÍNICOS
// ==========================================
async function addEvolution(req, res, next) {
  try {
    const { patientId } = req.params;
    const { sessionDate, content } = req.body || {};
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'La nota de evolución no puede estar vacía.' });
    }

    const evolution = await prisma.clinicalEvolution.create({
      data: {
        patientId,
        sessionDate: sessionDate ? new Date(sessionDate) : new Date(),
        content: content.trim(),
      },
      include: { attachments: true },
    });

    return res.status(201).json({ evolution });
  } catch (err) {
    return next(err);
  }
}

async function updateEvolution(req, res, next) {
  try {
    const { id } = req.params;
    const { sessionDate, content } = req.body || {};
    const evolution = await prisma.clinicalEvolution.update({
      where: { id },
      data: {
        ...(sessionDate !== undefined && { sessionDate: new Date(sessionDate) }),
        ...(content !== undefined && { content: content.trim() }),
      },
      include: { attachments: true },
    });
    return res.json({ evolution });
  } catch (err) {
    return next(err);
  }
}

async function uploadClinicalAttachment(req, res, next) {
  try {
    const { patientId } = req.params;
    const { evolutionId } = req.body || {};
    if (!req.file) {
      return res.status(400).json({ error: 'Adjuntá un archivo válido.' });
    }

    const attachment = await prisma.clinicalAttachment.create({
      data: {
        patientId,
        evolutionId: evolutionId || null,
        originalName: req.file.originalname,
        fileName: req.file.filename,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
        storagePath: `clinical/${req.file.filename}`,
      },
    });

    return res.status(201).json({ attachment });
  } catch (err) {
    return next(err);
  }
}

async function downloadClinicalAttachment(req, res, next) {
  try {
    const { id } = req.params;
    const attachment = await prisma.clinicalAttachment.findUnique({ where: { id } });
    if (!attachment) return res.status(404).json({ error: 'Archivo no encontrado.' });

    const uploadsRoot = path.resolve(__dirname, '..', '..', 'uploads');
    const fullPath = path.resolve(uploadsRoot, attachment.storagePath);
    if (!fullPath.startsWith(uploadsRoot + path.sep) || !fs.existsSync(fullPath)) {
      return res.status(404).json({ error: 'El archivo físico no existe en el servidor.' });
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.download(fullPath, attachment.originalName);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listAppointments,
  createAppointment,
  updateAppointment,
  listPatients,
  getPatientDetail,
  createPatient,
  updatePatient,
  addEvolution,
  updateEvolution,
  uploadClinicalAttachment,
  downloadClinicalAttachment,
};
