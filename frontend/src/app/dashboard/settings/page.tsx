'use client';
import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { profileAPI } from '@/lib/api';
import { getErrorMessage, getInitials } from '@/lib/utils';
import toast from 'react-hot-toast';
import { User, Lock, Bell, Palette, DollarSign, Save } from 'lucide-react';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'AUD', 'CAD'];

export default function SettingsPage() {
  const { user, setUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    currency: user?.currency || 'USD',
    monthlyBudget: user?.monthlyBudget?.toString() || '3000',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '', newPassword: '', confirmPassword: '',
  });

  const [notifications, setNotifications] = useState(user?.notifications || {
    email: true, budgetAlert: true, weeklyReport: false,
  });

  const handleProfileSave = async () => {
    setSaving(true);
    try {
      const res = await profileAPI.update({
        ...profileForm,
        monthlyBudget: parseFloat(profileForm.monthlyBudget),
      });
      setUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setSaving(true);
    try {
      await profileAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password changed!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleNotificationSave = async () => {
    setSaving(true);
    try {
      const res = await profileAPI.update({ notifications });
      setUser(res.data.user);
      toast.success('Notification preferences saved!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'preferences', label: 'Preferences', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h2 className="text-xl font-black tracking-tight">Settings</h2>
        <p className="text-slate-500 text-sm">Manage your account and preferences</p>
      </div>

      {/* Profile Summary Card */}
      <div className="glass-card p-5 flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-2xl font-black text-slate-950 flex-shrink-0">
          {user ? getInitials(user.name) : 'U'}
        </div>
        <div>
          <p className="text-lg font-black text-slate-100">{user?.name}</p>
          <p className="text-sm text-slate-400">{user?.email}</p>
          <p className="text-xs text-slate-600 mt-0.5">
            Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 glass-card p-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === id
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="glass-card p-6">
        {activeTab === 'profile' && (
          <div className="space-y-5">
            <h3 className="font-bold text-slate-200">Profile Information</h3>
            <div>
              <label className="label">Full Name</label>
              <input type="text" value={profileForm.name}
                onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                className="input-field" />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" value={user?.email || ''} disabled
                className="input-field opacity-50 cursor-not-allowed" />
              <p className="text-xs text-slate-600 mt-1">Email cannot be changed</p>
            </div>
            <button onClick={handleProfileSave} disabled={saving} className="btn-brand">
              <Save className="w-4 h-4" />
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-5">
            <h3 className="font-bold text-slate-200">Change Password</h3>
            <div>
              <label className="label">Current Password</label>
              <input type="password" value={passwordForm.currentPassword}
                onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                className="input-field" placeholder="••••••••" />
            </div>
            <div>
              <label className="label">New Password</label>
              <input type="password" value={passwordForm.newPassword}
                onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                className="input-field" placeholder="Min. 6 characters" />
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input type="password" value={passwordForm.confirmPassword}
                onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                className="input-field" placeholder="••••••••" />
            </div>
            <button onClick={handlePasswordChange} disabled={saving} className="btn-brand">
              <Lock className="w-4 h-4" />
              {saving ? 'Updating…' : 'Update Password'}
            </button>
          </div>
        )}

        {activeTab === 'preferences' && (
          <div className="space-y-5">
            <h3 className="font-bold text-slate-200">App Preferences</h3>
            <div>
              <label className="label">Currency</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <select value={profileForm.currency}
                  onChange={e => setProfileForm({ ...profileForm, currency: e.target.value })}
                  className="input-field pl-10">
                  {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Monthly Budget</label>
              <input type="number" value={profileForm.monthlyBudget} min="0"
                onChange={e => setProfileForm({ ...profileForm, monthlyBudget: e.target.value })}
                className="input-field" placeholder="3000" />
              <p className="text-xs text-slate-600 mt-1">Used for budget progress tracking on dashboard</p>
            </div>
            <button onClick={handleProfileSave} disabled={saving} className="btn-brand">
              <Save className="w-4 h-4" />
              {saving ? 'Saving…' : 'Save Preferences'}
            </button>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-5">
            <h3 className="font-bold text-slate-200">Notification Settings</h3>
            <div className="space-y-3">
              {[
                { key: 'email', label: 'Email Notifications', desc: 'Receive weekly summaries via email' },
                { key: 'budgetAlert', label: 'Budget Alerts', desc: 'Alert when you reach 80% of monthly budget' },
                { key: 'weeklyReport', label: 'Weekly Reports', desc: 'Get a detailed weekly spending report' },
              ].map(({ key, label, desc }) => (
                <div key={key} className="flex items-start justify-between gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                  <div>
                    <p className="text-sm font-semibold text-slate-200">{label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
                  </div>
                  <button
                    onClick={() => setNotifications({ ...notifications, [key]: !notifications[key as keyof typeof notifications] })}
                    className={`relative w-11 h-6 rounded-full transition-all flex-shrink-0 mt-0.5 ${
                      notifications[key as keyof typeof notifications] ? 'bg-emerald-500' : 'bg-white/10'
                    }`}
                  >
                    <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow ${
                      notifications[key as keyof typeof notifications] ? 'left-6' : 'left-1'
                    }`} />
                  </button>
                </div>
              ))}
            </div>
            <button onClick={handleNotificationSave} disabled={saving} className="btn-brand">
              <Save className="w-4 h-4" />
              {saving ? 'Saving…' : 'Save Notifications'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
