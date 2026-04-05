const Joi = require('joi');

const userValidationSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  roleId: Joi.string().required(),
  status: Joi.string().valid('active', 'inactive').optional()
});

const userUpdateValidationSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).optional(),
  email: Joi.string().email().optional(),
  roleId: Joi.string().optional(),
  status: Joi.string().valid('active', 'inactive').optional()
}).min(1);

const recordValidationSchema = Joi.object({
  amount: Joi.number().positive().required(),
  type: Joi.string().valid('income', 'expense').required(),
  category: Joi.string().min(1).max(50).required(),
  date: Joi.date().iso().required(),
  description: Joi.string().max(500).optional()
});

const recordUpdateValidationSchema = Joi.object({
  amount: Joi.number().positive().optional(),
  type: Joi.string().valid('income', 'expense').optional(),
  category: Joi.string().min(1).max(50).optional(),
  date: Joi.date().iso().optional(),
  description: Joi.string().max(500).optional()
}).min(1);

const loginValidationSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const filterValidationSchema = Joi.object({
  userId: Joi.number().integer().positive().optional(),
  type: Joi.string().valid('income', 'expense').optional(),
  category: Joi.string().optional(),
  startDate: Joi.date().iso().optional(),
  endDate: Joi.date().iso().optional(),
  limit: Joi.number().integer().positive().max(100).default(50),
  offset: Joi.number().integer().min(0).default(0)
});

function validate(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }
    req.validatedBody = value;
    next();
  };
}

function validateQuery(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query);
    if (error) {
      return res.status(400).json({
        error: 'Query validation failed',
        details: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }
    req.validatedQuery = value;
    next();
  };
}

module.exports = {
  validate,
  validateQuery,
  userValidationSchema,
  userUpdateValidationSchema,
  recordValidationSchema,
  recordUpdateValidationSchema,
  loginValidationSchema,
  filterValidationSchema
};
