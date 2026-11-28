const Product = require('./Product');
const Category = require('./Category');
const User = require('./User');

Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });
Category.hasMany(Product, { foreignKey: 'categoryId', as: 'products' });

module.exports = { Product, Category, User };
