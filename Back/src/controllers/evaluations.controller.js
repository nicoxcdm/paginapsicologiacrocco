const path = require('path');
const fs = require('fs');
const prisma = require('../db/prisma');

async function listEvaluations(req, res, next) {
  try {
    const { type, status, q } = req.query;
    const where = {};
    if (type) where.evaluationType = { equals: String(type), mode: 'insensitive' };
    if (status) where.status = status;
    if (q) {
      where.OR = [
        { subjectName: { contains: String(q), mode: 'insensitive' } },
        { requester: { contains: String(q), mode: 'insensitive' } },
        { evaluationType: { contains: String(q), mode: 'insensitive' } },
      ];
    }

    const evaluations = await prisma.evaluation.findMany({
      where,
      include: { _count: { select: { attachments: true } } },
      orderBy: { evaluationDate: 'desc' },
    });

    return res.json({ evaluations });
  } catch (err) {
    return next(err);
  }
}

async function getEvaluationDetail(req, res, next) {
  try {
    const { id } = req.params;
    const evaluation = await prisma.evaluation.findUnique({
      where: { id },
      include: { attachments: { orderBy: { createdAt: 'desc' } } },
    });
    if (!evaluation) return res.status(404).json({ error: 'Evaluación no encontrada.' });
    return res.json({ evaluation });
  } catch (err) {
    return next(err);
  }
}

async function createEvaluation(req, res, next) {
  try {
    const {
      subjectName,
      requester,
      contactPhone,
      contactEmail,
      evaluationType,
      evaluationDate,
      status,
      paymentStatus,
      feeAmount,
      observations,
      synthesis,
    } = req.body || {};

    if (!subjectName || !evaluationType) {
      return res.status(400).json({ error: 'Nombre del evaluado y tipo de evaluación son obligatorios.' });
    }

    const evaluation = await prisma.evaluation.create({
      data: {
        subjectName: subjectName.trim(),
        requester: requester ? requester.trim() : null,
        contactPhone: contactPhone ? contactPhone.trim() : null,
        contactEmail: contactEmail ? contactEmail.trim().toLowerCase() : null,
        evaluationType: evaluationType.trim(),
        evaluationDate: evaluationDate ? new Date(evaluationDate) : new Date(),
        status: status || 'EN_PROCESO',
        paymentStatus: paymentStatus || 'PENDIENTE',
        feeAmount: feeAmount !== undefined && feeAmount !== '' ? Number(feeAmount) : null,
        observations: observations || null,
        synthesis: synthesis || null,
      },
    });

    return res.status(201).json({ evaluation });
  } catch (err) {
    return next(err);
  }
}

async function updateEvaluation(req, res, next) {
  try {
    const { id } = req.params;
    const {
      subjectName,
      requester,
      contactPhone,
      contactEmail,
      evaluationType,
      evaluationDate,
      status,
      paymentStatus,
      feeAmount,
      observations,
      synthesis,
    } = req.body || {};

    const evaluation = await prisma.evaluation.update({
      where: { id },
      data: {
        ...(subjectName !== undefined && { subjectName: subjectName.trim() }),
        ...(requester !== undefined && { requester: requester ? requester.trim() : null }),
        ...(contactPhone !== undefined && { contactPhone: contactPhone ? contactPhone.trim() : null }),
        ...(contactEmail !== undefined && { contactEmail: contactEmail ? contactEmail.trim().toLowerCase() : null }),
        ...(evaluationType !== undefined && { evaluationType: evaluationType.trim() }),
        ...(evaluationDate !== undefined && { evaluationDate: new Date(evaluationDate) }),
        ...(status !== undefined && { status }),
        ...(paymentStatus !== undefined && { paymentStatus }),
        ...(feeAmount !== undefined && {
          feeAmount: feeAmount === '' || feeAmount === null ? null : Number(feeAmount),
        }),
        ...(observations !== undefined && { observations }),
        ...(synthesis !== undefined && { synthesis }),
      },
    });

    return res.json({ evaluation });
  } catch (err) {
    return next(err);
  }
}

async function uploadEvaluationAttachment(req, res, next) {
  try {
    const { evaluationId } = req.params;
    if (!req.file) {
      return res.status(400).json({ error: 'Adjuntá un archivo válido.' });
    }

    const attachment = await prisma.evaluationAttachment.create({
      data: {
        evaluationId,
        originalName: req.file.originalname,
        fileName: req.file.filename,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
        storagePath: `evaluations/${req.file.filename}`,
      },
    });

    return res.status(201).json({ attachment });
  } catch (err) {
    return next(err);
  }
}

async function downloadEvaluationAttachment(req, res, next) {
  try {
    const { id } = req.params;
    const attachment = await prisma.evaluationAttachment.findUnique({ where: { id } });
    if (!attachment) return res.status(404).json({ error: 'Archivo no encontrado.' });

    const uploadsRoot = path.resolve(__dirname, '..', '..', 'uploads');
    const fullPath = path.resolve(uploadsRoot, attachment.storagePath);
    if (!fullPath.startsWith(uploadsRoot + path.sep) || !fs.existsSync(fullPath)) {
      return res.status(404).json({ error: 'El archivo físico no existe en el servidor.' });
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.download(fullPath, attachment.originalName);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listEvaluations,
  getEvaluationDetail,
  createEvaluation,
  updateEvaluation,
  uploadEvaluationAttachment,
  downloadEvaluationAttachment,
};
