const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const Reservation = require('./Reservation');
const Borrowing = require('./Borrowing');
const Transfer = require('./Transfer');

const Transaction = sequelize.define('Transaction', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  book_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  branch_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('reservation', 'borrow', 'return', 'transfer'),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'active', 'completed', 'cancelled', 'overdue'),
    defaultValue: 'pending'
  },
  qr_scanned: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  scanned_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  scanned_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'transactions',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Associations
Transaction.hasOne(Reservation, {
  foreignKey: 'transaction_id',
  as: 'reservation'
});

Transaction.hasOne(Borrowing, {
  foreignKey: 'transaction_id', 
  as: 'borrowing'
});

Transaction.hasOne(Transfer, {
  foreignKey: 'transaction_id',
  as: 'transfer'
});

Reservation.belongsTo(Transaction, {
  foreignKey: 'transaction_id'
});

Borrowing.belongsTo(Transaction, {
  foreignKey: 'transaction_id'
});

Transfer.belongsTo(Transaction, {
  foreignKey: 'transaction_id'
});

module.exports = Transaction;