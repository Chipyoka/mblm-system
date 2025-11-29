const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Reservation = sequelize.define('Reservation', {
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
  pickup_branch_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  reservation_expires: {
    type: DataTypes.DATE,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'picked', 'cancelled','returned', 'expired'),
    defaultValue: 'pending'
  },
  is_ready: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  ready_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'reservations',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Associations should be defined in models/index.js:
// Reservation.belongsTo(User, { as: 'reservation_user', foreignKey: 'user_id' });
// Reservation.belongsTo(Book, { as: 'reservation_book', foreignKey: 'book_id' });
// Reservation.belongsTo(Branch, { as: 'reservation_pickup_branch', foreignKey: 'pickup_branch_id' });
// Reservation.hasOne(Transaction, { as: 'reservation_transaction', foreignKey: 'reservation_id' });

module.exports = Reservation;
