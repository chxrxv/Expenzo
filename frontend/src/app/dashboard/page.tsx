'use client';
import { useEffect, useState, useCallback } from 'react';
import { analyticsAPI } from '@/lib/api';
import { OverviewData, Transaction, MonthlyData } from '@/types';
import { formatCurrency, formatDate, getErrorMessage, CATEGORY_COLORS } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import {
  TrendingUp, TrendingDown, DollarSign, Target, CheckCircle, Clock, Zap, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [overviewRes, txRes, monthlyRes] = await Promise.all([
        analyticsAPI.getOverview(),
        analyticsAPI.getRecentTransactions(8),
        analyticsAPI.getMonthly(),
      ]);
      setOverview(overviewRes.data);
      setTransactions(txRes.data.transactions);
      setMonthlyData(monthlyRes.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const currency = user?.currency || 'USD';

  const statCards = overview ? [
    {
      label: 'Total Income',
      value: formatCurrency(overview.currentMonth.totalIncome, currency),
      change: overview.changes.incomeChange,
      icon: TrendingUp,
      color: 'emerald',
      subtitle: 'This month',
    },
    {
      label: 'Total Expenses',
      value: formatCurrency(overview.currentMonth.totalExpenses, currency),
      change: overview.changes.expenseChange,
      icon: TrendingDown,
      color: 'red',
      subtitle: 'This month',
      invertChange: true,
    },
    {
      label: 'Net Savings',
      value: formatCurrency(overview.currentMonth.netSavings, currency),
      change: overview.currentMonth.savingsRate,
      icon: DollarSign,
      color: overview.currentMonth.netSavings >= 0 ? 'emerald' : 'red',
      subtitle: `${overview.currentMonth.savingsRate.toFixed(1)}% savings rate`,
    },
    {
      label: 'Budget Used',
      value: `${Math.min(overview.budget.percentage, 100).toFixed(0)}%`,
      change: null,
      icon: Target,
      color: overview.budget.percentage > 90 ? 'red' : overview.budget.percentage > 70 ? 'amber' : 'emerald',
      subtitle: `${formatCurrency(overview.budget.remaining, currency)} remaining`,
    },
  ] : [];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-32 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="skeleton h-64 rounded-2xl lg:col-span-2" />
          <div className="skeleton h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Welcome banner */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black tracking-tight">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
            <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
          </h2>
          <p className="text-slate-400 text-sm mt-1">Here's your financial overview for this month.</p>
        </div>
        <div className="hidden sm:flex items-center gap-2 glass-card px-4 py-2">
          <Zap className="w-4 h-4 text-emerald-400" />
          <span className="text-sm text-slate-300">Live data</span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <div key={card.label} className={`glass-card p-5 stagger-${i + 1} animate-slide-up`}>
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center
                ${card.color === 'emerald' ? 'bg-emerald-500/15' : card.color === 'red' ? 'bg-red-500/15' : 'bg-amber-500/15'}`}>
                <card.icon className={`w-5 h-5
                  ${card.color === 'emerald' ? 'text-emerald-400' : card.color === 'red' ? 'text-red-400' : 'text-amber-400'}`} />
              </div>
              {card.change !== null && (
                <span className={`flex items-center gap-0.5 text-xs font-semibold px-2 py-1 rounded-full
                  ${(card.invertChange ? card.change < 0 : card.change >= 0)
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'bg-red-500/10 text-red-400'}`}>
                  {card.change >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {Math.abs(card.change).toFixed(1)}%
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">{card.label}</p>
            <p className="text-2xl font-black tracking-tight text-slate-100 mb-1">{card.value}</p>
            <p className="text-xs text-slate-500">{card.subtitle}</p>
          </div>
        ))}
      </div>

      {/* Budget progress bar */}
      {overview && (
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-semibold text-slate-200">Monthly Budget</p>
              <p className="text-xs text-slate-500">
                {formatCurrency(overview.budget.spent, currency)} of {formatCurrency(overview.budget.monthly, currency)} used
              </p>
            </div>
            <span className={`text-sm font-bold ${overview.budget.percentage > 90 ? 'text-red-400' : overview.budget.percentage > 70 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {overview.budget.percentage.toFixed(1)}%
            </span>
          </div>
          <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${
                overview.budget.percentage > 90 ? 'bg-red-500' : overview.budget.percentage > 70 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(overview.budget.percentage, 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Charts + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Monthly Chart */}
        <div className="glass-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <p className="section-title">Income vs Expenses</p>
            <span className="text-xs text-slate-500">{new Date().getFullYear()}</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(71,85,105,0.2)" />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false}
                tickFormatter={v => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} width={45} />
              <Tooltip
                contentStyle={{ background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(71,85,105,0.5)', borderRadius: '12px' }}
                labelStyle={{ color: '#f1f5f9', fontWeight: 600 }}
                formatter={(value: number) => [formatCurrency(value, currency), '']}
              />
              <Area type="monotone" dataKey="income" stroke="#22c55e" strokeWidth={2} fill="url(#incomeGrad)" name="Income" />
              <Area type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} fill="url(#expenseGrad)" name="Expenses" />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-6 mt-3">
            <div className="flex items-center gap-2"><div className="w-3 h-0.5 bg-emerald-500 rounded" /><span className="text-xs text-slate-500">Income</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-0.5 bg-red-500 rounded" /><span className="text-xs text-slate-500">Expenses</span></div>
          </div>
        </div>

        {/* Task Stats */}
        {overview && (
          <div className="glass-card p-5">
            <p className="section-title mb-5">Task Overview</p>
            <div className="space-y-4">
              {[
                { label: 'To Do', count: overview.tasks.todo, color: 'bg-slate-500', icon: Clock },
                { label: 'In Progress', count: overview.tasks['in-progress'], color: 'bg-blue-500', icon: Zap },
                { label: 'Completed', count: overview.tasks.completed, color: 'bg-emerald-500', icon: CheckCircle },
              ].map(({ label, count, color, icon: Icon }) => (
                <div key={label} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
                  <div className={`w-2 h-2 rounded-full ${color} flex-shrink-0`} />
                  <Icon className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-300 flex-1">{label}</span>
                  <span className="text-sm font-bold text-slate-100">{count}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 pt-4 border-t border-white/[0.05]">
              <p className="text-xs text-slate-500 mb-3">Completion Rate</p>
              <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
                {(() => {
                  const total = overview.tasks.todo + overview.tasks['in-progress'] + overview.tasks.completed;
                  const rate = total > 0 ? (overview.tasks.completed / total) * 100 : 0;
                  return (
                    <>
                      <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${rate}%` }} />
                    </>
                  );
                })()}
              </div>
              <p className="text-right text-xs text-slate-500 mt-1">
                {overview.tasks.completed}/{overview.tasks.todo + overview.tasks['in-progress'] + overview.tasks.completed} tasks done
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Recent Transactions */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-5">
          <p className="section-title">Recent Transactions</p>
        </div>
        <div className="space-y-2">
          {transactions.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">No transactions yet</p>
          ) : (
            transactions.map((tx) => (
              <div key={tx._id} className="flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-white/[0.03] transition-colors">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0"
                  style={{ background: `${CATEGORY_COLORS[tx.category] || '#6b7280'}20`, color: CATEGORY_COLORS[tx.category] || '#6b7280' }}
                >
                  {tx.category.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-200 truncate">{tx.title}</p>
                  <p className="text-xs text-slate-500">{tx.category} · {formatDate(tx.date)}</p>
                </div>
                <span className={`text-sm font-bold flex-shrink-0 ${tx.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, currency)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
