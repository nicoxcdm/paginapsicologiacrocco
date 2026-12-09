const multer = require('multer');

// Whitelist estricta: solo PDF, JPG y PNG (límite 10 MB)
// Se usa memoryStorage para subir directo a S3/R2 o guardar con UUID en disco (nunca con originalname)
const ALLOWED_MIMES = new Set(['application/pdf', 'image/jpeg', 'image/png']);

const strictUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      const err = new Error('Tipo de archivo no permitido. Solo se aceptan PDF, JPG o PNG.');
      err.status = 400;
      cb(err);
    }
  },
});

module.exports = {
  clinicalUpload: strictUpload,
  evaluationUpload: strictUpload,
};
