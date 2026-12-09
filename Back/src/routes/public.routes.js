const { Router } = require('express');
const { getAvailableSlots, createPublicAppointment } = require('../controllers/public.controller');

const router = Router();

router.get('/slots', getAvailableSlots);
router.post('/appointments', createPublicAppointment);

module.exports = router;
