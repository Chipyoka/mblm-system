const { sequelize } = require('../config/db');
const Branch = require('./Branch');
const User = require('./User');
const Book = require('./Book');
const Transaction = require('./Transaction');
const Reservation = require('./Reservation');
const Borrowing = require('./Borrowing');
const Transfer = require('./Transfer');

// Define associations after all models are loaded

// User - Branch associations
User.belongsTo(Branch, {
  foreignKey: 'branch_id',
  as: 'user_branch'  // Changed from 'branch'
});

Branch.hasMany(User, {
  foreignKey: 'branch_id',
  as: 'branch_users'  // Changed from 'users'
});

// Book - Branch associations
Book.belongsTo(Branch, {
  foreignKey: 'branch_id',
  as: 'book_branch'  // Changed from 'branch'
});

Branch.hasMany(Book, {
  foreignKey: 'branch_id',
  as: 'branch_books'  // Changed from 'books'
});

// Transaction associations
Transaction.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'transaction_user'
});

Transaction.belongsTo(Book, {
  foreignKey: 'book_id',
  as: 'transaction_book'
});

Transaction.belongsTo(Branch, {
  foreignKey: 'branch_id',
  as: 'transaction_branch'  // Changed from 'branch'
});

Transaction.belongsTo(User, {
  foreignKey: 'created_by',
  as: 'transaction_creator'
});

Transaction.belongsTo(User, {
  foreignKey: 'scanned_by',
  as: 'transaction_scanner'
});

Transaction.hasOne(Reservation, {
  foreignKey: 'transaction_id',
  as: 'transaction_reservation'
});

Transaction.hasOne(Borrowing, {
  foreignKey: 'transaction_id',
  as: 'transaction_borrowing'
});

Transaction.hasOne(Transfer, {
  foreignKey: 'transaction_id',
  as: 'transaction_transfer'
});

// Reservation associations
Reservation.belongsTo(Transaction, {
  foreignKey: 'transaction_id',
  as: 'reservation_transaction'
});

Reservation.belongsTo(Branch, {
  foreignKey: 'pickup_branch_id',
  as: 'reservation_pickup_branch'  // Changed from 'pickup_branch'
});

Reservation.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'reservation_user'
});

Reservation.belongsTo(Book, {
  foreignKey: 'book_id',
  as: 'reservation_book'
});

// Borrowing associations
Borrowing.belongsTo(Transaction, {
  foreignKey: 'transaction_id',
  as: 'borrowing_transaction'
});

// Transfer associations
Transfer.belongsTo(Transaction, {
  foreignKey: 'transaction_id',
  as: 'transfer_transaction'
});

Transfer.belongsTo(Branch, {
  foreignKey: 'from_branch_id',
  as: 'transfer_from_branch'  // Changed from 'from_branch'
});

Transfer.belongsTo(Branch, {
  foreignKey: 'to_branch_id',
  as: 'transfer_to_branch'  // Changed from 'to_branch'
});

module.exports = {
  sequelize,
  Branch,
  User,
  Book,
  Transaction,
  Reservation,
  Borrowing,
  Transfer
};