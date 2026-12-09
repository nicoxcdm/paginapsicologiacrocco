require('dotenv').config();

const nodeEnv = process.env.NODE_ENV || 'development';
const jwtSecret = process.env.JWT_SECRET || '';

if (nodeEnv === 'production') {
  if (!jwtSecret || jwtSecret.length < 24 || jwtSecret === 'dev_secret_change_me') {
    throw new Error(
      '[SECURITY] JWT_SECRET es obligatorio en producción y debe tener al menos 24 caracteres.'
    );
  }
}

module.exports = {
  port: Number(process.env.PORT) || 4000,
  nodeEnv,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  jwtSecret: jwtSecret || 'dev_secret_change_me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'Consultorio <no-reply@consultorio.com>',
    notifyEmail: process.env.NOTIFY_EMAIL || process.env.ADMIN_EMAIL || '',
  },
};
