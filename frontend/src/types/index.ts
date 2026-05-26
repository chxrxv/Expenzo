export interface User {
  id: string;
  name: string;
  email: string;
  currency: string;
  theme: 'dark' | 'light';
  monthlyBudget: number;
  avatar?: string;
  notifications?: {
    email: boolean;
    budgetAlert: boolean;
    weeklyReport: boolean;
  };
  createdAt: string;
}

export interface Expense {
  _id: string;
  title: string;
  amount: number;
  category: string;
  description?: string;
  date: string;
  paymentMethod: string;
  tags?: string[];
  isRecurring: boolean;
  recurringFrequency?: string | null;
  createdAt: string;
}

export interface Income {
  _id: string;
  title: string;
  amount: number;
  category: string;
  description?: string;
  date: string;
  isRecurring: boolean;
  createdAt: string;
}

export interface Task {
  _id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  dueDate?: string | null;
  completedAt?: string | null;
  tags?: string[];
  estimatedMinutes?: number | null;
  createdAt: string;
}

export interface Transaction {
  _id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  type: 'expense' | 'income';
}

export interface OverviewData {
  currentMonth: {
    totalExpenses: number;
    totalIncome: number;
    netSavings: number;
    expenseCount: number;
    incomeCount: number;
    savingsRate: number;
  };
  changes: {
    expenseChange: number;
    incomeChange: number;
  };
  tasks: {
    todo: number;
    'in-progress': number;
    completed: number;
  };
  budget: {
    monthly: number;
    spent: number;
    remaining: number;
    percentage: number;
  };
}

export interface MonthlyData {
  month: string;
  expenses: number;
  income: number;
  savings: number;
}

export interface CategoryBreakdown {
  _id: string;
  total: number;
  count: number;
  avgAmount: number;
  percentage: number;
}

export type ThemeMode = 'dark' | 'light';

export interface PaginationInfo {
  total: number;
  page: number;
  pages: number;
  limit: number;
}
