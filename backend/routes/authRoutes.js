const express = require('express');
const {
  register,
  login,
  getMe,
  updateProfile,
  changePassword
} = require('../controllers/authController');
const {
  createBranch,
  getBranches,
  getBranch,
  updateBranch,
  deleteBranch
} = require('../controllers/branchController');
const { protect, isAdmin } = require('../middleware/auth');

const router = express.Router();

// Auth routes
router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

// Branch routes (Admin only)
router.post('/branches', protect, isAdmin, createBranch);
router.get('/branches', getBranches); // Public endpoint to get branches for registration
router.get('/branches/:id', getBranch);
router.put('/branches/:id', protect, isAdmin, updateBranch);
router.delete('/branches/:id', protect, isAdmin, deleteBranch);

module.exports = router;