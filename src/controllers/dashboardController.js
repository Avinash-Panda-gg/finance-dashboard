const Transaction = require('../models/Transaction');
const { successResponse, errorResponse } = require('../utils/responseHelper');

// GET /api/dashboard/summary
const getSummary = async (req, res) => {
  try {
    const result = await Transaction.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    let totalIncome = 0;
    let totalExpense = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    result.forEach((r) => {
      if (r._id === 'income') {
        totalIncome = r.total;
        incomeCount = r.count;
      } else {
        totalExpense = r.total;
        expenseCount = r.count;
      }
    });

    return successResponse(res, 'Summary fetched', {
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense,
      incomeCount,
      expenseCount,
      totalTransactions: incomeCount + expenseCount,
    });
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// GET /api/dashboard/category-totals
const getCategoryTotals = async (req, res) => {
  try {
    const { type } = req.query;
    const matchFilter = { isDeleted: false };
    if (type) matchFilter.type = type;

    const result = await Transaction.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: { category: '$category', type: '$type' },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const formatted = result.map((r) => ({
      category: r._id.category,
      type: r._id.type,
      total: r.total,
      count: r.count,
    }));

    return successResponse(res, 'Category totals fetched', formatted);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// GET /api/dashboard/monthly-trends
const getMonthlyTrends = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    const result = await Transaction.aggregate([
      {
        $match: {
          isDeleted: false,
          date: {
            $gte: new Date(`${year}-01-01`),
            $lte: new Date(`${year}-12-31`),
          },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.month': 1 } },
    ]);

    // Build full 12 month structure
    const months = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      income: 0,
      expense: 0,
    }));

    result.forEach((r) => {
      const monthIndex = r._id.month - 1;
      if (r._id.type === 'income') months[monthIndex].income = r.total;
      else months[monthIndex].expense = r.total;
    });

    months.forEach((m) => {
      m.net = m.income - m.expense;
    });

    return successResponse(res, 'Monthly trends fetched', { year, months });
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// GET /api/dashboard/recent
const getRecentActivity = async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    const transactions = await Transaction.find()
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    return successResponse(res, 'Recent activity fetched', transactions);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// GET /api/dashboard/weekly-trends
const getWeeklyTrends = async (req, res) => {
  try {
    const today = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 6);

    const result = await Transaction.aggregate([
      {
        $match: {
          isDeleted: false,
          date: { $gte: sevenDaysAgo, $lte: today },
        },
      },
      {
        $group: {
          _id: {
            day: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.day': 1 } },
    ]);

    return successResponse(res, 'Weekly trends fetched', result);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

module.exports = {
  getSummary,
  getCategoryTotals,
  getMonthlyTrends,
  getRecentActivity,
  getWeeklyTrends,
};