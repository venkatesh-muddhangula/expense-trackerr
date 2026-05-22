import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { useTheme } from '../context/ThemeContext.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';

const CATEGORY_COLORS = {
  Salary: '#10b981',
  Freelance: '#06b6d4',
  Food: '#f43f5e',
  Travel: '#8b5cf6',
  Shopping: '#f59e0b',
  Bills: '#3b82f6',
  Entertainment: '#ec4899',
  Others: '#6b7280',
};

const PIE_COLORS = ['#10b981', '#f43f5e', '#8b5cf6', '#f59e0b', '#3b82f6', '#ec4899', '#06b6d4', '#6b7280'];

const CustomTooltipStyle = (isDark) => ({
  backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)',
  border: `1px solid ${isDark ? 'rgba(148, 163, 184, 0.2)' : 'rgba(148, 163, 184, 0.3)'}`,
  borderRadius: '12px',
  padding: '12px 16px',
  color: isDark ? '#f1f5f9' : '#0f172a',
  backdropFilter: 'blur(8px)',
  boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
});

const PieTooltipContent = ({ active, payload }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  if (active && payload && payload.length) {
    return (
      <div style={CustomTooltipStyle(isDark)}>
        <p className="text-sm font-semibold">{payload[0].name}</p>
        <p className="text-sm mt-1">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

const BarTooltipContent = ({ active, payload, label }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  if (active && payload && payload.length) {
    return (
      <div style={CustomTooltipStyle(isDark)}>
        <p className="text-sm font-semibold mb-2">{label}</p>
        {payload.map((p) => (
          <p key={p.dataKey} className="text-sm" style={{ color: p.color }}>
            {p.dataKey === 'income' ? '↑ Income' : '↓ Expense'}: {formatCurrency(p.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const AreaTooltipContent = ({ active, payload, label }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  if (active && payload && payload.length) {
    return (
      <div style={CustomTooltipStyle(isDark)}>
        <p className="text-sm font-semibold mb-2">{label}</p>
        {payload.map((p) => (
          <p key={p.dataKey} className="text-sm" style={{ color: p.color }}>
            {p.dataKey === 'income' ? '↑ Income' : p.dataKey === 'expense' ? '↓ Expense' : '💰 Balance'}:{' '}
            {formatCurrency(p.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const CategoryPieChart = ({ data }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (!data || data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center">
        <p className={`text-sm ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
          No category data available
        </p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={4}
          dataKey="total"
          nameKey="category"
          strokeWidth={0}
        >
          {data.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={CATEGORY_COLORS[entry.category] || PIE_COLORS[index % PIE_COLORS.length]}
            />
          ))}
        </Pie>
        <Tooltip content={<PieTooltipContent />} />
        <Legend
          wrapperStyle={{
            color: isDark ? '#94a3b8' : '#475569',
            fontSize: '12px',
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};

export const MonthlyBarChart = ({ data }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (!data || data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center">
        <p className={`text-sm ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
          No monthly trend data available
        </p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} barGap={8}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(148, 163, 184, 0.2)'}
          vertical={false}
        />
        <XAxis
          dataKey="month"
          tick={{ fill: isDark ? '#94a3b8' : '#475569', fontSize: 12 }}
          axisLine={{ stroke: isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(148, 163, 184, 0.2)' }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: isDark ? '#94a3b8' : '#475569', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `$${v}`}
        />
        <Tooltip content={<BarTooltipContent />} />
        <Legend
          wrapperStyle={{
            color: isDark ? '#94a3b8' : '#475569',
            fontSize: '12px',
          }}
        />
        <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={40} />
        <Bar dataKey="expense" name="Expense" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={40} />
      </BarChart>
    </ResponsiveContainer>
  );
};

export const DailyLineChart = ({ data }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (!data || data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center">
        <p className={`text-sm ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
          No daily trend data available
        </p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(148, 163, 184, 0.2)'}
          vertical={false}
        />
        <XAxis
          dataKey="date"
          tick={{ fill: isDark ? '#94a3b8' : '#475569', fontSize: 11 }}
          axisLine={{ stroke: isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(148, 163, 184, 0.2)' }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: isDark ? '#94a3b8' : '#475569', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `$${v}`}
        />
        <Tooltip content={<AreaTooltipContent />} />
        <Legend
          wrapperStyle={{
            color: isDark ? '#94a3b8' : '#475569',
            fontSize: '12px',
          }}
        />
        <Area
          type="monotone"
          dataKey="income"
          name="Income"
          stroke="#10b981"
          fill="url(#incomeGradient)"
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="expense"
          name="Expense"
          stroke="#f43f5e"
          fill="url(#expenseGradient)"
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="balance"
          name="Balance"
          stroke="#8b5cf6"
          fill="url(#balanceGradient)"
          strokeWidth={2.5}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};
