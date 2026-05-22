import { useEffect, useState, useCallback } from 'react';
import { useTheme } from '../context/ThemeContext.jsx';
import { useTransactions } from '../hooks/useTransactions.js';
import Modal from '../components/Modal.jsx';
import TransactionForm from '../components/TransactionForm.jsx';
import TransactionList from '../components/TransactionList.jsx';

const allCategories = ['Salary', 'Freelance', 'Food', 'Travel', 'Shopping', 'Bills', 'Entertainment', 'Others'];

const Transactions = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const {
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
  } = useTransactions();

  const [showModal, setShowModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  useEffect(() => {
    fetchTransactions(filters);
  }, []);

  const handleFilterChange = useCallback(
    (key, value) => {
      const newFilters = { ...filters, [key]: value, page: 1 };
      setFilters(newFilters);
      fetchTransactions(newFilters);
    },
    [filters, setFilters, fetchTransactions]
  );

  const handlePageChange = useCallback(
    (page) => {
      const newFilters = { ...filters, page };
      setFilters(newFilters);
      fetchTransactions(newFilters);
    },
    [filters, setFilters, fetchTransactions]
  );

  const handleAddSubmit = async (data) => {
    await addTransaction(data);
    setShowModal(false);
  };

  const handleEditSubmit = async (data) => {
    await updateTransaction(editingTransaction.id, data);
    setEditingTransaction(null);
  };

  const handleEdit = (tx) => {
    setEditingTransaction(tx);
  };

  const handleDelete = async (id) => {
    await deleteTransaction(id);
  };

  const inputClass = isDark ? 'glass-input' : 'glass-input-light';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className={`text-xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            All Transactions
          </h2>
          <p className={`text-sm ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
            {pagination.total} total transactions
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportTransactions}
            className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
              isDark
                ? 'bg-white/5 text-dark-text-secondary hover:bg-white/10 hover:text-dark-text'
                : 'bg-black/5 text-light-text-secondary hover:bg-black/10 hover:text-light-text'
            }`}
          >
            📥 Export CSV
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary px-4 py-2.5 text-sm transition-all duration-200 hover:btn-primary-hover"
          >
            ✚ Add Transaction
          </button>
        </div>
      </div>

      <div className={`${isDark ? 'glass-card' : 'glass-card-light'} p-4`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            value={filters.type}
            onChange={(e) => handleFilterChange('type', e.target.value)}
            className={`${inputClass} w-full text-sm`}
          >
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            className={`${inputClass} w-full text-sm`}
          >
            <option value="">All Categories</option>
            {allCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => handleFilterChange('startDate', e.target.value)}
            placeholder="Start Date"
            className={`${inputClass} w-full text-sm`}
          />

          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => handleFilterChange('endDate', e.target.value)}
            placeholder="End Date"
            className={`${inputClass} w-full text-sm`}
          />

          <input
            type="text"
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            placeholder="🔍 Search notes..."
            className={`${inputClass} w-full text-sm`}
          />
        </div>
      </div>

      <TransactionList
        transactions={transactions}
        pagination={pagination}
        loading={loading}
        onPageChange={handlePageChange}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Add Transaction"
      >
        <TransactionForm
          transaction={null}
          onSubmit={handleAddSubmit}
          onClose={() => setShowModal(false)}
        />
      </Modal>

      <Modal
        isOpen={!!editingTransaction}
        onClose={() => setEditingTransaction(null)}
        title="Edit Transaction"
      >
        {editingTransaction && (
          <TransactionForm
            transaction={editingTransaction}
            onSubmit={handleEditSubmit}
            onClose={() => setEditingTransaction(null)}
          />
        )}
      </Modal>
    </div>
  );
};

export default Transactions;
