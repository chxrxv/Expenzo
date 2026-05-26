require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const Task = require('../models/Task');

const expenseCategories = [
  'Food & Dining', 'Transportation', 'Shopping', 'Entertainment',
  'Health & Fitness', 'Bills & Utilities', 'Education', 'Travel', 'Other'
];

const incomeCategories = ['Salary', 'Freelance', 'Investment', 'Bonus'];

const randomBetween = (min, max) => Math.random() * (max - min) + min;
const randomInt = (min, max) => Math.floor(randomBetween(min, max));
const randomItem = (arr) => arr[randomInt(0, arr.length)];

const generateMonthlyExpenses = (userId, year, month) => {
  const count = randomInt(8, 20);
  const expenses = [];
  for (let i = 0; i < count; i++) {
    const day = randomInt(1, 28);
    expenses.push({
      user: userId,
      title: `${randomItem(['Coffee', 'Lunch', 'Groceries', 'Uber', 'Netflix', 'Amazon', 'Gym', 'Doctor', 'Gas', 'Electricity'])} - ${randomItem(['Jan', 'Feb', 'Mar'])}`,
      amount: parseFloat(randomBetween(5, 350).toFixed(2)),
      category: randomItem(expenseCategories),
      date: new Date(year, month, day),
      paymentMethod: randomItem(['Credit Card', 'Debit Card', 'Cash', 'Digital Wallet']),
      description: 'Auto-generated seed entry',
    });
  }
  return expenses;
};

const generateMonthlyIncomes = (userId, year, month) => {
  const incomes = [
    {
      user: userId,
      title: 'Monthly Salary',
      amount: 5500,
      category: 'Salary',
      date: new Date(year, month, 1),
      isRecurring: true,
      recurringFrequency: 'monthly',
    },
  ];
  if (Math.random() > 0.5) {
    incomes.push({
      user: userId,
      title: 'Freelance Project',
      amount: parseFloat(randomBetween(300, 1500).toFixed(2)),
      category: 'Freelance',
      date: new Date(year, month, randomInt(5, 25)),
    });
  }
  return incomes;
};

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/expenzo');
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Expense.deleteMany({}),
      Income.deleteMany({}),
      Task.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // Create demo user
    const hashedPassword = await bcrypt.hash('demo1234', 12);
    const user = await User.create({
      name: 'Alex Morgan',
      email: 'demo@expenzo.com',
      password: hashedPassword,
      currency: 'USD',
      theme: 'dark',
      monthlyBudget: 4000,
    });
    console.log('👤 Demo user created:', user.email);

    // Generate 12 months of data
    const year = new Date().getFullYear();
    const allExpenses = [];
    const allIncomes = [];

    for (let month = 0; month < 12; month++) {
      allExpenses.push(...generateMonthlyExpenses(user._id, year, month));
      allIncomes.push(...generateMonthlyIncomes(user._id, year, month));
    }

    await Expense.insertMany(allExpenses);
    await Income.insertMany(allIncomes);
    console.log(`💰 Created ${allExpenses.length} expenses and ${allIncomes.length} income entries`);

    // Create tasks
    const tasks = [
      { user: user._id, title: 'Review Q4 budget report', priority: 'high', status: 'todo', category: 'Finance', dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) },
      { user: user._id, title: 'Set up automatic savings transfer', priority: 'medium', status: 'in-progress', category: 'Finance' },
      { user: user._id, title: 'Cancel unused subscriptions', priority: 'low', status: 'todo', category: 'Personal' },
      { user: user._id, title: 'Update monthly expense tracker', priority: 'medium', status: 'completed', category: 'Finance', completedAt: new Date() },
      { user: user._id, title: 'Research investment options', priority: 'high', status: 'todo', category: 'Finance', dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
      { user: user._id, title: 'Annual health check-up', priority: 'medium', status: 'todo', category: 'Health', dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) },
      { user: user._id, title: 'Complete online JavaScript course', priority: 'low', status: 'in-progress', category: 'Learning' },
      { user: user._id, title: 'Prepare tax documents', priority: 'urgent', status: 'todo', category: 'Finance', dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
    ];

    await Task.insertMany(tasks);
    console.log(`✅ Created ${tasks.length} tasks`);

    console.log('\n🎉 Seed complete!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Demo Credentials:');
    console.log('  Email:    demo@expenzo.com');
    console.log('  Password: demo1234');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
};

seed();
