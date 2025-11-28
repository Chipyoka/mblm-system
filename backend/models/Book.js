const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const Branch = require('./Branch');

const Book = sequelize.define('Book', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  author: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  publication_year: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  edition: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  stock: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  branch_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('available', 'low_stock', 'out_of_stock'),
    defaultValue: 'available'
  }
}, {
  tableName: 'books',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  hooks: {
    beforeSave: (book) => {
      // Auto-update status based on stock
      if (book.stock > 5) {
        book.status = 'available';
      } else if (book.stock > 0) {
        book.status = 'low_stock';
      } else {
        book.status = 'out_of_stock';
      }
    }
  }
});

// Define associations
Book.belongsTo(Branch, {
  foreignKey: 'branch_id',
  as: 'branch'
});

Branch.hasMany(Book, {
  foreignKey: 'branch_id',
  as: 'books'
});
module.exports = Book;