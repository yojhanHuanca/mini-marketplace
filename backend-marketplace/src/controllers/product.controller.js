const { Op } = require('sequelize');
const { Product, Category } = require('../models');

const productInclude = [{ model: Category, as: 'category', attributes: ['id', 'name', 'slug'] }];
const validationMessages = new Set([
  'La URL de imagen debe ser texto',
  'La URL de imagen no es válida',
  'La imagen debe usar una URL HTTP o HTTPS',
  'La categoría seleccionada no es válida',
  'La categoría seleccionada no existe'
]);

function normalizeImageUrl(value) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string') throw new Error('La URL de imagen debe ser texto');

  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error('La URL de imagen no es válida');
  }
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('La imagen debe usar una URL HTTP o HTTPS');
  }
  return url.toString();
}

async function normalizeCategoryId(value) {
  if (value === undefined || value === null || value === '') return null;
  const categoryId = Number(value);
  if (!Number.isInteger(categoryId) || categoryId < 1) {
    throw new Error('La categoría seleccionada no es válida');
  }
  const category = await Category.findByPk(categoryId);
  if (!category) throw new Error('La categoría seleccionada no existe');
  return category.id;
}

exports.getAllProducts = async (req, res) => {
  try {
    const where = {};
    if (req.query.categoryId) {
      const categoryId = Number(req.query.categoryId);
      if (!Number.isInteger(categoryId) || categoryId < 1) {
        return res.status(400).json({ success: false, message: 'categoryId no es válido', data: null });
      }
      where.categoryId = categoryId;
    }
    if (req.query.q) {
      const search = String(req.query.q).trim().slice(0, 100);
      if (search) where.nombre = { [Op.like]: `%${search}%` };
    }

    const products = await Product.findAll({
      where,
      include: productInclude,
      order: [['createdAt', 'DESC']]
    });
    return res.json({ success: true, message: 'Productos obtenidos correctamente', data: products });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    return res.status(500).json({ success: false, message: 'Error al obtener productos', data: null });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, { include: productInclude });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado', data: null });
    }
    return res.json({ success: true, message: 'Producto obtenido correctamente', data: product });
  } catch (error) {
    console.error('Error al obtener producto:', error);
    return res.status(500).json({ success: false, message: 'Error al obtener producto', data: null });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { nombre, precio, descripcion } = req.body;
    const numericPrice = Number(precio);
    if (typeof nombre !== 'string' || !nombre.trim() || nombre.trim().length > 100) {
      return res.status(400).json({ success: false, message: 'El nombre es obligatorio y admite hasta 100 caracteres', data: null });
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return res.status(400).json({ success: false, message: 'El precio debe ser mayor a 0', data: null });
    }

    const categoryId = await normalizeCategoryId(req.body.categoryId);
    const imageUrl = normalizeImageUrl(req.body.imageUrl);
    const product = await Product.create({
      nombre: nombre.trim(),
      precio: numericPrice,
      descripcion: typeof descripcion === 'string' ? descripcion.trim() || null : null,
      categoryId,
      imageUrl
    });
    const created = await Product.findByPk(product.id, { include: productInclude });
    return res.status(201).json({ success: true, message: 'Producto creado correctamente', data: created });
  } catch (error) {
    if (validationMessages.has(error.message)) {
      return res.status(400).json({ success: false, message: error.message, data: null });
    }
    console.error('Error al crear producto:', error);
    return res.status(500).json({ success: false, message: 'Error al crear producto', data: null });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado', data: null });
    }

    const updates = {};
    if (Object.hasOwn(req.body, 'nombre')) {
      if (typeof req.body.nombre !== 'string' || !req.body.nombre.trim() || req.body.nombre.trim().length > 100) {
        return res.status(400).json({ success: false, message: 'El nombre es obligatorio y admite hasta 100 caracteres', data: null });
      }
      updates.nombre = req.body.nombre.trim();
    }
    if (Object.hasOwn(req.body, 'precio')) {
      const numericPrice = Number(req.body.precio);
      if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        return res.status(400).json({ success: false, message: 'El precio debe ser mayor a 0', data: null });
      }
      updates.precio = numericPrice;
    }
    if (Object.hasOwn(req.body, 'descripcion')) {
      updates.descripcion = typeof req.body.descripcion === 'string' ? req.body.descripcion.trim() || null : null;
    }
    if (Object.hasOwn(req.body, 'categoryId')) {
      updates.categoryId = await normalizeCategoryId(req.body.categoryId);
    }
    if (Object.hasOwn(req.body, 'imageUrl')) {
      updates.imageUrl = normalizeImageUrl(req.body.imageUrl);
    }

    await product.update(updates);
    const updated = await Product.findByPk(product.id, { include: productInclude });
    return res.json({ success: true, message: 'Producto actualizado correctamente', data: updated });
  } catch (error) {
    if (validationMessages.has(error.message)) {
      return res.status(400).json({ success: false, message: error.message, data: null });
    }
    console.error('Error al actualizar producto:', error);
    return res.status(500).json({ success: false, message: 'Error al actualizar producto', data: null });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado', data: null });
    }
    await product.destroy();
    return res.json({ success: true, message: 'Producto eliminado correctamente', data: null });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    return res.status(500).json({ success: false, message: 'Error al eliminar producto', data: null });
  }
};
