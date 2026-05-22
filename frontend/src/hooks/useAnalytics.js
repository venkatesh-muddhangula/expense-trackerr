import { useState, useCallback } from 'react';
import { format } from 'date-fns';
import api from '../services/api.js';
import toast from 'react-hot-toast';

export const useAnalytics = () => {
  const [data, setData] = useState({
    categoryBreakdown: [],
    monthlyTrend: [],
    dailyTrend: [],
    summary: { totalIncome: 0, totalExpense: 0, balance: 0 },
  });
  const [loading, setLoading] = useState(false);
  const [month, setMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [category, setCategory] = useState('');

  const fetchAnalytics = useCallback(async (overrideMonth, overrideCategory) => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      const m = overrideMonth || month;
      const c = overrideCategory !== undefined ? overrideCategory : category;
      if (m) queryParams.append('month', m);
      if (c) queryParams.append('category', c);

      const response = await api.get(`/api/analytics?${queryParams.toString()}`);
      if (response.data.success) {
        setData({
          categoryBreakdown: response.data.categoryBreakdown || [],
          monthlyTrend: response.data.monthlyTrend || [],
          dailyTrend: response.data.dailyTrend || [],
          summary: response.data.summary || { totalIncome: 0, totalExpense: 0, balance: 0 },
        });
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch analytics';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [month, category]);

  return {
    data,
    loading,
    month,
    setMonth,
    category,
    setCategory,
    fetchAnalytics,
  };
};
