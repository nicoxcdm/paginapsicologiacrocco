const prisma = require('../db/prisma');
const { sendNewAppointmentNotification } = require('../services/mail.service');

function parseTimeToMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(total) {
  const h = String(Math.floor(total / 60)).padStart(2, '0');
  const m = String(total % 60).padStart(2, '0');
  return `${h}:${m}`;
}

// GET /api/public/slots?date=YYYY-MM-DD&modality=PRESENCIAL|VIRTUAL
async function getAvailableSlots(req, res, next) {
  try {
    const { date, modality } = req.query;
    if (!date) {
      return res.status(400).json({ error: 'Parámetro date (YYYY-MM-DD) requerido.' });
    }

    const dayStart = new Date(`${date}T00:00:00`);
    const dayEnd = new Date(`${date}T23:59:59.999`);
    if (Number.isNaN(dayStart.getTime())) {
      return res.status(400).json({ error: 'Formato de fecha inválido.' });
    }

    const dayOfWeek = dayStart.getDay();

    const [rules, blocked, existingAppointments] = await Promise.all([
      prisma.availabilityRule.findMany({
        where: { dayOfWeek, isActive: true },
      }),
      prisma.blockedSlot.findMany({
        where: { date: { gte: dayStart, lte: dayEnd } },
      }),
      prisma.appointment.findMany({
        where: {
          date: { gte: dayStart, lte: dayEnd },
          status: { notIn: ['CANCELADO', 'CANCELADO_SOBRE_LA_HORA'] },
        },
        select: { date: true },
      }),
    ]);

    // Si hay un bloqueo de día completo
    if (blocked.some((b) => !b.startTime)) {
      return res.json({ date, slots: [] });
    }

    const bookedTimes = new Set(
      existingAppointments.map((a) => {
        const d = new Date(a.date);
        return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      })
    );

    const slotsSet = new Set();
    for (const rule of rules) {
      if (modality && rule.modality !== 'AMBAS' && rule.modality !== modality) {
        continue;
      }
      const startMin = parseTimeToMinutes(rule.startTime);
      const endMin = parseTimeToMinutes(rule.endTime);
      const step = rule.slotMinutes || 50;

      for (let t = startMin; t + step <= endMin; t += 60) {
        const hhmm = minutesToTime(t);
        const isBlocked = blocked.some(
          (b) => b.startTime && b.endTime && t >= parseTimeToMinutes(b.startTime) && t < parseTimeToMinutes(b.endTime)
        );
        if (!isBlocked && !bookedTimes.has(hhmm)) {
          slotsSet.add(hhmm);
        }
      }
    }

    return res.json({ date, slots: Array.from(slotsSet).sort() });
  } catch (err) {
    return next(err);
  }
}

// POST /api/public/appointments
async function createPublicAppointment(req, res, next) {
  try {
    const { guestName, guestPhone, guestEmail, reason, date, time, modality } = req.body || {};
    if (!guestName || !guestPhone || !date || !time || !modality) {
      return res.status(400).json({
        error: 'Completá nombre, teléfono/WhatsApp, fecha, horario y modalidad.',
      });
    }

    const appointmentDate = new Date(`${date}T${time}:00`);
    if (Number.isNaN(appointmentDate.getTime())) {
      return res.status(400).json({ error: 'Fecha u horario inválido.' });
    }

    // Verificar que no exista otro turno activo en ese horario
    const conflict = await prisma.appointment.findFirst({
      where: {
        date: appointmentDate,
        status: { notIn: ['CANCELADO', 'CANCELADO_SOBRE_LA_HORA'] },
      },
    });

    if (conflict) {
      return res.status(409).json({ error: 'Ese horario acaba de ser tomado. Elegí otro disponible.' });
    }

    // Buscar si ya existe un paciente con ese teléfono o email para vincularlo automáticamente
    const existingPatient = await prisma.patient.findFirst({
      where: {
        OR: [
          { phone: guestPhone.trim() },
          ...(guestEmail ? [{ email: guestEmail.trim().toLowerCase() }] : []),
        ],
      },
    });

    const appointment = await prisma.appointment.create({
      data: {
        patientId: existingPatient ? existingPatient.id : null,
        guestName: guestName.trim(),
        guestPhone: guestPhone.trim(),
        guestEmail: guestEmail ? guestEmail.trim().toLowerCase() : null,
        reason: reason ? reason.trim() : null,
        date: appointmentDate,
        modality: modality === 'VIRTUAL' ? 'VIRTUAL' : 'PRESENCIAL',
        status: 'PENDIENTE',
        paymentStatus: 'PENDIENTE',
      },
    });

    // Notificar por mail de forma no bloqueante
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
}

module.exports = { getAvailableSlots, createPublicAppointment };
