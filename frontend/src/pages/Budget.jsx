import { useEffect, useState, useCallback } from 'react';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../services/api.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';
import BudgetWarning from '../components/BudgetWarning.jsx';
import Loader from '../components/Loader.jsx';
import toast from 'react-hot-toast';

const expenseCategories = ['Food', 'Travel', 'Shopping', 'Bills', 'Entertainment', 'Others'];

const budgetSchema = z.object({
  category: z.string().min(1, 'Category is required'),
  limit_amount: z
    .number({ required_error: 'Limit is required', invalid_type_error: 'Limit must be a number' })
    .positive('Limit must be positive'),
  month: z.string().min(1, 'Month is required'),
});

const Budget = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [deletingId, setDeletingId] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      category: '',
      limit_amount: '',
      month: format(new Date(), 'yyyy-MM'),
    },
  });

  const fetchBudgets = useCallback(async (month) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/api/budgets?month=${month}`);
      if (data.success) {
        setBudgets(data.budgets || []);
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch budgets';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBudgets(selectedMonth);
  }, [selectedMonth, fetchBudgets]);

  const handleMonthChange = (e) => {
    setSelectedMonth(e.target.value);
  };

  const onSubmitBudget = async (formData) => {
    try {
      const { data } = await api.post('/api/budgets', formData);
      if (data.success) {
        toast.success('Budget created successfully!');
        reset({ category: '', limit_amount: '', month: selectedMonth });
        await fetchBudgets(selectedMonth);
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create budget';
      toast.error(message);
    }
  };

  const handleDelete = async (id) => {
    try {
      setDeletingId(id);
      const { data } = await api.delete(`/api/budgets/${id}`);
      if (data.success) {
        toast.success('Budget deleted successfully!');
        await fetchBudgets(selectedMonth);
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete budget';
      toast.error(message);
    } finally {
      setDeletingId(null);
    }
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 100) return 'bg-accent-rose';
    if (percentage >= 80) return 'bg-accent-amber';
    return 'bg-accent-emerald';
  };

  const getProgressTextColor = (percentage) => {
    if (percentage >= 100) return 'text-accent-rose';
    if (percentage >= 80) return 'text-accent-amber';
    return 'text-accent-emerald';
  };

  const inputClass = isDark ? 'glass-input' : 'glass-input-light';
  const labelClass = `block text-sm font-medium mb-1.5 ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className={`text-xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            Budget Manager
          </h2>
          <p className={`text-sm ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
            Set spending limits for each category
          </p>
        </div>
        <input
          type="month"
          value={selectedMonth}
          onChange={handleMonthChange}
          className={`${inputClass} text-sm`}
        />
      </div>

      <BudgetWarning budgets={budgets} />

      <div className={`${isDark ? 'glass-card' : 'glass-card-light'} p-6`}>
        <h3 className={`text-base font-bold mb-4 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
          Add New Budget
        </h3>
        <form onSubmit={handleSubmit(onSubmitBudget)} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <div>
            <label className={labelClass}>Category</label>
            <select {...register('category')} className={`${inputClass} w-full text-sm`}>
              <option value="">Select category</option>
              {expenseCategories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            {errors.category && <p className="mt-1 text-xs text-accent-rose">{errors.category.message}</p>}
          </div>

          <div>
            <label className={labelClass}>Limit Amount</label>
            <input
              type="number"
              step="0.01"
              placeholder="500.00"
              {...register('limit_amount', { valueAsNumber: true })}
              className={`${inputClass} w-full text-sm`}
            />
            {errors.limit_amount && <p className="mt-1 text-xs text-accent-rose">{errors.limit_amount.message}</p>}
          </div>

          <div>
            <label className={labelClass}>Month</label>
            <input
              type="month"
              {...register('month')}
              className={`${inputClass} w-full text-sm`}
            />
            {errors.month && <p className="mt-1 text-xs text-accent-rose">{errors.month.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary py-2.5 text-sm transition-all duration-200 hover:btn-primary-hover disabled:cursor-not-allowed disabled:opacity-50 h-[42px]"
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="h-4 w-4 animate-spin-slow rounded-full border-2 border-white/30 border-t-white" />
                Adding...
              </span>
            ) : (
              '+ Add Budget'
            )}
          </button>
        </form>
      </div>

      {loading ? (
        <Loader />
      ) : budgets.length === 0 ? (
        <div className={`${isDark ? 'glass-card' : 'glass-card-light'} p-12 text-center`}>
          <p className="text-4xl mb-3">🎯</p>
          <p className={`text-lg font-medium ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            No budgets set
          </p>
          <p className={`mt-1 text-sm ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
            Add a budget above to start tracking your spending limits
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {budgets.map((budget) => (
            <div
              key={budget.id}
              className={`${isDark ? 'glass-card' : 'glass-card-light'} p-5 transition-all duration-300 hover:scale-[1.01]`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className={`text-sm font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                    {budget.category}
                  </h4>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
                    {budget.month}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(budget.id)}
                  disabled={deletingId === budget.id}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    isDark
                      ? 'bg-accent-rose/10 text-accent-rose hover:bg-accent-rose/20'
                      : 'bg-accent-rose/10 text-accent-rose hover:bg-accent-rose/20'
                  } disabled:opacity-50`}
                >
                  {deletingId === budget.id ? '...' : '🗑️'}
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className={isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}>
                    {formatCurrency(budget.spent)} / {formatCurrency(budget.limit_amount)}
                  </span>
                  <span className={`font-bold ${getProgressTextColor(budget.percentage)}`}>
                    {Math.round(budget.percentage)}%
                  </span>
                </div>
                <div className={`h-2.5 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-black/10'}`}>
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ease-out ${getProgressColor(budget.percentage)}`}
                    style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs">
                  <span className={isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}>
                    Remaining: {formatCurrency(Math.max(budget.remaining, 0))}
                  </span>
                  {budget.percentage >= 100 && (
                    <span className="text-accent-rose font-semibold">Over budget!</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Budget;
