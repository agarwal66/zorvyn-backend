const express = require('express');
const FinancialRecord = require('../models/FinancialRecord');
const { authenticateToken, requirePermission } = require('../middleware/auth');
const { validate, recordValidationSchema, recordUpdateValidationSchema, validateQuery, filterValidationSchema } = require('../middleware/validation');
const { ObjectId } = require('../database/init');

const router = express.Router();

// Get all financial records (with filtering)
router.get('/', 
  authenticateToken, 
  requirePermission('read:records'),
  validateQuery(filterValidationSchema),
  async (req, res) => {
    try {
      const filters = { ...req.validatedQuery };
      
      // Non-admin users can only see their own records
      if (req.user.roleName !== 'admin') {
        filters.userId = req.user.userId;
      }
      
      const records = await FinancialRecord.findAll(filters, filters.limit, filters.offset);
      res.json(records);
    } catch (error) {
      console.error('Get records error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get financial record by ID
router.get('/:id', authenticateToken, requirePermission('read:records'), async (req, res) => {
  try {
    const record = await FinancialRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }
    
    // Non-admin users can only see their own records
    if (req.user.roleName !== 'admin' && record.user_id !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    res.json(record);
  } catch (error) {
    console.error('Get record error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create financial record
router.post('/',
  authenticateToken,
  requirePermission('write:records'),
  validate(recordValidationSchema),
  async (req, res) => {
    try {
      const recordData = {
        ...req.validatedBody,
        userId: req.user.userId
      };
      
      const newRecord = await FinancialRecord.create(recordData);
      const record = await FinancialRecord.findById(newRecord.id);
      
      res.status(201).json(record);
    } catch (error) {
      console.error('Create record error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Update financial record
router.put('/:id',
  authenticateToken,
  requirePermission('write:records'),
  validate(recordUpdateValidationSchema),
  async (req, res) => {
    try {
      const record = await FinancialRecord.findById(req.params.id);
      if (!record) {
        return res.status(404).json({ error: 'Record not found' });
      }
      
      // Non-admin users can only update their own records
      if (req.user.roleName !== 'admin' && record.user_id !== req.user.userId) {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const result = await FinancialRecord.update(req.params.id, req.validatedBody);
      if (result.changes === 0) {
        return res.status(400).json({ error: 'No changes made' });
      }
      
      const updatedRecord = await FinancialRecord.findById(req.params.id);
      res.json(updatedRecord);
    } catch (error) {
      console.error('Update record error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Delete financial record
router.delete('/:id',
  authenticateToken,
  requirePermission('write:records'),
  async (req, res) => {
    try {
      const record = await FinancialRecord.findById(req.params.id);
      if (!record) {
        return res.status(404).json({ error: 'Record not found' });
      }
      
      // Non-admin users can only delete their own records
      if (req.user.roleName !== 'admin' && record.user_id !== req.user.userId) {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const result = await FinancialRecord.delete(req.params.id);
      if (result.changes === 0) {
        return res.status(404).json({ error: 'Record not found' });
      }
      
      res.json({ message: 'Record deleted successfully' });
    } catch (error) {
      console.error('Delete record error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get categories (unique categories from records)
router.get('/categories/list',
  authenticateToken,
  requirePermission('read:records'),
  async (req, res) => {
    try {
      const database = require('../database/init').getDatabase();
      
      const matchStage = {};
      
      // Non-admin users can only see their own categories
      if (req.user.roleName !== 'admin') {
        matchStage.user_id = new ObjectId(req.user.userId);
      }
      
      const categories = await database.collection('financial_records')
        .aggregate([
          { $match: matchStage },
          { $group: { _id: '$category' } },
          { $sort: { _id: 1 } },
          { $project: { category: '$_id', _id: 0 } }
        ])
        .toArray();
      
      const categoryList = categories.map(item => item.category);
      res.json(categoryList);
    } catch (error) {
      console.error('Get categories error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

module.exports = router;
