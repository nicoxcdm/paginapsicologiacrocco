const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const S3_ENABLED = Boolean(
  process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY
);

const s3Client = S3_ENABLED
  ? new S3Client({
      region: process.env.S3_REGION || 'auto',
      ...(process.env.S3_ENDPOINT ? { endpoint: process.env.S3_ENDPOINT } : {}),
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
      },
    })
  : null;

const MIME_TO_EXT = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
};

async function saveAttachmentFile(subfolder, file) {
  const ext = MIME_TO_EXT[file.mimetype] || '.bin';
  const fileName = `${crypto.randomUUID()}${ext}`;
  const storagePath = `${subfolder}/${fileName}`;

  if (S3_ENABLED) {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: storagePath,
        Body: file.buffer,
        ContentType: file.mimetype,
      })
    );
    return { fileName, storagePath };
  }

  // Fallback local para desarrollo (nunca usa file.originalname en disco)
  const targetDir = path.resolve(__dirname, '..', '..', 'uploads', subfolder);
  fs.mkdirSync(targetDir, { recursive: true });
  const fullPath = path.resolve(targetDir, fileName);
  fs.writeFileSync(fullPath, file.buffer);
  return { fileName, storagePath };
}

async function sendAttachmentDownload(res, attachment) {
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (S3_ENABLED) {
    const command = new GetObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: attachment.storagePath,
      ResponseContentDisposition: `attachment; filename="${attachment.originalName.replace(/"/g, '')}"`,
    });
    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 60 });
    return res.json({ url: signedUrl, expiresIn: 60 });
  }

  const uploadsRoot = path.resolve(__dirname, '..', '..', 'uploads');
  const fullPath = path.resolve(uploadsRoot, attachment.storagePath);
  if (!fullPath.startsWith(uploadsRoot + path.sep) || !fs.existsSync(fullPath)) {
    return res.status(404).json({ error: 'El archivo físico no existe en el servidor.' });
  }

  return res.download(fullPath, attachment.originalName);
}

module.exports = { S3_ENABLED, saveAttachmentFile, sendAttachmentDownload };
