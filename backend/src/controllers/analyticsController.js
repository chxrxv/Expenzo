const Expense = require('../models/Expense');
const Income = require('../models/Income');
const Task = require('../models/Task');

// GET /api/analytics/overview
const getOverview = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    const [
      currentExpenses,
      lastMonthExpenses,
      currentIncomes,
      lastMonthIncomes,
      taskStats,
    ] = await Promise.all([
      Expense.aggregate([
        { $match: { user: req.user._id, date: { $gte: startOfMonth, $lte: endOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      Expense.aggregate([
        { $match: { user: req.user._id, date: { $gte: startOfLastMonth, $lte: endOfLastMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Income.aggregate([
        { $match: { user: req.user._id, date: { $gte: startOfMonth, $lte: endOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      Income.aggregate([
        { $match: { user: req.user._id, date: { $gte: startOfLastMonth, $lte: endOfLastMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Task.aggregate([
        { $match: { user: req.user._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const totalExpenses = currentExpenses[0]?.total || 0;
    const lastExpenses = lastMonthExpenses[0]?.total || 0;
    const totalIncome = currentIncomes[0]?.total || 0;
    const lastIncome = lastMonthIncomes[0]?.total || 0;

    const expenseChange = lastExpenses ? ((totalExpenses - lastExpenses) / lastExpenses) * 100 : 0;
    const incomeChange = lastIncome ? ((totalIncome - lastIncome) / lastIncome) * 100 : 0;

    const taskCounts = { todo: 0, 'in-progress': 0, completed: 0 };
    taskStats.forEach(s => { taskCounts[s._id] = s.count; });

    res.json({
      currentMonth: {
        totalExpenses,
        totalIncome,
        netSavings: totalIncome - totalExpenses,
        expenseCount: currentExpenses[0]?.count || 0,
        incomeCount: currentIncomes[0]?.count || 0,
        savingsRate: totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0,
      },
      changes: {
        expenseChange: parseFloat(expenseChange.toFixed(1)),
        incomeChange: parseFloat(incomeChange.toFixed(1)),
      },
      tasks: taskCounts,
      budget: {
        monthly: req.user.monthlyBudget,
        spent: totalExpenses,
        remaining: req.user.monthlyBudget - totalExpenses,
        percentage: req.user.monthlyBudget > 0 ? (totalExpenses / req.user.monthlyBudget) * 100 : 0,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/analytics/monthly
const getMonthlyAnalytics = async (req, res, next) => {
  try {
    const { year = new Date().getFullYear() } = req.query;
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31, 23, 59, 59);

    const [expensesByMonth, incomesByMonth] = await Promise.all([
      Expense.aggregate([
        { $match: { user: req.user._id, date: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: { month: { $month: '$date' } },
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.month': 1 } },
      ]),
      Income.aggregate([
        { $match: { user: req.user._id, date: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: { month: { $month: '$date' } },
            total: { $sum: '$amount' },
          },
        },
        { $sort: { '_id.month': 1 } },
      ]),
    ]);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const data = months.map((name, i) => {
      const month = i + 1;
      const expData = expensesByMonth.find(e => e._id.month === month);
      const incData = incomesByMonth.find(e => e._id.month === month);
      return {
        month: name,
        expenses: expData?.total || 0,
        income: incData?.total || 0,
        savings: (incData?.total || 0) - (expData?.total || 0),
      };
    });

    res.json({ data, year: parseInt(year) });
  } catch (err) {
    next(err);
  }
};

// GET /api/analytics/categories
const getCategoryBreakdown = async (req, res, next) => {
  try {
    const { months = 1 } = req.query;
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - parseInt(months));

    const breakdown = await Expense.aggregate([
      { $match: { user: req.user._id, date: { $gte: startDate } } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          avgAmount: { $avg: '$amount' },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const totalAmount = breakdown.reduce((acc, b) => acc + b.total, 0);
    const enriched = breakdown.map(b => ({
      ...b,
      percentage: totalAmount > 0 ? parseFloat(((b.total / totalAmount) * 100).toFixed(1)) : 0,
    }));

    res.json({ breakdown: enriched, totalAmount });
  } catch (err) {
    next(err);
  }
};

// GET /api/analytics/recent-transactions
const getRecentTransactions = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const [expenses, incomes] = await Promise.all([
      Expense.find({ user: req.user._id }).sort('-date').limit(parseInt(limit)),
      Income.find({ user: req.user._id }).sort('-date').limit(parseInt(limit)),
    ]);

    const transactions = [
      ...expenses.map(e => ({ ...e.toObject(), type: 'expense' })),
      ...incomes.map(i => ({ ...i.toObject(), type: 'income' })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, parseInt(limit));

    res.json({ transactions });
  } catch (err) {
    next(err);
  }
};

module.exports = { getOverview, getMonthlyAnalytics, getCategoryBreakdown, getRecentTransactions };
