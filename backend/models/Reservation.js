const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Reservation = sequelize.define('Reservation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  transaction_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  reservation_expires: {
    type: DataTypes.DATE,
    allowNull: false
  },
  pickup_branch_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  is_ready: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  ready_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'reservations',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});


module.exports = Reservation;