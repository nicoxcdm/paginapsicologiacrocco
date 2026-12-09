const path = require('path');
const fs = require('fs');
const multer = require('multer');

function createUploader(subfolder) {
  const targetDir = path.join(__dirname, '..', '..', 'uploads', subfolder);
  fs.mkdirSync(targetDir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, targetDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const safeBase = path
        .basename(file.originalname, ext)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 40);
      cb(null, `${Date.now()}_${safeBase}${ext}`);
    },
  });

  const allowedMimes = new Set([
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ]);

  return multer({
    storage,
    limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB por archivo
    fileFilter: (_req, file, cb) => {
      if (allowedMimes.has(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Tipo de archivo no permitido. Usá PDF, JPG, PNG, WEBP o DOCX.'));
      }
    },
  });
}

module.exports = {
  clinicalUpload: createUploader('clinical'),
  evaluationUpload: createUploader('evaluations'),
};
