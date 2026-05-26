import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  if (isToday(d)) return 'Today';
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'MMM d, yyyy');
}

export function formatRelativeTime(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatMonth(date: string | Date): string {
  return format(new Date(date), 'MMMM yyyy');
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function getChangeColor(change: number): string {
  if (change > 0) return 'text-red-400';
  if (change < 0) return 'text-emerald-400';
  return 'text-slate-400';
}

export function getChangeIcon(change: number, isPositiveGood = true): string {
  if (change > 0) return isPositiveGood ? '↑' : '↑';
  if (change < 0) return '↓';
  return '→';
}

export const CATEGORY_COLORS: Record<string, string> = {
  'Food & Dining': '#f59e0b',
  'Transportation': '#3b82f6',
  'Shopping': '#ec4899',
  'Entertainment': '#8b5cf6',
  'Health & Fitness': '#10b981',
  'Bills & Utilities': '#ef4444',
  'Education': '#6366f1',
  'Travel': '#14b8a6',
  'Housing': '#f97316',
  'Personal Care': '#a855f7',
  'Investments': '#22c55e',
  'Other': '#6b7280',
  // Income
  'Salary': '#22c55e',
  'Freelance': '#3b82f6',
  'Business': '#f59e0b',
  'Investment': '#8b5cf6',
  'Rental': '#10b981',
  'Gift': '#ec4899',
  'Bonus': '#6366f1',
};

export const PRIORITY_CONFIG = {
  low: { label: 'Low', color: 'text-slate-400', bg: 'bg-slate-500/20', border: 'border-slate-500/30' },
  medium: { label: 'Medium', color: 'text-amber-400', bg: 'bg-amber-500/20', border: 'border-amber-500/30' },
  high: { label: 'High', color: 'text-orange-400', bg: 'bg-orange-500/20', border: 'border-orange-500/30' },
  urgent: { label: 'Urgent', color: 'text-red-400', bg: 'bg-red-500/20', border: 'border-red-500/30' },
};

export const STATUS_CONFIG = {
  'todo': { label: 'To Do', color: 'text-slate-400', bg: 'bg-slate-500/20' },
  'in-progress': { label: 'In Progress', color: 'text-blue-400', bg: 'bg-blue-500/20' },
  'completed': { label: 'Completed', color: 'text-emerald-400', bg: 'bg-emerald-500/20' },
};

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + '…';
}

export function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'response' in error) {
    const axiosError = error as { response?: { data?: { error?: string; errors?: Array<{ msg: string }> } } };
    if (axiosError.response?.data?.errors?.[0]?.msg) {
      return axiosError.response.data.errors[0].msg;
    }
    if (axiosError.response?.data?.error) {
      return axiosError.response.data.error;
    }
  }
  if (error instanceof Error) return error.message;
  return 'Something went wrong';
}
