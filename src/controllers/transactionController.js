const Transaction = require('../models/Transaction');
const { successResponse, errorResponse } = require('../utils/responseHelper');

// GET /api/transactions
const getTransactions = async (req, res) => {
  try {
    const { type, category, startDate, endDate, page = 1, limit = 10 } = req.query;

    const filter = {};

    if (type) filter.type = type;
    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Transaction.countDocuments(filter);
    const transactions = await Transaction.find(filter)
      .populate('createdBy', 'name email')
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    return successResponse(res, 'Transactions fetched', {
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      transactions,
    });
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// GET /api/transactions/:id
const getTransactionById = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('createdBy', 'name email');
    if (!transaction) return errorResponse(res, 'Transaction not found', 404);
    return successResponse(res, 'Transaction fetched', transaction);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// POST /api/transactions (admin only)
const createTransaction = async (req, res) => {
  try {
    const { amount, type, category, date, notes } = req.body;
    const transaction = await Transaction.create({
      amount,
      type,
      category,
      date,
      notes,
      createdBy: req.user._id,
    });
    return successResponse(res, 'Transaction created', transaction, 201);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// PUT /api/transactions/:id (admin only)
const updateTransaction = async (req, res) => {
  try {
    const { amount, type, category, date, notes } = req.body;
    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      { amount, type, category, date, notes },
      { new: true, runValidators: true }
    );
    if (!transaction) return errorResponse(res, 'Transaction not found', 404);
    return successResponse(res, 'Transaction updated', transaction);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// DELETE /api/transactions/:id (admin only) soft delete
const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    );
    if (!transaction) return errorResponse(res, 'Transaction not found', 404);
    return successResponse(res, 'Transaction deleted');
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

module.exports = {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};