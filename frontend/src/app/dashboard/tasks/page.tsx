'use client';
import { useEffect, useState, useCallback } from 'react';
import { taskAPI } from '@/lib/api';
import { Task } from '@/types';
import { formatDate, getErrorMessage, PRIORITY_CONFIG, STATUS_CONFIG } from '@/lib/utils';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit, X, CheckCircle, Clock, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

const TASK_CATEGORIES = ['Work', 'Personal', 'Finance', 'Health', 'Learning', 'Other'];

const emptyForm = {
  title: '', description: '', status: 'todo' as Task['status'],
  priority: 'medium' as Task['priority'], category: 'Personal',
  dueDate: '', estimatedMinutes: '',
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState({ total: 0, todo: 0, inProgress: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [filterStatus, setFilterStatus] = useState<string>('');

  const fetchTasks = useCallback(async () => {
    try {
      const params: Record<string, string> = {};
      if (filterStatus) params.status = filterStatus;
      const res = await taskAPI.getAll(params);
      setTasks(res.data.tasks);
      setStats(res.data.stats);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        dueDate: form.dueDate || null,
        estimatedMinutes: form.estimatedMinutes ? parseInt(form.estimatedMinutes) : null,
      };
      if (editingId) {
        await taskAPI.update(editingId, payload);
        toast.success('Task updated');
      } else {
        await taskAPI.create(payload);
        toast.success('Task created');
      }
      setShowModal(false);
      setEditingId(null);
      setForm(emptyForm);
      fetchTasks();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const toggleStatus = async (task: Task) => {
    const nextStatus: Record<Task['status'], Task['status']> = {
      'todo': 'in-progress',
      'in-progress': 'completed',
      'completed': 'todo',
    };
    try {
      await taskAPI.update(task._id, { status: nextStatus[task.status] });
      fetchTasks();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this task?')) return;
    try {
      await taskAPI.delete(id);
      toast.success('Task deleted');
      fetchTasks();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleEdit = (task: Task) => {
    setForm({
      title: task.title, description: task.description || '',
      status: task.status, priority: task.priority, category: task.category,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      estimatedMinutes: task.estimatedMinutes?.toString() || '',
    });
    setEditingId(task._id);
    setShowModal(true);
  };

  const grouped = {
    todo: tasks.filter(t => t.status === 'todo'),
    'in-progress': tasks.filter(t => t.status === 'in-progress'),
    completed: tasks.filter(t => t.status === 'completed'),
  };

  return (
    <div className="space-y-5 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black tracking-tight">Tasks</h2>
          <p className="text-slate-500 text-sm">{stats.total} tasks · {stats.completed} completed</p>
        </div>
        <button onClick={() => { setForm(emptyForm); setEditingId(null); setShowModal(true); }} className="btn-brand">
          <Plus className="w-4 h-4" /> New Task
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'To Do', count: stats.todo, icon: Clock, color: 'text-slate-400', bg: 'bg-slate-500/10', status: 'todo' },
          { label: 'In Progress', count: stats.inProgress, icon: Zap, color: 'text-blue-400', bg: 'bg-blue-500/10', status: 'in-progress' },
          { label: 'Completed', count: stats.completed, icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10', status: 'completed' },
        ].map(({ label, count, icon: Icon, color, bg, status }) => (
          <button
            key={label}
            onClick={() => setFilterStatus(filterStatus === status ? '' : status)}
            className={cn('glass-card p-4 text-left transition-all', filterStatus === status && 'ring-1 ring-emerald-500/40')}
          >
            <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center mb-2`}>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <p className="text-2xl font-black text-slate-100">{count}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </button>
        ))}
      </div>

      {/* Kanban-style columns */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-64 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(['todo', 'in-progress', 'completed'] as Task['status'][]).map(status => (
            <div key={status} className="glass-card p-4">
              <div className="flex items-center justify-between mb-4">
                <span className={`badge ${STATUS_CONFIG[status].bg} ${STATUS_CONFIG[status].color} text-xs`}>
                  {STATUS_CONFIG[status].label}
                </span>
                <span className="text-xs text-slate-600">{grouped[status].length}</span>
              </div>
              <div className="space-y-2">
                {grouped[status].length === 0 && (
                  <p className="text-xs text-slate-600 text-center py-4">No tasks here</p>
                )}
                {grouped[status].map(task => (
                  <div
                    key={task._id}
                    className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] hover:border-white/10 group transition-all"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className={cn('text-sm font-medium leading-snug', task.status === 'completed' && 'line-through text-slate-500')}>
                        {task.title}
                      </p>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <button onClick={() => handleEdit(task)} className="p-1 rounded hover:bg-white/10 text-slate-500 hover:text-slate-300">
                          <Edit className="w-3 h-3" />
                        </button>
                        <button onClick={() => handleDelete(task._id)} className="p-1 rounded hover:bg-red-500/10 text-slate-500 hover:text-red-400">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={cn('badge text-[10px]', PRIORITY_CONFIG[task.priority].bg, PRIORITY_CONFIG[task.priority].color)}>
                        {PRIORITY_CONFIG[task.priority].label}
                      </span>
                      {task.dueDate && (
                        <span className="text-[10px] text-slate-500">{formatDate(task.dueDate)}</span>
                      )}
                    </div>
                    <button
                      onClick={() => toggleStatus(task)}
                      className="mt-2 w-full text-[10px] font-semibold text-slate-500 hover:text-slate-300 transition-colors text-left"
                    >
                      → Mark as {STATUS_CONFIG[status === 'completed' ? 'todo' : status === 'in-progress' ? 'completed' : 'in-progress'].label}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-black">{editingId ? 'Edit Task' : 'New Task'}</h3>
              <button onClick={() => setShowModal(false)} className="btn-ghost p-2"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Title</label>
                <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                  className="input-field" placeholder="What needs to be done?" required />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  className="input-field resize-none" rows={2} placeholder="Details…" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Status</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as Task['status'] })}
                    className="input-field">
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="label">Priority</label>
                  <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value as Task['priority'] })}
                    className="input-field">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Category</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                    className="input-field">
                    {TASK_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Due Date</label>
                  <input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })}
                    className="input-field" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-ghost flex-1">Cancel</button>
                <button type="submit" className="btn-brand flex-1">
                  {editingId ? 'Update Task' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
