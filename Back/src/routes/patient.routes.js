const { Router } = require('express');
const prisma = require('../db/prisma');
const { requireAuth } = require('../middlewares/auth.middleware');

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
        reason: true,
        cancelledLate: true,
      },
      orderBy: { date: 'desc' },
    });

    return res.json({ appointments });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
