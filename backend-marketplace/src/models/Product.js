const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  precio: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  categoryId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'CategoryId',
    references: { model: 'categories', key: 'id' },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL'
  },
  imageUrl: {
    type: DataTypes.STRING(2048),
    allowNull: true,
    field: 'ImageUrl'
  }
}, {
  tableName: 'products',
  timestamps: true
});

module.exports = Product;
