const jwt = require('jsonwebtoken');
const env = require('../config/env');

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Acceso no autorizado. Token faltante.' });
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.user = payload;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Sesión expirada o token inválido.' });
  }
}

function requireProfessional(req, res, next) {
  if (!req.user || req.user.role !== 'PROFESSIONAL') {
    return res.status(403).json({ error: 'Acceso restringido al profesional.' });
  }
  return next();
}

module.exports = { requireAuth, requireProfessional };
