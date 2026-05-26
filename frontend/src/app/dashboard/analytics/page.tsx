'use client';
import { useEffect, useState, useCallback } from 'react';
import { analyticsAPI, expenseAPI, incomeAPI } from '@/lib/api';
import { MonthlyData, CategoryBreakdown } from '@/types';
import { formatCurrency, getErrorMessage, CATEGORY_COLORS } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import { Download } from 'lucide-react';
import { exportExpensesToPDF } from '@/lib/pdfExport';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';

export default function AnalyticsPage() {
  const { user } = useAuthStore();
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryBreakdown[]>([]);
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);
  const currency = user?.currency || 'USD';

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [monthly, categories] = await Promise.all([
        analyticsAPI.getMonthly(year),
        analyticsAPI.getCategories(3),
      ]);
      setMonthlyData(monthly.data.data);
      setCategoryData(categories.data.breakdown);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [year]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleExportPDF = async () => {
    try {
      const [expRes, incRes] = await Promise.all([expenseAPI.getAll({ limit: 500 }), incomeAPI.getAll({ limit: 500 })]);
      exportExpensesToPDF(expRes.data.expenses, currency, user?.name);
      toast.success('PDF exported!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const totalExpenses = monthlyData.reduce((s, d) => s + d.expenses, 0);
  const totalIncome = monthlyData.reduce((s, d) => s + d.income, 0);
  const totalSavings = totalIncome - totalExpenses;

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) => {
    if (active && payload?.length) {
      return (
        <div className="glass-card p-3 text-xs">
          <p className="font-bold text-slate-200 mb-2">{label}</p>
          {payload.map(p => (
            <div key={p.name} className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
              <span className="text-slate-400">{p.name}:</span>
              <span className="font-bold text-slate-200">{formatCurrency(p.value, currency)}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black tracking-tight">Analytics</h2>
          <p className="text-slate-500 text-sm">Financial insights & patterns</p>
        </div>
        <div className="flex gap-2">
          <select value={year} onChange={e => setYear(parseInt(e.target.value))} className="input-field w-28 text-sm">
            {[2022, 2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <button onClick={handleExportPDF} className="btn-ghost text-sm">
            <Download className="w-4 h-4" /> Export
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Income', value: formatCurrency(totalIncome, currency), color: 'text-emerald-400' },
          { label: 'Total Expenses', value: formatCurrency(totalExpenses, currency), color: 'text-red-400' },
          { label: 'Net Savings', value: formatCurrency(totalSavings, currency), color: totalSavings >= 0 ? 'text-emerald-400' : 'text-red-400' },
        ].map(card => (
          <div key={card.label} className="glass-card p-5">
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{card.label}</p>
            <p className={`text-2xl font-black ${card.color}`}>{card.value}</p>
            <p className="text-xs text-slate-600 mt-1">Full year {year}</p>
          </div>
        ))}
      </div>

      {/* Bar Chart */}
      <div className="glass-card p-5">
        <p className="section-title mb-5">Monthly Income vs Expenses</p>
        {loading ? <div className="skeleton h-56 rounded-xl" /> : (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthlyData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(71,85,105,0.2)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false}
                tickFormatter={v => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} width={45} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="income" name="Income" fill="#22c55e" radius={[4, 4, 0, 0]} opacity={0.9} />
              <Bar dataKey="expenses" name="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} opacity={0.9} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Savings Line Chart */}
        <div className="glass-card p-5">
          <p className="section-title mb-5">Monthly Savings Trend</p>
          {loading ? <div className="skeleton h-48 rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(71,85,105,0.2)" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false}
                  tickFormatter={v => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} width={45} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="savings" name="Savings" stroke="#22c55e" strokeWidth={2.5}
                  dot={{ fill: '#22c55e', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category Pie Chart */}
        <div className="glass-card p-5">
          <p className="section-title mb-5">Expense Categories (Last 3 Months)</p>
          {loading ? <div className="skeleton h-48 rounded-xl" /> : categoryData.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-10">No expense data</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                  dataKey="total" nameKey="_id" paddingAngle={3}>
                  {categoryData.map((entry, i) => (
                    <Cell key={entry._id} fill={CATEGORY_COLORS[entry._id] || `hsl(${i * 45}, 70%, 55%)`} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => [formatCurrency(value, currency), 'Total']}
                  contentStyle={{ background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(71,85,105,0.5)', borderRadius: '12px' }} />
                <Legend formatter={(value) => <span style={{ color: '#94a3b8', fontSize: '11px' }}>{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Category Breakdown Table */}
      {categoryData.length > 0 && (
        <div className="glass-card p-5">
          <p className="section-title mb-5">Category Breakdown</p>
          <div className="space-y-3">
            {categoryData.map(cat => (
              <div key={cat._id} className="flex items-center gap-4">
                <div className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ background: CATEGORY_COLORS[cat._id] || '#6b7280' }} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-slate-300">{cat._id}</span>
                    <span className="text-sm font-bold text-slate-100">{formatCurrency(cat.total, currency)}</span>
                  </div>
                  <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${cat.percentage}%`, background: CATEGORY_COLORS[cat._id] || '#6b7280' }}
                    />
                  </div>
                </div>
                <span className="text-xs text-slate-500 w-10 text-right">{cat.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
