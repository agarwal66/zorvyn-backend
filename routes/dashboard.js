const express = require('express');
const FinancialRecord = require('../models/FinancialRecord');
const { authenticateToken, requirePermission } = require('../middleware/auth');
const { validateQuery, filterValidationSchema } = require('../middleware/validation');
const { ObjectId } = require('../database/init');

const router = express.Router();

// Get overall summary (total income, expenses, net balance)
router.get('/summary',
  authenticateToken,
  requirePermission('read:dashboard'),
  validateQuery(filterValidationSchema),
  async (req, res) => {
    try {
      const filters = { ...req.validatedQuery };
      
      // Non-admin users can only see their own data
      if (req.user.roleName !== 'admin') {
        filters.userId = req.user.userId;
      }
      
      const database = await require('../database/init').getDatabase();
      
      const matchStage = {};
      
      if (filters.userId) {
        matchStage.user_id = new ObjectId(filters.userId);
      }
      
      if (filters.startDate || filters.endDate) {
        matchStage.date = {};
        if (filters.startDate) {
          matchStage.date.$gte = new Date(filters.startDate);
        }
        if (filters.endDate) {
          matchStage.date.$lte = new Date(filters.endDate);
        }
      }
      
      const pipeline = [
        { $match: matchStage },
        {
          $group: {
            _id: '$type',
            total: { $sum: '$amount' },
            count: { $sum: 1 }
          }
        },
        {
          $project: {
            type: '$_id',
            total: 1,
            count: 1,
            _id: 0
          }
        }
      ];
      
      const results = await database.collection('financial_records').aggregate(pipeline).toArray();
      
      const income = results.find(r => r.type === 'income')?.total || 0;
      const expenses = results.find(r => r.type === 'expense')?.total || 0;
      const netBalance = income - expenses;
      
      res.json({
        totalIncome: income,
        totalExpenses: expenses,
        netBalance,
        transactionCount: results.reduce((sum, r) => sum + r.count, 0)
      });
    } catch (error) {
      console.error('Get summary error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get category-wise totals
router.get('/categories',
  authenticateToken,
  requirePermission('read:dashboard'),
  validateQuery(filterValidationSchema),
  async (req, res) => {
    try {
      const filters = { ...req.validatedQuery };
      
      // Non-admin users can only see their own data
      if (req.user.roleName !== 'admin') {
        filters.userId = req.user.userId;
      }
      
      const summary = await FinancialRecord.getSummary(filters);
      res.json(summary);
    } catch (error) {
      console.error('Get categories error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get monthly trends
router.get('/trends',
  authenticateToken,
  requirePermission('read:analytics'),
  validateQuery(filterValidationSchema),
  async (req, res) => {
    try {
      const filters = { ...req.validatedQuery };
      
      // Non-admin users can only see their own data
      if (req.user.roleName !== 'admin') {
        filters.userId = req.user.userId;
      }
      
      const trends = await FinancialRecord.getMonthlyTrends(filters);
      res.json(trends);
    } catch (error) {
      console.error('Get trends error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get recent activity
router.get('/recent',
  authenticateToken,
  requirePermission('read:dashboard'),
  async (req, res) => {
    try {
      const limit = parseInt(req.query.limit) || 10;
      const filters = {};
      
      // Non-admin users can only see their own data
      if (req.user.roleName !== 'admin') {
        filters.userId = req.user.userId;
      }
      
      const recentRecords = await FinancialRecord.findAll(filters, limit, 0);
      res.json(recentRecords);
    } catch (error) {
      console.error('Get recent activity error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get comprehensive dashboard data
router.get('/overview',
  authenticateToken,
  requirePermission('read:dashboard'),
  validateQuery(filterValidationSchema),
  async (req, res) => {
    try {
      const filters = { ...req.validatedQuery };
      
      // Non-admin users can only see their own data
      if (req.user.roleName !== 'admin') {
        filters.userId = req.user.userId;
      }
      
      const database = await require('../database/init').getDatabase();
      
      const matchStage = {};
      
      if (filters.userId) {
        matchStage.user_id = new ObjectId(filters.userId);
      }
      
      if (filters.startDate || filters.endDate) {
        matchStage.date = {};
        if (filters.startDate) {
          matchStage.date.$gte = new Date(filters.startDate);
        }
        if (filters.endDate) {
          matchStage.date.$lte = new Date(filters.endDate);
        }
      }
      
      // Get basic summary
      const summaryPipeline = [
        { $match: matchStage },
        {
          $group: {
            _id: '$type',
            total: { $sum: '$amount' },
            count: { $sum: 1 }
          }
        },
        {
          $project: {
            type: '$_id',
            total: 1,
            count: 1,
            _id: 0
          }
        }
      ];
      
      // Get category breakdown
      const categorySummary = await FinancialRecord.getSummary(filters);
      
      // Get recent activity
      const recentActivity = await FinancialRecord.findAll(filters, 5, 0);
      
      // Execute summary pipeline
      const summaryResults = await database.collection('financial_records').aggregate(summaryPipeline).toArray();
      
      const income = summaryResults.find(r => r.type === 'income')?.total || 0;
      const expenses = summaryResults.find(r => r.type === 'expense')?.total || 0;
      const netBalance = income - expenses;
      
      res.json({
        summary: {
          totalIncome: income,
          totalExpenses: expenses,
          netBalance,
          transactionCount: summaryResults.reduce((sum, r) => sum + r.count, 0)
        },
        categories: categorySummary,
        recentActivity
      });
    } catch (error) {
      console.error('Get overview error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

module.exports = router;
