const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const env = require('./config/env');
const apiRoutes = require('./routes');
const { apiLimiter } = require('./middlewares/rateLimiter.middleware');

const app = express();

// 1. Proxy & fingerprint hardening
app.set('trust proxy', 1);
app.disable('x-powered-by');

// 2. Forzar HTTPS en producción
if (env.nodeEnv === 'production') {
  app.use((req, res, next) => {
    if (req.headers['x-forwarded-proto'] && req.headers['x-forwarded-proto'] !== 'https') {
      return res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
    }
    return next();
  });
}

// 3. Bloquear escaneos de rutas sensibles (/.env, /.git, /*.sql, /*.bak, etc.)
const SENSITIVE_PATH_REGEX =
  /(\/\.(env|git|htaccess|htpasswd)|\/(wp-admin|wp-login|phpinfo|phpmyadmin)|\.(sql|bak|backup|dump|old|swp)$)/i;
app.use((req, res, next) => {
  if (SENSITIVE_PATH_REGEX.test(req.path)) {
    return res.status(404).json({ error: 'Not found' });
  }
  return next();
});

// 4. Headers de seguridad completos (Helmet + Permissions-Policy)
app.use(
  helmet({
    hsts: {
      maxAge: 63072000, // 2 años
      includeSubDomains: true,
      preload: true,
    },
    frameguard: { action: 'deny' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    crossOriginResourcePolicy: { policy: 'same-site' },
  })
);
app.use((_req, res, next) => {
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  next();
});

// 5. CORS estricto
app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true,
  })
);
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// NOTA DE SEGURIDAD: uploads/ NUNCA se expone con express.static;
// los archivos clínicos y de evaluaciones solo se descargan vía rutas protegidas con JWT + rol PROFESSIONAL.
app.use('/api', apiLimiter, apiRoutes);

// 6. Manejo centralizado de errores (sin filtrar detalles internos en 500)
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err);
  const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 500;
  const isProd = env.nodeEnv === 'production';

  if (status >= 500 && isProd) {
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }

  return res.status(status).json({
    error: err.message || 'Error interno del servidor.',
  });
});

module.exports = app;
