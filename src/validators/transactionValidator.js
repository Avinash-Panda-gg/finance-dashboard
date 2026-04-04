const { body, validationResult } = require('express-validator');
const { errorResponse } = require('../utils/responseHelper');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return errorResponse(res, 'Validation failed', 422, errors.array());
  }
  next();
};

const transactionValidator = [
  body('amount')
    .isFloat({ gt: 0 })
    .withMessage('Amount must be a positive number'),
  body('type')
    .isIn(['income', 'expense'])
    .withMessage('Type must be income or expense'),
  body('category')
    .isIn([
      'salary',
      'freelance',
      'investment',
      'food',
      'transport',
      'utilities',
      'entertainment',
      'health',
      'education',
      'shopping',
      'other',
    ])
    .withMessage('Invalid category'),
  body('date')
    .optional()
    .isISO8601() //Proper Date format
    .withMessage('Date must be a valid ISO date'),
  body('notes')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters'),
  handleValidation,
];

module.exports = { transactionValidator };