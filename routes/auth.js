const express = require('express');
const User = require('../models/User');
const Role = require('../models/Role');
const { generateToken, authenticateToken } = require('../middleware/auth');
const { validate, loginValidationSchema } = require('../middleware/validation');

const router = express.Router();

// Login endpoint
router.post('/login', validate(loginValidationSchema), async (req, res) => {
  try {
    const { email, password } = req.validatedBody;
    
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    if (user.status !== 'active') {
      return res.status(401).json({ error: 'Account is inactive' });
    }
    
    const isValidPassword = await User.validatePassword(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = generateToken(user);
    
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role_name,
        permissions: typeof user.role_permissions === 'string' ? JSON.parse(user.role_permissions) : user.role_permissions
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Register endpoint (only for creating initial users)
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, roleName = 'viewer' } = req.body;
    
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }
    
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: 'User with this email already exists' });
    }
    
    const role = await Role.findByName(roleName);
    if (!role) {
      return res.status(400).json({ error: 'Invalid role specified' });
    }
    
    const userData = { username, email, password, roleId: role.id };
    const newUser = await User.create(userData);
    
    const user = await User.findById(newUser.id);
    const token = generateToken(user);
    
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role_name,
        permissions: typeof user.role_permissions === 'string' ? JSON.parse(user.role_permissions) : user.role_permissions
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Verify token endpoint
router.get('/verify', authenticateToken, (req, res) => {
  res.json({
    valid: true,
    user: {
      id: req.user.userId,
      email: req.user.email,
      role: req.user.roleName,
      permissions: req.user.permissions
    }
  });
});

module.exports = router;
