const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Transfer = sequelize.define('Transfer', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  transaction_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  reservation_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  from_branch_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  to_branch_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  transfer_status: {
    type: DataTypes.ENUM('pending', 'active', 'completed', 'cancelled'),
    defaultValue: 'pending'
  },
  outgoing_scanned: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  outgoing_scanned_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'transfers',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Transfer;
