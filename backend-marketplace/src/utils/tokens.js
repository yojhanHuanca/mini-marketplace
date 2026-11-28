const { createHmac, timingSafeEqual } = require('node:crypto');

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7;

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production' && (!secret || secret.length < 32 || secret === 'local-marketplace-only-secret-change-before-deploy')) {
    throw new Error('JWT_SECRET debe tener al menos 32 caracteres en producción');
  }
  return secret || 'local-marketplace-only-secret-change-before-deploy';
}

function encode(value) {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

function signToken(user) {
  const now = Math.floor(Date.now() / 1000);
  const header = encode({ alg: 'HS256', typ: 'JWT' });
  const payload = encode({
    sub: String(user.id),
    email: user.email,
    nombre: user.nombre,
    role: user.role,
    iat: now,
    exp: now + TOKEN_TTL_SECONDS
  });
  const body = `${header}.${payload}`;
  const signature = createHmac('sha256', getSecret()).update(body).digest('base64url');
  return `${body}.${signature}`;
}

function verifyToken(token) {
  const parts = String(token).split('.');
  if (parts.length !== 3) throw new Error('Token inválido');

  const [headerPart, payloadPart, signaturePart] = parts;
  const header = JSON.parse(Buffer.from(headerPart, 'base64url').toString('utf8'));
  if (header.alg !== 'HS256') throw new Error('Algoritmo de token inválido');

  const expected = createHmac('sha256', getSecret())
    .update(`${headerPart}.${payloadPart}`)
    .digest();
  const provided = Buffer.from(signaturePart, 'base64url');
  if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) {
    throw new Error('Firma de token inválida');
  }

  const payload = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8'));
  if (!payload.sub || !payload.exp || payload.exp <= Math.floor(Date.now() / 1000)) {
    throw new Error('Token vencido o inválido');
  }
  return payload;
}

module.exports = { signToken, verifyToken, TOKEN_TTL_SECONDS };
