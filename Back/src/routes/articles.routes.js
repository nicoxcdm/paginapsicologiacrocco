const { Router } = require('express');
const { requireAuth, requireProfessional } = require('../middlewares/auth.middleware');
const {
  listPublishedArticles,
  getPublishedArticle,
  listAllArticles,
  createArticle,
  updateArticle,
  deleteArticle,
} = require('../controllers/articles.controller');

const router = Router();

// Rutas privadas del profesional
router.get('/admin/all', requireAuth, requireProfessional, listAllArticles);
router.post('/', requireAuth, requireProfessional, createArticle);
router.patch('/:id', requireAuth, requireProfessional, updateArticle);
router.delete('/:id', requireAuth, requireProfessional, deleteArticle);

// Rutas públicas
router.get('/', listPublishedArticles);
router.get('/:id', getPublishedArticle);

module.exports = router;
