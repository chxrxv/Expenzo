'use client';
import { useEffect, useState, useCallback } from 'react';
import { incomeAPI } from '@/lib/api';
import { Income } from '@/types';
import { formatCurrency, formatDate, getErrorMessage, CATEGORY_COLORS } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit, X } from 'lucide-react';

const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Business', 'Investment', 'Rental', 'Gift', 'Bonus', 'Other'];

const emptyForm = {
  title: '', amount: '', category: 'Salary', description: '',
  date: new Date().toISOString().slice(0, 10), isRecurring: false,
};

export default function IncomePage() {
  const { user } = useAuthStore();
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const currency = user?.currency || 'USD';

  const fetchIncomes = useCallback(async () => {
    try {
      const res = await incomeAPI.getAll();
      setIncomes(res.data.incomes);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchIncomes(); }, [fetchIncomes]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await incomeAPI.update(editingId, { ...form, amount: parseFloat(form.amount) });
        toast.success('Income updated');
      } else {
        await incomeAPI.create({ ...form, amount: parseFloat(form.amount) });
        toast.success('Income recorded');
      }
      setShowModal(false);
      setEditingId(null);
      setForm(emptyForm);
      fetchIncomes();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleEdit = (income: Income) => {
    setForm({
      title: income.title, amount: income.amount.toString(),
      category: income.category, description: income.description || '',
      date: income.date.slice(0, 10), isRecurring: income.isRecurring,
    });
    setEditingId(income._id);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this income entry?')) return;
    try {
      await incomeAPI.delete(id);
      toast.success('Income deleted');
      fetchIncomes();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const totalIncome = incomes.reduce((s, i) => s + i.amount, 0);

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black tracking-tight">Income</h2>
          <p className="text-slate-500 text-sm">{incomes.length} entries · {formatCurrency(totalIncome, currency)} total</p>
        </div>
        <button onClick={() => { setForm(emptyForm); setEditingId(null); setShowModal(true); }} className="btn-brand">
          <Plus className="w-4 h-4" /> Add Income
        </button>
      </div>

      {/* Category Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {INCOME_CATEGORIES.slice(0, 4).map(cat => {
          const catTotal = incomes.filter(i => i.category === cat).reduce((s, i) => s + i.amount, 0);
          return (
            <div key={cat} className="glass-card p-4">
              <div className="w-8 h-8 rounded-lg mb-3 flex items-center justify-center text-xs font-bold"
                style={{ background: `${CATEGORY_COLORS[cat] || '#6b7280'}20`, color: CATEGORY_COLORS[cat] || '#6b7280' }}>
                {cat.slice(0, 2).toUpperCase()}
              </div>
              <p className="text-xs text-slate-500 mb-1">{cat}</p>
              <p className="text-sm font-bold text-slate-100">{formatCurrency(catTotal, currency)}</p>
            </div>
          );
        })}
      </div>

      {/* Income Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading…</div>
        ) : incomes.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-slate-400 mb-3">No income entries yet</p>
            <button onClick={() => setShowModal(true)} className="btn-brand">
              <Plus className="w-4 h-4" /> Record your first income
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  {['Date', 'Title', 'Category', 'Recurring', 'Amount', ''].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {incomes.map(income => (
                  <tr key={income._id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-4 py-3.5 text-sm text-slate-400">{formatDate(income.date)}</td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-semibold text-slate-200">{income.title}</p>
                      {income.description && <p className="text-xs text-slate-500 truncate">{income.description}</p>}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="badge" style={{
                        background: `${CATEGORY_COLORS[income.category] || '#6b7280'}20`,
                        color: CATEGORY_COLORS[income.category] || '#6b7280',
                      }}>
                        {income.category}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-400">
                      {income.isRecurring ? (
                        <span className="badge bg-blue-500/20 text-blue-400">Recurring</span>
                      ) : <span className="text-slate-600">One-time</span>}
                    </td>
                    <td className="px-4 py-3.5 text-sm font-bold text-emerald-400">
                      +{formatCurrency(income.amount, currency)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleEdit(income)} className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-slate-200">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDelete(income._id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-400 hover:text-red-400">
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
              <h3 className="text-lg font-black">{editingId ? 'Edit Income' : 'Record Income'}</h3>
              <button onClick={() => setShowModal(false)} className="btn-ghost p-2"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Title</label>
                <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                  className="input-field" placeholder="e.g. Monthly Salary" required />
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
                  {INCOME_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Description (optional)</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  className="input-field resize-none" rows={2} placeholder="Add a note…" />
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                <input type="checkbox" id="recurring" checked={form.isRecurring}
                  onChange={e => setForm({ ...form, isRecurring: e.target.checked })}
                  className="w-4 h-4 rounded accent-emerald-500" />
                <label htmlFor="recurring" className="text-sm text-slate-300 cursor-pointer">
                  This is a recurring income
                </label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-ghost flex-1">Cancel</button>
                <button type="submit" className="btn-brand flex-1">
                  {editingId ? 'Update' : 'Record Income'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
