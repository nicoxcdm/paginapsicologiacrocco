const { Router } = require('express');
const { requireAuth, requireProfessional } = require('../middlewares/auth.middleware');
const { clinicalUpload } = require('../middlewares/upload.middleware');
const {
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
} = require('../controllers/clinic.controller');

const router = Router();
router.use(requireAuth, requireProfessional);

// Agenda y turnos
router.get('/appointments', listAppointments);
router.post('/appointments', createAppointment);
router.patch('/appointments/:id', updateAppointment);

// Pacientes
router.get('/patients', listPatients);
router.post('/patients', createPatient);
router.get('/patients/:id', getPatientDetail);
router.patch('/patients/:id', updatePatient);

// Evoluciones y adjuntos
router.post('/patients/:patientId/evolutions', addEvolution);
router.patch('/evolutions/:id', updateEvolution);
router.post('/patients/:patientId/attachments', clinicalUpload.single('file'), uploadClinicalAttachment);
router.get('/attachments/:id/download', downloadClinicalAttachment);

module.exports = router;
