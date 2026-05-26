'use client';
import { useEffect, useState, useCallback } from 'react';
import { expenseAPI } from '@/lib/api';
import { Expense } from '@/types';
import { formatCurrency, formatDate, getErrorMessage, CATEGORY_COLORS } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import { Plus, Search, Trash2, Edit, Download, Filter, X } from 'lucide-react';
import { exportExpensesToPDF } from '@/lib/pdfExport';

const EXPENSE_CATEGORIES = [
  'Food & Dining', 'Transportation', 'Shopping', 'Entertainment',
  'Health & Fitness', 'Bills & Utilities', 'Education', 'Travel',
  'Housing', 'Personal Care', 'Investments', 'Other'
];

const PAYMENT_METHODS = ['Cash', 'Credit Card', 'Debit Card', 'Bank Transfer', 'Digital Wallet', 'Other'];

const emptyForm = {
  title: '', amount: '', category: 'Food & Dining', description: '',
  date: new Date().toISOString().slice(0, 10), paymentMethod: 'Cash',
};

export default function ExpensesPage() {
  const { user } = useAuthStore();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [total, setTotal] = useState(0);

  const currency = user?.currency || 'USD';

  const fetchExpenses = useCallback(async () => {
    try {
      const params: Record<string, string> = {};
      if (filterCategory) params.category = filterCategory;
      if (search) params.search = search;
      const res = await expenseAPI.getAll(params);
      setExpenses(res.data.expenses);
      setTotal(res.data.pagination.total);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filterCategory, search]);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await expenseAPI.update(editingId, { ...form, amount: parseFloat(form.amount) });
        toast.success('Expense updated');
      } else {
        await expenseAPI.create({ ...form, amount: parseFloat(form.amount) });
        toast.success('Expense added');
      }
      setShowModal(false);
      setEditingId(null);
      setForm(emptyForm);
      fetchExpenses();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleEdit = (expense: Expense) => {
    setForm({
      title: expense.title,
      amount: expense.amount.toString(),
      category: expense.category,
      description: expense.description || '',
      date: expense.date.slice(0, 10),
      paymentMethod: expense.paymentMethod,
    });
    setEditingId(expense._id);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this expense?')) return;
    try {
      await expenseAPI.delete(id);
      toast.success('Expense deleted');
      fetchExpenses();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const totalAmount = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-5 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black tracking-tight">Expenses</h2>
          <p className="text-slate-500 text-sm">{total} transactions · {formatCurrency(totalAmount, currency)} total</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => exportExpensesToPDF(expenses, currency, user?.name)}
            className="btn-ghost text-sm"
          >
            <Download className="w-4 h-4" />
            Export PDF
          </button>
          <button onClick={() => { setForm(emptyForm); setEditingId(null); setShowModal(true); }} className="btn-brand">
            <Plus className="w-4 h-4" />
            Add Expense
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search expenses…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="input-field pl-10 sm:w-48"
          >
            <option value="">All Categories</option>
            {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        {(search || filterCategory) && (
          <button onClick={() => { setSearch(''); setFilterCategory(''); }} className="btn-ghost">
            <X className="w-4 h-4" /> Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading…</div>
        ) : expenses.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-slate-400 mb-3">No expenses found</p>
            <button onClick={() => setShowModal(true)} className="btn-brand">
              <Plus className="w-4 h-4" /> Add your first expense
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  {['Date', 'Title', 'Category', 'Payment', 'Amount', ''].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {expenses.map(expense => (
                  <tr key={expense._id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-4 py-3.5 text-sm text-slate-400 whitespace-nowrap">{formatDate(expense.date)}</td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-semibold text-slate-200">{expense.title}</p>
                      {expense.description && <p className="text-xs text-slate-500 truncate max-w-xs">{expense.description}</p>}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className="badge text-xs"
                        style={{
                          background: `${CATEGORY_COLORS[expense.category] || '#6b7280'}20`,
                          color: CATEGORY_COLORS[expense.category] || '#6b7280',
                        }}
                      >
                        {expense.category}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-400 hidden md:table-cell">{expense.paymentMethod}</td>
                    <td className="px-4 py-3.5 text-sm font-bold text-red-400 whitespace-nowrap">
                      -{formatCurrency(expense.amount, currency)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleEdit(expense)} className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-slate-200 transition-colors">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDelete(expense._id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-black">{editingId ? 'Edit Expense' : 'Add Expense'}</h3>
              <button onClick={() => setShowModal(false)} className="btn-ghost p-2"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Title</label>
                <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                  className="input-field" placeholder="e.g. Grocery shopping" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Amount ({currency})</label>
                  <input type="number" step="0.01" min="0.01" value={form.amount}
                    onChange={e => setForm({ ...form, amount: e.target.value })}
                    className="input-field" placeholder="0.00" required />
                </div>
                <div>
                  <label className="label">Date</label>
                  <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                    className="input-field" required />
                </div>
              </div>
              <div>
                <label className="label">Category</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                  className="input-field">
                  {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Payment Method</label>
                <select value={form.paymentMethod} onChange={e => setForm({ ...form, paymentMethod: e.target.value })}
                  className="input-field">
                  {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Description (optional)</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  className="input-field resize-none" rows={2} placeholder="Add a note…" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-ghost flex-1">Cancel</button>
                <button type="submit" className="btn-brand flex-1">
                  {editingId ? 'Update' : 'Add Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
