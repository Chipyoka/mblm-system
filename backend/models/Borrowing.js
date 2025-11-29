const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Borrowing = sequelize.define('Borrowing', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  transaction_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  book_copy_id: {             // Optional if tracking individual copies
    type: DataTypes.INTEGER,
    allowNull: true
  },
  branch_out: {               // Branch from which book was borrowed
    type: DataTypes.INTEGER,
    allowNull: false
  },
  branch_in: {                // Branch where book is returned
    type: DataTypes.INTEGER,
    allowNull: true
  },
  borrowed_date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  due_date: {
    type: DataTypes.DATE,
    allowNull: false
  },
  returned_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  late_fee: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'borrowings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Associations should be defined in models/index.js:
// Borrowing.belongsTo(Transaction, { as: 'borrowing_transaction', foreignKey: 'transaction_id' });
// Borrowing.belongsTo(User, { as: 'borrowing_user', foreignKey: 'user_id' });
// Borrowing.belongsTo(Branch, { as: 'borrowing_branch_out', foreignKey: 'branch_out' });
// Borrowing.belongsTo(Branch, { as: 'borrowing_branch_in', foreignKey: 'branch_in' });

module.exports = Borrowing;
