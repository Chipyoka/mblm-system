const { Book, Branch, User, Transaction } = require('../models');
const { Op } = require('sequelize');

// Get all users with filtering and pagination
const getUsers = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search = '',
      role = '',
      branch_id = '',
      is_active = ''
    } = req.query;

    const offset = (page - 1) * limit;

    // Build where conditions
    let whereCondition = {};
    
    // Search in name or email
    if (search) {
      whereCondition = {
        [Op.or]: [
          { full_name: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } }
        ]
      };
    }

    // Filter by role
    if (role) {
      whereCondition.role = role;
    }

    // Filter by branch (admin can see all, staff see their branch only)
    if (branch_id) {
      whereCondition.branch_id = branch_id;
    } else if (!req.user.is_admin) {
      // Staff users only see users from their branch
      whereCondition.branch_id = req.user.branch_id;
    }

    // Filter by active status
    if (is_active !== '') {
      whereCondition.is_active = is_active === 'true';
    }

    const { count, rows: users } = await User.findAndCountAll({
      where: whereCondition,
      include: [{
        model: Branch,
        as: 'user_branch',  // Updated alias
        attributes: ['id', 'name', 'town_city']
      }],
      attributes: { exclude: ['password'] },
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      data: users,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(count / limit),
        totalUsers: count
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
};

// Get single user
const getUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      include: [{
        model: Branch,
        attributes: ['id', 'name', 'town_city']
      }],
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Staff users can only access users from their branch
    if (!req.user.is_admin && user.branch_id !== req.user.branch_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this user'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user',
      error: error.message
    });
  }
};

// Update user role and status
const updateUser = async (req, res) => {
  try {
    const { role, is_admin, is_active, branch_id } = req.body;
    
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Staff users can only update users from their branch
    if (!req.user.is_admin && user.branch_id !== req.user.branch_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to update this user'
      });
    }

    // Only admins can promote to admin or change branches
    const updateData = {};
    if (is_admin !== undefined && req.user.is_admin) {
      updateData.is_admin = is_admin;
    }
    
    if (branch_id !== undefined && req.user.is_admin) {
      updateData.branch_id = branch_id;
    }
    
    if (role !== undefined) {
      // Staff users can only change role within their branch users
      if (!req.user.is_admin && user.branch_id === req.user.branch_id) {
        updateData.role = role;
      } else if (req.user.is_admin) {
        updateData.role = role;
      }
    }
    
    if (is_active !== undefined) {
      // Staff users can only deactivate users from their branch
      if (!req.user.is_admin && user.branch_id === req.user.branch_id) {
        updateData.is_active = is_active;
      } else if (req.user.is_admin) {
        updateData.is_active = is_active;
      }
    }

    // Prevent self-deactivation or self-demotion
    if (req.params.id === req.user.id.toString()) {
      if (is_active === false) {
        return res.status(400).json({
          success: false,
          message: 'Cannot deactivate your own account'
        });
      }
      if (is_admin === false && req.user.is_admin) {
        return res.status(400).json({
          success: false,
          message: 'Cannot remove admin role from your own account'
        });
      }
    }

    await user.update(updateData);

    // Remove password from response
    const userResponse = user.toJSON();
    delete userResponse.password;

    res.json({
      success: true,
      message: 'User updated successfully',
      data: userResponse
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user',
      error: error.message
    });
  }
};

// Promote user to staff/admin
const promoteUser = async (req, res) => {
  try {
    const { role, is_admin } = req.body;
    
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Only admins can promote users
    if (!req.user.is_admin) {
      return res.status(403).json({
        success: false,
        message: 'Admin access required to promote users'
      });
    }

    // Prevent self-demotion
    if (req.params.id === req.user.id.toString() && is_admin === false) {
      return res.status(400).json({
        success: false,
        message: 'Cannot remove admin role from your own account'
      });
    }

    const updateData = {};
    if (role !== undefined) updateData.role = role;
    if (is_admin !== undefined) updateData.is_admin = is_admin;

    await user.update(updateData);

    // Remove password from response
    const userResponse = user.toJSON();
    delete userResponse.password;

    res.json({
      success: true,
      message: 'User promoted successfully',
      data: userResponse
    });
  } catch (error) {
    console.error('Promote user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error promoting user',
      error: error.message
    });
  }
};

// Deactivate/Reactivate user
const toggleUserStatus = async (req, res) => {
  try {
    const { is_active } = req.body;
    
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Staff users can only toggle status for users in their branch
    if (!req.user.is_admin && user.branch_id !== req.user.branch_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to modify this user'
      });
    }

    // Prevent self-deactivation
    if (req.params.id === req.user.id.toString() && is_active === false) {
      return res.status(400).json({
        success: false,
        message: 'Cannot deactivate your own account'
      });
    }

    await user.update({ is_active });

    // Remove password from response
    const userResponse = user.toJSON();
    delete userResponse.password;

    const action = is_active ? 'activated' : 'deactivated';
    res.json({
      success: true,
      message: `User ${action} successfully`,
      data: userResponse
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user status',
      error: error.message
    });
  }
};

// Delete user (admin only)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Only admins can delete users
    if (!req.user.is_admin) {
      return res.status(403).json({
        success: false,
        message: 'Admin access required to delete users'
      });
    }

    // Prevent self-deletion
    if (req.params.id === req.user.id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    await user.destroy();

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user',
      error: error.message
    });
  }
};

// Get user statistics
const getUserStats = async (req, res) => {
  try {
    const branchCondition = !req.user.is_admin ? { branch_id: req.user.branch_id } : {};

    const totalUsers = await User.count({ where: branchCondition });
    const activeUsers = await User.count({ where: { ...branchCondition, is_active: true } });
    const staffUsers = await User.count({ where: { ...branchCondition, role: 'staff' } });
    const adminUsers = await User.count({ where: { ...branchCondition, is_admin: true } });

    // Recent registrations (last 7 days)
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    const recentRegistrations = await User.count({
      where: {
        ...branchCondition,
        created_at: { [Op.gte]: oneWeekAgo }
      }
    });

    res.json({
      success: true,
      data: {
        total_users: totalUsers,
        active_users: activeUsers,
        staff_users: staffUsers,
        admin_users: adminUsers,
        recent_registrations: recentRegistrations
      }
    });
  } catch (error) {
    console.error('User stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user statistics',
      error: error.message
    });
  }
};

module.exports = {
  getUsers,
  getUser,
  updateUser,
  promoteUser,
  toggleUserStatus,
  deleteUser,
  getUserStats
};