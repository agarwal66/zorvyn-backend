const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

function generateToken(user) {
  const permissions = typeof user.role_permissions === 'string' ? JSON.parse(user.role_permissions) : user.role_permissions;
  
  return jwt.sign(
    { 
      userId: user.id, 
      email: user.email,
      roleId: user.role_id,
      roleName: user.role_name,
      permissions: permissions
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.user || !req.user.permissions.includes(permission)) {
      return res.status(403).json({ 
        error: 'Insufficient permissions',
        required: permission
      });
    }
    next();
  };
}

function requireRole(roleName) {
  return (req, res, next) => {
    if (!req.user || req.user.roleName !== roleName) {
      return res.status(403).json({ 
        error: 'Insufficient role privileges',
        required: roleName
      });
    }
    next();
  };
}

async function requireAdminOrSelf(req, res, next) {
  const targetUserId = parseInt(req.params.id || req.params.userId);
  
  if (req.user.roleName === 'admin' || req.user.userId === targetUserId) {
    return next();
  }
  
  return res.status(403).json({ 
    error: 'Access denied. You can only access your own resources or need admin privileges.'
  });
}

module.exports = {
  generateToken,
  authenticateToken,
  requirePermission,
  requireRole,
  requireAdminOrSelf
};
