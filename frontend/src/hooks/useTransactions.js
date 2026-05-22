import { useState, useCallback } from 'react';
import api from '../services/api.js';
import toast from 'react-hot-toast';

export const useTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    type: '',
    category: '',
    startDate: '',
    endDate: '',
    search: '',
    page: 1,
    limit: 10,
  });

  const fetchTransactions = useCallback(async (overrideFilters) => {
    setLoading(true);
    try {
      const params = overrideFilters || filters;
      const queryParams = new URLSearchParams();
      if (params.type) queryParams.append('type', params.type);
      if (params.category) queryParams.append('category', params.category);
      if (params.startDate) queryParams.append('startDate', params.startDate);
      if (params.endDate) queryParams.append('endDate', params.endDate);
      if (params.search) queryParams.append('search', params.search);
      queryParams.append('page', String(params.page || 1));
      queryParams.append('limit', String(params.limit || 10));

      const { data } = await api.get(`/api/transactions?${queryParams.toString()}`);
      if (data.success) {
        setTransactions(data.transactions);
        setPagination(data.pagination);
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch transactions';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const addTransaction = async (transactionData) => {
    try {
      const { data } = await api.post('/api/transactions', transactionData);
      if (data.success) {
        toast.success('Transaction added successfully!');
        if (data.budgetWarning) {
          toast(data.budgetWarning, {
            icon: '⚠️',
            duration: 5000,
            style: {
              background: '#78350f',
              color: '#fef3c7',
              border: '1px solid #f59e0b',
            },
          });
        }
        await fetchTransactions();
        return data;
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add transaction';
      toast.error(message);
      throw error;
    }
  };

  const updateTransaction = async (id, transactionData) => {
    try {
      const { data } = await api.put(`/api/transactions/${id}`, transactionData);
      if (data.success) {
        toast.success('Transaction updated successfully!');
        await fetchTransactions();
        return data;
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update transaction';
      toast.error(message);
      throw error;
    }
  };

  const deleteTransaction = async (id) => {
    try {
      const { data } = await api.delete(`/api/transactions/${id}`);
      if (data.success) {
        toast.success('Transaction deleted successfully!');
        await fetchTransactions();
        return data;
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete transaction';
      toast.error(message);
      throw error;
    }
  };

  const exportTransactions = async () => {
    try {
      const queryParams = new URLSearchParams();
      if (filters.type) queryParams.append('type', filters.type);
      if (filters.category) queryParams.append('category', filters.category);
      if (filters.startDate) queryParams.append('startDate', filters.startDate);
      if (filters.endDate) queryParams.append('endDate', filters.endDate);

      const response = await api.get(`/api/transactions/export?${queryParams.toString()}`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'transactions.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Transactions exported successfully!');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to export transactions';
      toast.error(message);
    }
  };

  return {
    transactions,
    pagination,
    loading,
    filters,
    setFilters,
    fetchTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    exportTransactions,
  };
};
