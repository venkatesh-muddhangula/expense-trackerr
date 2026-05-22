import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import api from '../services/api.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';
import { formatDate } from '../utils/formatDate.js';
import StatCard from '../components/StatCard.jsx';
import Loader from '../components/Loader.jsx';
import toast from 'react-hot-toast';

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

const Dashboard = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, balance: 0 });
  const [recentTransactions, setRecentTransactions] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const currentMonth = format(new Date(), 'yyyy-MM');
        const [analyticsRes, transactionsRes] = await Promise.all([
          api.get(`/api/analytics?month=${currentMonth}`),
          api.get('/api/transactions?page=1&limit=5'),
        ]);

        if (analyticsRes.data.success) {
          setSummary(analyticsRes.data.summary || { totalIncome: 0, totalExpense: 0, balance: 0 });
        }

        if (transactionsRes.data.success) {
          setRecentTransactions(transactionsRes.data.transactions || []);
        }
      } catch (error) {
        const message = error.response?.data?.message || 'Failed to load dashboard';
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Balance"
          value={formatCurrency(summary.balance)}
          icon="💰"
          color={summary.balance >= 0 ? 'violet' : 'rose'}
        />
        <StatCard
          title="Total Income"
          value={formatCurrency(summary.totalIncome)}
          icon="📈"
          color="emerald"
        />
        <StatCard
          title="Total Expense"
          value={formatCurrency(summary.totalExpense)}
          icon="📉"
          color="rose"
        />
      </div>

      <div className={`${isDark ? 'glass-card' : 'glass-card-light'} p-6`}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className={`text-lg font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            Recent Transactions
          </h3>
          <a
            href="/transactions"
            className="text-sm font-medium text-accent-violet hover:text-accent-violet/80 transition-colors"
          >
            View all →
          </a>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-3xl mb-2">📭</p>
            <p className={`text-sm ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
              No transactions yet. Add your first one!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentTransactions.map((tx) => (
              <div
                key={tx.id}
                className={`flex items-center justify-between rounded-xl p-3 transition-colors ${
                  isDark ? 'hover:bg-white/5' : 'hover:bg-black/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      tx.type === 'income' ? 'bg-accent-emerald/15' : 'bg-accent-rose/15'
                    }`}
                  >
                    <span className="text-lg">{categoryIcons[tx.category] || '📌'}</span>
                  </div>
                  <div>
                    <p className={`text-sm font-semibold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                      {tx.category}
                    </p>
                    <p className={`text-xs ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
                      {formatDate(tx.date)} {tx.note ? `· ${tx.note}` : ''}
                    </p>
                  </div>
                </div>
                <p
                  className={`text-sm font-bold ${
                    tx.type === 'income' ? 'text-accent-emerald' : 'text-accent-rose'
                  }`}
                >
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={`${isDark ? 'glass-card' : 'glass-card-light'} p-6`}>
        <h3 className={`text-lg font-bold mb-4 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
          Monthly Summary
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className={`rounded-xl p-4 ${isDark ? 'bg-white/5' : 'bg-black/5'}`}>
            <p className={`text-xs font-medium uppercase tracking-wider ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
              Income
            </p>
            <p className="mt-1 text-xl font-bold text-accent-emerald">
              {formatCurrency(summary.totalIncome)}
            </p>
          </div>
          <div className={`rounded-xl p-4 ${isDark ? 'bg-white/5' : 'bg-black/5'}`}>
            <p className={`text-xs font-medium uppercase tracking-wider ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
              Expenses
            </p>
            <p className="mt-1 text-xl font-bold text-accent-rose">
              {formatCurrency(summary.totalExpense)}
            </p>
          </div>
          <div className={`rounded-xl p-4 ${isDark ? 'bg-white/5' : 'bg-black/5'}`}>
            <p className={`text-xs font-medium uppercase tracking-wider ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
              Savings Rate
            </p>
            <p className={`mt-1 text-xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
              {summary.totalIncome > 0
                ? `${Math.round(((summary.totalIncome - summary.totalExpense) / summary.totalIncome) * 100)}%`
                : '0%'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
