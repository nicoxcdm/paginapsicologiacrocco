function createRateLimiter({ windowMs, max, message }) {
  const hits = new Map();

  // Limpieza periódica de entradas vencidas para evitar crecimiento de memoria
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now > entry.resetAt) hits.delete(key);
    }
  }, windowMs);
  if (cleanup.unref) cleanup.unref();

  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const current = hits.get(ip);

    if (!current || now > current.resetAt) {
      hits.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }

    current.count += 1;
    if (current.count > max) {
      const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: message || 'Demasiadas solicitudes. Intentá nuevamente en unos minutos.',
      });
    }

    return next();
  };
}

// Ultra-estricto para /api/auth/login (anti fuerza bruta)
const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Demasiados intentos de inicio de sesión. Esperá 15 minutos e intentá de nuevo.',
});

// Fuerza bruta en registro, verificación y recuperación
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Demasiados intentos de autenticación. Esperá 15 minutos e intentá de nuevo.',
});

// Turnero público / consulta de horarios
const publicLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: 'Demasiadas consultas. Esperá unos minutos e intentá nuevamente.',
});

// Límite general de la API
const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 250,
  message: 'Límite de solicitudes excedido. Intentá nuevamente en unos minutos.',
});

module.exports = { loginLimiter, authLimiter, publicLimiter, apiLimiter };
