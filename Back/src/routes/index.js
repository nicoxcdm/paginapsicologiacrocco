const { Router } = require('express');
const authRoutes = require('./auth.routes');
const publicRoutes = require('./public.routes');
const clinicRoutes = require('./clinic.routes');
const evaluationsRoutes = require('./evaluations.routes');
const patientRoutes = require('./patient.routes');
const articlesRoutes = require('./articles.routes');
const { authLimiter, publicLimiter } = require('../middlewares/rateLimiter.middleware');

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'proyecto-crocco-api', timestamp: new Date().toISOString() });
});

router.use('/auth', authLimiter, authRoutes);
router.use('/public', publicLimiter, publicRoutes);
router.use('/clinic', clinicRoutes);
router.use('/evaluations', evaluationsRoutes);
router.use('/patient', patientRoutes);
router.use('/articles', articlesRoutes);

module.exports = router;
