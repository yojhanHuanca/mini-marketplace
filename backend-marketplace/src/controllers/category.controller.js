const { Category } = require('../models');

exports.getAllCategories = async (_req, res) => {
  try {
    const categories = await Category.findAll({
      attributes: ['id', 'name', 'slug', 'description', 'imageUrl'],
      order: [['name', 'ASC']]
    });
    return res.json({ success: true, message: 'Categorías obtenidas correctamente', data: categories });
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    return res.status(500).json({ success: false, message: 'Error al obtener categorías', data: null });
  }
};
