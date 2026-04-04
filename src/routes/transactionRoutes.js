const express = require('express');
const router = express.Router();
const {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { transactionValidator } = require('../validators/transactionValidator');

// All routes require login
router.use(protect);

// Viewer, Analyst, Admin can read
router.get('/',    authorize('viewer', 'analyst', 'admin'), getTransactions);
router.get('/:id', authorize('viewer', 'analyst', 'admin'), getTransactionById);

// Only Admin can create, update, delete
router.post('/',      authorize('admin'), transactionValidator, createTransaction);
router.put('/:id',    authorize('admin'), transactionValidator, updateTransaction);
router.delete('/:id', authorize('admin'), deleteTransaction);

module.exports = router;