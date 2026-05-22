import { useEffect } from 'react';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAnalytics } from '../hooks/useAnalytics.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import StatCard from '../components/StatCard.jsx';
import { CategoryPieChart, MonthlyBarChart, DailyLineChart } from '../components/Charts.jsx';
import Loader from '../components/Loader.jsx';

const allCategories = ['Salary', 'Freelance', 'Food', 'Travel', 'Shopping', 'Bills', 'Entertainment', 'Others'];

const Analytics = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const { data, loading, month, setMonth, category, setCategory, fetchAnalytics } = useAnalytics();

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleMonthChange = (e) => {
    const newMonth = e.target.value;
    setMonth(newMonth);
    fetchAnalytics(newMonth, category);
  };

  const handleCategoryChange = (e) => {
    const newCategory = e.target.value;
    setCategory(newCategory);
    fetchAnalytics(month, newCategory);
  };

  const inputClass = isDark ? 'glass-input' : 'glass-input-light';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className={`text-xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            Analytics
          </h2>
          <p className={`text-sm ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
            Insights into your spending habits
          </p>
        </div>
        <div className="flex gap-3">
          <input
            type="month"
            value={month}
            onChange={handleMonthChange}
            className={`${inputClass} text-sm`}
          />
          <select
            value={category}
            onChange={handleCategoryChange}
            className={`${inputClass} text-sm`}
          >
            <option value="">All Categories</option>
            {allCategories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              title="Total Income"
              value={formatCurrency(data.summary.totalIncome)}
              icon="📈"
              color="emerald"
            />
            <StatCard
              title="Total Expense"
              value={formatCurrency(data.summary.totalExpense)}
              icon="📉"
              color="rose"
            />
            <StatCard
              title="Net Balance"
              value={formatCurrency(data.summary.balance)}
              icon="💰"
              color={data.summary.balance >= 0 ? 'blue' : 'rose'}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={`${isDark ? 'glass-card' : 'glass-card-light'} p-6`}>
              <h3 className={`text-base font-bold mb-4 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                Spending by Category
              </h3>
              <CategoryPieChart data={data.categoryBreakdown} />
            </div>

            <div className={`${isDark ? 'glass-card' : 'glass-card-light'} p-6`}>
              <h3 className={`text-base font-bold mb-4 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                Monthly Trend
              </h3>
              <MonthlyBarChart data={data.monthlyTrend} />
            </div>
          </div>

          <div className={`${isDark ? 'glass-card' : 'glass-card-light'} p-6`}>
            <h3 className={`text-base font-bold mb-4 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
              Daily Trend
            </h3>
            <DailyLineChart data={data.dailyTrend} />
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
