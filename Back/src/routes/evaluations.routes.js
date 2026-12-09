const { Router } = require('express');
const { requireAuth, requireProfessional } = require('../middlewares/auth.middleware');
const { evaluationUpload } = require('../middlewares/upload.middleware');
const {
  listEvaluations,
  getEvaluationDetail,
  createEvaluation,
  updateEvaluation,
  uploadEvaluationAttachment,
  downloadEvaluationAttachment,
} = require('../controllers/evaluations.controller');

const router = Router();
router.use(requireAuth, requireProfessional);

router.get('/', listEvaluations);
router.post('/', createEvaluation);
router.get('/:id', getEvaluationDetail);
router.patch('/:id', updateEvaluation);
router.post('/:evaluationId/attachments', evaluationUpload.single('file'), uploadEvaluationAttachment);
router.get('/attachments/:id/download', downloadEvaluationAttachment);

module.exports = router;
