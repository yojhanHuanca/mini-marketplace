const express = require('express');
const cors = require('cors');
const productRoutes = require('./routes/products');
const authRoutes = require('./routes/auth');
const categoryRoutes = require('./routes/categories');

const app = express();

const allowedOrigins = new Set(
  [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    ...(process.env.FRONTEND_URLS || '').split(',')
  ]
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean)
);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin.replace(/\/$/, ''))) {
      return callback(null, true);
    }
    return callback(new Error('Origen no permitido por CORS'));
  },
  credentials: true
}));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ success: true, status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);

app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'El JSON enviado no es válido', data: null });
  }
  if (err.message === 'Origen no permitido por CORS') {
    return res.status(403).json({ success: false, message: err.message, data: null });
  }
  console.error('Error inesperado:', err);
  return res.status(500).json({ success: false, message: 'Error interno del servidor', data: null });
});

module.exports = app;
