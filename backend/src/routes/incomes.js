// incomes.js
const express = require('express');
const { body } = require('express-validator');
const { getIncomes, createIncome, updateIncome, deleteIncome } = require('../controllers/incomeController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/', getIncomes);
router.post('/', [
  body('title').trim().notEmpty(),
  body('amount').isFloat({ min: 0.01 }),
  body('category').notEmpty(),
  body('date').isISO8601(),
], createIncome);
router.put('/:id', updateIncome);
router.delete('/:id', deleteIncome);

module.exports = router;
