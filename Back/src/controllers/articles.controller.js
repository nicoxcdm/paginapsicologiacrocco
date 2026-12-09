const prisma = require('../db/prisma');

// Público: listar artículos publicados
async function listPublishedArticles(_req, res, next) {
  try {
    const articles = await prisma.article.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ articles });
  } catch (err) {
    return next(err);
  }
}

// Público: leer un artículo publicado
async function getPublishedArticle(req, res, next) {
  try {
    const { id } = req.params;
    const article = await prisma.article.findFirst({
      where: { id, published: true },
    });
    if (!article) return res.status(404).json({ error: 'Artículo no encontrado.' });
    return res.json({ article });
  } catch (err) {
    return next(err);
  }
}

// Admin: listar todos (publicados y borradores)
async function listAllArticles(_req, res, next) {
  try {
    const articles = await prisma.article.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ articles });
  } catch (err) {
    return next(err);
  }
}

// Admin: crear artículo
async function createArticle(req, res, next) {
  try {
    const { title, excerpt, content, coverImageUrl, published } = req.body || {};
    if (!title || !title.trim() || !content || !content.trim()) {
      return res.status(400).json({ error: 'El título y el contenido del artículo son obligatorios.' });
    }

    const article = await prisma.article.create({
      data: {
        title: title.trim(),
        excerpt: excerpt ? excerpt.trim() : null,
        content: content.trim(),
        coverImageUrl: coverImageUrl || null,
        published: published !== undefined ? Boolean(published) : true,
      },
    });

    return res.status(201).json({ article });
  } catch (err) {
    return next(err);
  }
}

// Admin: editar / publicar / despublicar
async function updateArticle(req, res, next) {
  try {
    const { id } = req.params;
    const { title, excerpt, content, coverImageUrl, published } = req.body || {};
    const article = await prisma.article.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(excerpt !== undefined && { excerpt: excerpt ? excerpt.trim() : null }),
        ...(content !== undefined && { content: content.trim() }),
        ...(coverImageUrl !== undefined && { coverImageUrl: coverImageUrl || null }),
        ...(published !== undefined && { published: Boolean(published) }),
      },
    });
    return res.json({ article });
  } catch (err) {
    return next(err);
  }
}

// Admin: eliminar
async function deleteArticle(req, res, next) {
  try {
    const { id } = req.params;
    await prisma.article.delete({ where: { id } });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listPublishedArticles,
  getPublishedArticle,
  listAllArticles,
  createArticle,
  updateArticle,
  deleteArticle,
};
