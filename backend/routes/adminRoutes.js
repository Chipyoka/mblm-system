const express = require('express');
const {
  getUsers,
  getUser,
  updateUser,
  promoteUser,
  toggleUserStatus,
  deleteUser,
  getUserStats
} = require('../controllers/adminController');
const { protect, isAdmin } = require('../middleware/auth');

const router = express.Router();

// All routes protected
router.use(protect);

// User management routes
router.get('/users', getUsers);
router.get('/users/stats', getUserStats);
router.get('/users/:id', getUser);
router.put('/users/:id', updateUser);
router.put('/users/:id/promote', isAdmin, promoteUser);
router.put('/users/:id/status', toggleUserStatus);
router.delete('/users/:id', isAdmin, deleteUser);

module.exports = router;