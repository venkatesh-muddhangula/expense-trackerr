import { useTheme } from '../context/ThemeContext.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';

const BudgetWarning = ({ budgets }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const warningBudgets = budgets?.filter((b) => b.percentage >= 80) || [];

  if (warningBudgets.length === 0) return null;

  return (
    <div className="space-y-3 animate-slide-up">
      <h3 className={`text-sm font-semibold uppercase tracking-wider ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
        ⚠️ Budget Alerts
      </h3>
      {warningBudgets.map((budget) => {
        const isOver = budget.percentage >= 100;
        const barColor = isOver ? 'bg-accent-rose' : 'bg-accent-amber';
        const textColor = isOver ? 'text-accent-rose' : 'text-accent-amber';
        const bgColor = isOver ? 'bg-accent-rose/10 border-accent-rose/20' : 'bg-accent-amber/10 border-accent-amber/20';

        return (
          <div
            key={budget.id}
            className={`${isDark ? 'glass-card' : 'glass-card-light'} ${bgColor} border p-4`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">{isOver ? '🚨' : '⚠️'}</span>
                <span className={`text-sm font-semibold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                  {budget.category}
                </span>
              </div>
              <span className={`text-sm font-bold ${textColor}`}>
                {Math.round(budget.percentage)}%
              </span>
            </div>
            <div className={`h-2 rounded-full ${isDark ? 'bg-white/10' : 'bg-black/10'} overflow-hidden`}>
              <div
                className={`h-full rounded-full ${barColor} transition-all duration-1000 ease-out`}
                style={{ width: `${Math.min(budget.percentage, 100)}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between">
              <span className={`text-xs ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
                Spent: {formatCurrency(budget.spent)}
              </span>
              <span className={`text-xs ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
                Limit: {formatCurrency(budget.limit_amount)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default BudgetWarning;
