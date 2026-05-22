import { useState } from 'react';
import { useTheme } from '../context/ThemeContext.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';
import { formatDate } from '../utils/formatDate.js';
import Loader from './Loader.jsx';

const categoryIcons = {
  Salary: '💼',
  Freelance: '💻',
  Food: '🍔',
  Travel: '✈️',
  Shopping: '🛍️',
  Bills: '📄',
  Entertainment: '🎬',
  Others: '📌',
};

const TransactionList = ({ transactions, pagination, loading, onPageChange, onEdit, onDelete }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleDeleteClick = (id) => {
    setDeleteConfirm(id);
  };

  const confirmDelete = async (id) => {
    await onDelete(id);
    setDeleteConfirm(null);
  };

  if (loading) {
    return <Loader />;
  }

  if (!transactions || transactions.length === 0) {
    return (
      <div className={`${isDark ? 'glass-card' : 'glass-card-light'} p-12 text-center`}>
        <p className="text-4xl mb-3">📭</p>
        <p className={`text-lg font-medium ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
          No transactions found
        </p>
        <p className={`mt-1 text-sm ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
          Add your first transaction to get started
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="hidden lg:block">
        <div className={`${isDark ? 'glass-card' : 'glass-card-light'} overflow-hidden`}>
          <table className="w-full">
            <thead>
              <tr className={`border-b ${isDark ? 'border-dark-border' : 'border-light-border'}`}>
                <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>Date</th>
                <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>Category</th>
                <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>Note</th>
                <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>Type</th>
                <th className={`px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>Amount</th>
                <th className={`px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border">
              {transactions.map((tx) => (
                <tr
                  key={tx.id}
                  className={`transition-colors ${isDark ? 'hover:bg-white/5' : 'hover:bg-black/5'}`}
                >
                  <td className={`px-6 py-4 text-sm ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                    {formatDate(tx.date)}
                  </td>
                  <td className={`px-6 py-4 text-sm ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                    <span className="flex items-center gap-2">
                      <span>{categoryIcons[tx.category] || '📌'}</span>
                      {tx.category}
                    </span>
                  </td>
                  <td className={`px-6 py-4 text-sm max-w-[200px] truncate ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
                    {tx.note || '—'}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        tx.type === 'income'
                          ? 'bg-accent-emerald/15 text-accent-emerald'
                          : 'bg-accent-rose/15 text-accent-rose'
                      }`}
                    >
                      {tx.type === 'income' ? '↑ Income' : '↓ Expense'}
                    </span>
                  </td>
                  <td
                    className={`px-6 py-4 text-right text-sm font-semibold ${
                      tx.type === 'income' ? 'text-accent-emerald' : 'text-accent-rose'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {deleteConfirm === tx.id ? (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => confirmDelete(tx.id)}
                          className="rounded-lg bg-accent-rose/20 px-3 py-1.5 text-xs font-semibold text-accent-rose transition-colors hover:bg-accent-rose/30"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(null)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                            isDark ? 'bg-white/10 text-dark-text-secondary hover:bg-white/15' : 'bg-black/10 text-light-text-secondary hover:bg-black/15'
                          }`}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onEdit(tx)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                            isDark
                              ? 'bg-accent-violet/15 text-accent-violet hover:bg-accent-violet/25'
                              : 'bg-accent-violet/10 text-accent-violet hover:bg-accent-violet/20'
                          }`}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteClick(tx.id)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                            isDark
                              ? 'bg-accent-rose/15 text-accent-rose hover:bg-accent-rose/25'
                              : 'bg-accent-rose/10 text-accent-rose hover:bg-accent-rose/20'
                          }`}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="lg:hidden space-y-3">
        {transactions.map((tx) => (
          <div
            key={tx.id}
            className={`${isDark ? 'glass-card' : 'glass-card-light'} p-4`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  tx.type === 'income' ? 'bg-accent-emerald/15' : 'bg-accent-rose/15'
                }`}>
                  <span className="text-lg">{categoryIcons[tx.category] || '📌'}</span>
                </div>
                <div>
                  <p className={`text-sm font-semibold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                    {tx.category}
                  </p>
                  <p className={`text-xs ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
                    {formatDate(tx.date)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-sm font-bold ${
                  tx.type === 'income' ? 'text-accent-emerald' : 'text-accent-rose'
                }`}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                </p>
                <span className={`inline-flex text-xs font-medium ${
                  tx.type === 'income' ? 'text-accent-emerald' : 'text-accent-rose'
                }`}>
                  {tx.type}
                </span>
              </div>
            </div>
            {tx.note && (
              <p className={`mt-2 text-xs ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
                {tx.note}
              </p>
            )}
            <div className="mt-3 flex gap-2">
              {deleteConfirm === tx.id ? (
                <>
                  <button
                    onClick={() => confirmDelete(tx.id)}
                    className="flex-1 rounded-lg bg-accent-rose/20 py-1.5 text-xs font-semibold text-accent-rose"
                  >
                    Confirm Delete
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(null)}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-semibold ${
                      isDark ? 'bg-white/10 text-dark-text-secondary' : 'bg-black/10 text-light-text-secondary'
                    }`}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => onEdit(tx)}
                    className="flex-1 rounded-lg bg-accent-violet/15 py-1.5 text-xs font-semibold text-accent-violet"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteClick(tx.id)}
                    className="flex-1 rounded-lg bg-accent-rose/15 py-1.5 text-xs font-semibold text-accent-rose"
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-4">
          <p className={`text-sm ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
            Showing {(pagination.page - 1) * pagination.limit + 1}–
            {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                isDark
                  ? 'bg-white/10 text-dark-text hover:bg-white/15'
                  : 'bg-black/10 text-light-text hover:bg-black/15'
              }`}
            >
              ← Prev
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => {
                let pageNum;
                if (pagination.totalPages <= 5) {
                  pageNum = i + 1;
                } else if (pagination.page <= 3) {
                  pageNum = i + 1;
                } else if (pagination.page >= pagination.totalPages - 2) {
                  pageNum = pagination.totalPages - 4 + i;
                } else {
                  pageNum = pagination.page - 2 + i;
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => onPageChange(pageNum)}
                    className={`h-8 w-8 rounded-lg text-sm font-medium transition-colors ${
                      pagination.page === pageNum
                        ? 'bg-accent-violet text-white'
                        : isDark
                        ? 'text-dark-text-secondary hover:bg-white/10'
                        : 'text-light-text-secondary hover:bg-black/10'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                isDark
                  ? 'bg-white/10 text-dark-text hover:bg-white/15'
                  : 'bg-black/10 text-light-text hover:bg-black/15'
              }`}
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionList;
