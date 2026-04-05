const express = require('express');
const User = require('../models/User');
const Role = require('../models/Role');
const { authenticateToken, requirePermission, requireAdminOrSelf } = require('../middleware/auth');
const { validate, userValidationSchema, userUpdateValidationSchema } = require('../middleware/validation');

const router = express.Router();

// Get all users (admin only)
router.get('/', authenticateToken, requirePermission('manage:users'), async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;
    
    const users = await User.findAll(limit, offset);
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get current user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role_name,
      status: user.status,
      created_at: user.created_at
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user by ID (admin or self)
router.get('/:id', authenticateToken, requireAdminOrSelf, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role_name,
      status: user.status,
      created_at: user.created_at,
      updated_at: user.updated_at
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create user (admin only)
router.post('/', 
  authenticateToken, 
  requirePermission('manage:users'),
  validate(userValidationSchema),
  async (req, res) => {
    try {
      const existingUser = await User.findByEmail(req.validatedBody.email);
      if (existingUser) {
        return res.status(409).json({ error: 'User with this email already exists' });
      }
      
      const newUser = await User.create(req.validatedBody);
      const user = await User.findById(newUser.id);
      
      res.status(201).json({
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role_name,
        status: user.status,
        created_at: user.created_at
      });
    } catch (error) {
      console.error('Create user error:', error);
      
      // Handle duplicate key error specifically
      if (error.code === 11000 && error.keyPattern?.email) {
        return res.status(409).json({ error: 'User with this email already exists' });
      }
      
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Update user (admin or self)
router.put('/:id',
  authenticateToken,
  requireAdminOrSelf,
  validate(userUpdateValidationSchema),
  async (req, res) => {
    try {
      const user = await User.findById(req.params.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      // Only admins can change roles
      if (req.validatedBody.roleId && req.user.roleName !== 'admin') {
        return res.status(403).json({ error: 'Only admins can change user roles' });
      }
      
      const result = await User.update(req.params.id, req.validatedBody);
      if (result.changes === 0) {
        return res.status(400).json({ error: 'No changes made' });
      }
      
      const updatedUser = await User.findById(req.params.id);
      res.json({
        id: updatedUser.id,
        username: updatedUser.username,
        email: updatedUser.email,
        role: updatedUser.role_name,
        status: updatedUser.status,
        updated_at: updatedUser.updated_at
      });
    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Delete user (admin only)
router.delete('/:id',
  authenticateToken,
  requirePermission('manage:users'),
  async (req, res) => {
    try {
      if (parseInt(req.params.id) === req.user.userId) {
        return res.status(400).json({ error: 'Cannot delete your own account' });
      }
      
      const result = await User.delete(req.params.id);
      if (result.changes === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      res.json({ message: 'User deleted successfully' });
    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get available roles
router.get('/roles/list', authenticateToken, async (req, res) => {
  try {
    const roles = await Role.findAll();
    res.json(roles);
  } catch (error) {
    console.error('Get roles error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
