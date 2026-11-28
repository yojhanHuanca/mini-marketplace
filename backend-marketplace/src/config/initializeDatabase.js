const { DataTypes } = require('sequelize');
const sequelize = require('./database');
const { Category, Product, User } = require('../models');
const { hashPassword } = require('../utils/passwords');

const initialCategories = [
  { name: 'Computadoras', slug: 'computadoras', description: 'Laptops y equipos de cómputo' },
  { name: 'Pantallas', slug: 'pantallas', description: 'Monitores y pantallas' },
  { name: 'Audio', slug: 'audio', description: 'Audífonos y equipos de sonido' },
  { name: 'Periféricos', slug: 'perifericos', description: 'Teclados, mouse y periféricos' },
  { name: 'Accesorios', slug: 'accesorios', description: 'Accesorios para tus dispositivos' }
];

async function addProductColumns() {
  const queryInterface = sequelize.getQueryInterface();
  const columns = await queryInterface.describeTable('products');

  if (!columns.CategoryId && !columns.categoryId) {
    await queryInterface.addColumn('products', 'CategoryId', {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'categories', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });
  }

  if (!columns.ImageUrl && !columns.imageUrl) {
    await queryInterface.addColumn('products', 'ImageUrl', {
      type: DataTypes.STRING(2048),
      allowNull: true
    });
  }
}

async function ensurePasswordHashColumn() {
  const queryInterface = sequelize.getQueryInterface();
  const columns = await queryInterface.describeTable('users');
  const type = String(columns.passwordHash?.type || '');
  const maxLength = Number(type.match(/\((\d+)\)/)?.[1] || 0);

  if (maxLength < 255) {
    await queryInterface.changeColumn('users', 'passwordHash', {
      type: DataTypes.STRING(255),
      allowNull: false
    });
    console.log('Columna users.passwordHash ampliada a 255 caracteres');
  }
}

async function seedCategories() {
  const categories = {};
  for (const item of initialCategories) {
    const [category] = await Category.findOrCreate({
      where: { slug: item.slug },
      defaults: item
    });
    categories[item.slug] = category;
  }

  const rules = [
    { slug: 'computadoras', pattern: /laptop|lenovo|computadora/i },
    { slug: 'pantallas', pattern: /monitor|pantalla|display/i },
    { slug: 'audio', pattern: /aud[ií]fono|auricular|headphone|sony/i },
    { slug: 'perifericos', pattern: /mouse|teclado|keyboard/i },
    { slug: 'accesorios', pattern: /cable|adaptador|funda/i }
  ];

  const uncategorized = await Product.findAll({ where: { categoryId: null } });
  for (const product of uncategorized) {
    const text = `${product.nombre} ${product.descripcion || ''}`;
    const rule = rules.find((candidate) => candidate.pattern.test(text));
    if (rule) await product.update({ categoryId: categories[rule.slug].id });
  }
}

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!email || !password) {
    console.warn('ADMIN_EMAIL/ADMIN_PASSWORD no configurados; se omitió la creación del administrador inicial.');
    return;
  }
  if (password.length < 12) {
    throw new Error('ADMIN_PASSWORD debe tener al menos 12 caracteres');
  }

  const existing = await User.findOne({ where: { email } });
  if (!existing) {
    await User.create({
      nombre: process.env.ADMIN_NAME || 'Administrador',
      email,
      passwordHash: await hashPassword(password),
      role: 'ADMIN'
    });
    console.log(`Administrador inicial preparado para ${email}`);
  } else if (existing.role !== 'ADMIN') {
    await existing.update({ role: 'ADMIN' });
    console.log(`Rol ADMIN asignado a ${email}`);
  }
}

async function initializeDatabase() {
  await sequelize.authenticate();
  await User.sync();
  await ensurePasswordHashColumn();
  await Category.sync();
  await Product.sync();
  await addProductColumns();
  await seedCategories();
  await seedAdmin();
}

module.exports = initializeDatabase;
