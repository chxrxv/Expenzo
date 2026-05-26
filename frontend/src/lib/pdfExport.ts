import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Expense, Income } from '@/types';
import { formatCurrency, formatDate } from './utils';

export function exportExpensesToPDF(expenses: Expense[], currency = 'USD', username = 'User') {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  // Header
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 40, 'F');

  doc.setTextColor(34, 197, 94);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('EXPENZO', 14, 20);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Expense Report', 14, 30);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth - 14, 25, { align: 'right' });
  doc.text(`User: ${username}`, pageWidth - 14, 33, { align: 'right' });

  // Summary
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const byCategory: Record<string, number> = {};
  expenses.forEach(e => { byCategory[e.category] = (byCategory[e.category] || 0) + e.amount; });

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Summary', 14, 55);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Total Expenses: ${formatCurrency(total, currency)}`, 14, 64);
  doc.text(`Number of Transactions: ${expenses.length}`, 14, 71);

  // Category breakdown
  autoTable(doc, {
    startY: 80,
    head: [['Category', 'Amount', 'Count', '% of Total']],
    body: Object.entries(byCategory)
      .sort(([, a], [, b]) => b - a)
      .map(([cat, amt]) => {
        const count = expenses.filter(e => e.category === cat).length;
        return [cat, formatCurrency(amt, currency), count, `${((amt / total) * 100).toFixed(1)}%`];
      }),
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [34, 197, 94] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14 },
  });

  const afterSummary = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 15;

  // Transactions table
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('All Transactions', 14, afterSummary);

  autoTable(doc, {
    startY: afterSummary + 8,
    head: [['Date', 'Title', 'Category', 'Payment Method', 'Amount']],
    body: expenses.map(e => [
      formatDate(e.date),
      e.title,
      e.category,
      e.paymentMethod || '-',
      formatCurrency(e.amount, currency),
    ]),
    theme: 'striped',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
    columnStyles: { 4: { halign: 'right' } },
    margin: { left: 14, right: 14 },
  });

  // Footer
  const pageCount = (doc as jsPDF & { internal: { getNumberOfPages: () => number } }).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(156, 163, 175);
    doc.text(`Page ${i} of ${pageCount} — Expenzo Financial Report`, pageWidth / 2, 290, { align: 'center' });
  }

  doc.save(`expenzo-expenses-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportFullReportPDF(
  expenses: Expense[],
  incomes: Income[],
  currency = 'USD',
  username = 'User'
) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 45, 'F');

  doc.setTextColor(34, 197, 94);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('EXPENZO', 14, 22);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('Full Financial Report', 14, 33);
  doc.text(`${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`, pageWidth - 14, 22, { align: 'right' });
  doc.text(username, pageWidth - 14, 33, { align: 'right' });

  const totalIncome = incomes.reduce((s, i) => s + i.amount, 0);
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const netSavings = totalIncome - totalExpenses;

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('Financial Overview', 14, 60);

  autoTable(doc, {
    startY: 65,
    body: [
      ['Total Income', formatCurrency(totalIncome, currency)],
      ['Total Expenses', formatCurrency(totalExpenses, currency)],
      ['Net Savings', formatCurrency(netSavings, currency)],
      ['Savings Rate', `${totalIncome > 0 ? ((netSavings / totalIncome) * 100).toFixed(1) : 0}%`],
    ],
    theme: 'plain',
    columnStyles: { 1: { halign: 'right', fontStyle: 'bold' } },
    margin: { left: 14, right: 14 },
  });

  doc.save(`expenzo-full-report-${new Date().toISOString().slice(0, 10)}.pdf`);
}
