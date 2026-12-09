const { Router } = require('express');
const prisma = require('../db/prisma');
const { requireAuth } = require('../middlewares/auth.middleware');
const { sendNewAppointmentNotification } = require('../services/mail.service');

const router = Router();
router.use(requireAuth);

// GET /api/patient/appointments - Turnos del paciente logueado (sin notas clínicas privadas)
router.get('/appointments', async (req, res, next) => {
  try {
    const patient = await prisma.patient.findUnique({
      where: { userId: req.user.sub },
      select: { id: true },
    });

    if (!patient) {
      return res.json({ appointments: [] });
    }

    const appointments = await prisma.appointment.findMany({
      where: { patientId: patient.id },
      select: {
        id: true,
        date: true,
        modality: true,
        status: true,
        paymentStatus: true,
        cancelledLate: true,
      },
      orderBy: { date: 'desc' },
    });

    return res.json({ appointments });
  } catch (err) {
    return next(err);
  }
});

// POST /api/patient/appointments - Reservar turno usando los datos del usuario logueado
router.post('/appointments', async (req, res, next) => {
  try {
    const { date, time, modality } = req.body || {};
    if (!date || !time || !modality) {
      return res.status(400).json({ error: 'Elegí modalidad, fecha y horario disponible.' });
    }

    const appointmentDate = new Date(`${date}T${time}:00`);
    if (Number.isNaN(appointmentDate.getTime())) {
      return res.status(400).json({ error: 'Fecha u horario inválido.' });
    }

    const conflict = await prisma.appointment.findFirst({
      where: {
        date: appointmentDate,
        status: { notIn: ['CANCELADO', 'CANCELADO_SOBRE_LA_HORA'] },
      },
    });

    if (conflict) {
      return res.status(409).json({ error: 'Ese horario acaba de ser tomado. Elegí otro disponible.' });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.sub },
      include: { patient: true },
    });
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado.' });

    let patientId = user.patient?.id || null;
    if (!patientId) {
      const createdPatient = await prisma.patient.create({
        data: {
          userId: user.id,
          fullName: user.fullName,
          phone: user.phone || 'Sin teléfono',
          email: user.email,
        },
      });
      patientId = createdPatient.id;
    }

    const appointment = await prisma.appointment.create({
      data: {
        patientId,
        guestName: user.fullName,
        guestPhone: user.phone || 'Sin teléfono',
        guestEmail: user.email,
        date: appointmentDate,
        modality: modality === 'VIRTUAL' ? 'VIRTUAL' : 'PRESENCIAL',
        status: 'PENDIENTE',
        paymentStatus: 'PENDIENTE',
      },
    });

    sendNewAppointmentNotification(appointment).catch((mailErr) => {
      console.error('[Mail] Error enviando aviso de turno:', mailErr.message);
    });

    return res.status(201).json({
      message: 'Turno solicitado con éxito. Te vamos a confirmar a la brevedad.',
      appointment,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
