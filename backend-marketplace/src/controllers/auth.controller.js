const { User } = require('../models');
const { hashPassword, verifyPassword } = require('../utils/passwords');
const { signToken } = require('../utils/tokens');

function publicUser(user) {
  return { id: user.id, nombre: user.nombre, email: user.email, role: user.role };
}

exports.register = async (req, res) => {
  try {
    const nombre = typeof req.body.nombre === 'string' ? req.body.nombre.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (nombre.length < 2 || nombre.length > 120) {
      return res.status(400).json({ success: false, message: 'Ingresa un nombre de 2 a 120 caracteres', data: null });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return res.status(400).json({ success: false, message: 'Ingresa un correo válido', data: null });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ success: false, message: 'La contraseña debe tener entre 8 y 128 caracteres', data: null });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Ya existe una cuenta con ese correo', data: null });
    }

    const user = await User.create({
      nombre,
      email,
      passwordHash: await hashPassword(password),
      role: 'CUSTOMER'
    });
    return res.status(201).json({
      success: true,
      message: 'Cuenta creada correctamente',
      data: { user: publicUser(user), token: signToken(user) }
    });
  } catch (error) {
    console.error('Error al registrar usuario:', error);
    return res.status(500).json({ success: false, message: 'No se pudo crear la cuenta', data: null });
  }
};

exports.login = async (req, res) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const user = await User.findOne({ where: { email } });

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return res.status(401).json({ success: false, message: 'Correo o contraseña incorrectos', data: null });
    }

    return res.json({
      success: true,
      message: 'Sesión iniciada',
      data: { user: publicUser(user), token: signToken(user) }
    });
  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    return res.status(500).json({ success: false, message: 'No se pudo iniciar sesión', data: null });
  }
};

exports.me = (req, res) => res.json({
  success: true,
  message: 'Sesión válida',
  data: { user: req.user }
});
