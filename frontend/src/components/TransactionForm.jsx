import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTheme } from '../context/ThemeContext.jsx';
import { formatToInputDate } from '../utils/formatDate.js';

const incomeCategories = ['Salary', 'Freelance', 'Others'];
const expenseCategories = ['Food', 'Travel', 'Shopping', 'Bills', 'Entertainment', 'Others'];

const transactionSchema = z.object({
  type: z.enum(['income', 'expense'], { required_error: 'Type is required' }),
  amount: z
    .number({ required_error: 'Amount is required', invalid_type_error: 'Amount must be a number' })
    .positive('Amount must be positive'),
  category: z.string().min(1, 'Category is required'),
  date: z.string().min(1, 'Date is required'),
  note: z.string().optional(),
});

const TransactionForm = ({ transaction, onSubmit, onClose }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: transaction?.type || 'expense',
      amount: transaction?.amount || '',
      category: transaction?.category || '',
      date: transaction?.date ? formatToInputDate(transaction.date) : new Date().toISOString().split('T')[0],
      note: transaction?.note || '',
    },
  });

  const selectedType = watch('type');

  useEffect(() => {
    const categories = selectedType === 'income' ? incomeCategories : expenseCategories;
    const currentCategory = watch('category');
    if (currentCategory && !categories.includes(currentCategory)) {
      setValue('category', '');
    }
  }, [selectedType, setValue, watch]);

  const handleFormSubmit = async (data) => {
    await onSubmit(data);
  };

  const inputClass = isDark ? 'glass-input' : 'glass-input-light';
  const labelClass = `block text-sm font-medium mb-1.5 ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`;
  const errorClass = 'mt-1 text-xs text-accent-rose';

  const categories = selectedType === 'income' ? incomeCategories : expenseCategories;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      <div>
        <label className={labelClass}>Type</label>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setValue('type', 'income')}
            className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all duration-200 ${
              selectedType === 'income'
                ? 'bg-accent-emerald text-white shadow-lg shadow-accent-emerald/25'
                : isDark
                ? 'bg-white/5 text-dark-text-secondary hover:bg-white/10'
                : 'bg-black/5 text-light-text-secondary hover:bg-black/10'
            }`}
          >
            💰 Income
          </button>
          <button
            type="button"
            onClick={() => setValue('type', 'expense')}
            className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all duration-200 ${
              selectedType === 'expense'
                ? 'bg-accent-rose text-white shadow-lg shadow-accent-rose/25'
                : isDark
                ? 'bg-white/5 text-dark-text-secondary hover:bg-white/10'
                : 'bg-black/5 text-light-text-secondary hover:bg-black/10'
            }`}
          >
            💸 Expense
          </button>
        </div>
        <input type="hidden" {...register('type')} />
        {errors.type && <p className={errorClass}>{errors.type.message}</p>}
      </div>

      <div>
        <label className={labelClass}>Amount</label>
        <input
          type="number"
          step="0.01"
          placeholder="0.00"
          {...register('amount', { valueAsNumber: true })}
          className={`${inputClass} w-full focus:border-accent-violet focus:ring-1 focus:ring-accent-violet/50`}
        />
        {errors.amount && <p className={errorClass}>{errors.amount.message}</p>}
      </div>

      <div>
        <label className={labelClass}>Category</label>
        <select
          {...register('category')}
          className={`${inputClass} w-full focus:border-accent-violet focus:ring-1 focus:ring-accent-violet/50`}
        >
          <option value="">Select category</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        {errors.category && <p className={errorClass}>{errors.category.message}</p>}
      </div>

      <div>
        <label className={labelClass}>Date</label>
        <input
          type="date"
          {...register('date')}
          className={`${inputClass} w-full focus:border-accent-violet focus:ring-1 focus:ring-accent-violet/50`}
        />
        {errors.date && <p className={errorClass}>{errors.date.message}</p>}
      </div>

      <div>
        <label className={labelClass}>Note (optional)</label>
        <textarea
          {...register('note')}
          placeholder="Add a note..."
          rows={3}
          className={`${inputClass} w-full resize-none focus:border-accent-violet focus:ring-1 focus:ring-accent-violet/50`}
        />
        {errors.note && <p className={errorClass}>{errors.note.message}</p>}
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onClose}
          className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all duration-200 ${
            isDark
              ? 'bg-white/5 text-dark-text-secondary hover:bg-white/10'
              : 'bg-black/5 text-light-text-secondary hover:bg-black/10'
          }`}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 btn-primary rounded-xl py-2.5 text-sm transition-all duration-200 hover:btn-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 animate-spin-slow rounded-full border-2 border-white/30 border-t-white" />
              Saving...
            </span>
          ) : transaction ? (
            'Update Transaction'
          ) : (
            'Add Transaction'
          )}
        </button>
      </div>
    </form>
  );
};

export default TransactionForm;
