const { validationResult } = require('express-validator');
const Income = require('../models/Income');

const getIncomes = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, category, startDate, endDate, sort = '-date' } = req.query;

    const query = { user: req.user._id };
    if (category) query.category = category;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const total = await Income.countDocuments(query);
    const incomes = await Income.find(query)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ incomes, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (err) {
    next(err);
  }
};

const createIncome = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const income = await Income.create({ ...req.body, user: req.user._id });
    res.status(201).json({ message: 'Income recorded', income });
  } catch (err) {
    next(err);
  }
};

const updateIncome = async (req, res, next) => {
  try {
    const income = await Income.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!income) return res.status(404).json({ error: 'Income not found.' });
    res.json({ message: 'Income updated', income });
  } catch (err) {
    next(err);
  }
};

const deleteIncome = async (req, res, next) => {
  try {
    const income = await Income.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!income) return res.status(404).json({ error: 'Income not found.' });
    res.json({ message: 'Income deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getIncomes, createIncome, updateIncome, deleteIncome };
