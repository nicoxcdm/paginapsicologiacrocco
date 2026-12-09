const { Router } = require('express');
const authRoutes = require('./auth.routes');
const publicRoutes = require('./public.routes');
const clinicRoutes = require('./clinic.routes');
const evaluationsRoutes = require('./evaluations.routes');
const patientRoutes = require('./patient.routes');

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'proyecto-crocco-api', timestamp: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/public', publicRoutes);
router.use('/clinic', clinicRoutes);
router.use('/evaluations', evaluationsRoutes);
router.use('/patient', patientRoutes);

module.exports = router;
