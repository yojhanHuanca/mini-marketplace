const { User } = require('../models');
const { verifyToken } = require('../utils/tokens');

async function authenticateToken(req, res, next) {
  const authorization = req.get('authorization') || '';
  const token = authorization.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length)
    : null;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Inicia sesión para continuar', data: null });
  }

  try {
    const payload = verifyToken(token);
    const user = await User.findByPk(payload.sub);
    if (!user) throw new Error('Cuenta no encontrada');

    req.user = {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
      role: user.role
    };
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Sesión inválida o vencida', data: null });
  }
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'No tienes permiso para esta acción', data: null });
    }
    return next();
  };
}

module.exports = { authenticateToken, authorizeRoles };
