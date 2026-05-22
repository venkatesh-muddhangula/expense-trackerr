import { useTheme } from '../context/ThemeContext.jsx';

const StatCard = ({ title, value, icon, trend, color = 'violet' }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const colorMap = {
    violet: {
      gradient: 'from-accent-violet/20 to-accent-violet/5',
      iconBg: 'bg-accent-violet/20',
      iconText: 'text-accent-violet',
      border: 'border-accent-violet/20',
    },
    emerald: {
      gradient: 'from-accent-emerald/20 to-accent-emerald/5',
      iconBg: 'bg-accent-emerald/20',
      iconText: 'text-accent-emerald',
      border: 'border-accent-emerald/20',
    },
    rose: {
      gradient: 'from-accent-rose/20 to-accent-rose/5',
      iconBg: 'bg-accent-rose/20',
      iconText: 'text-accent-rose',
      border: 'border-accent-rose/20',
    },
    amber: {
      gradient: 'from-accent-amber/20 to-accent-amber/5',
      iconBg: 'bg-accent-amber/20',
      iconText: 'text-accent-amber',
      border: 'border-accent-amber/20',
    },
    blue: {
      gradient: 'from-accent-blue/20 to-accent-blue/5',
      iconBg: 'bg-accent-blue/20',
      iconText: 'text-accent-blue',
      border: 'border-accent-blue/20',
    },
  };

  const colors = colorMap[color] || colorMap.violet;

  return (
    <div
      className={`${
        isDark ? 'glass-card' : 'glass-card-light'
      } p-6 bg-gradient-to-br ${colors.gradient} ${colors.border} transition-all duration-300 hover:scale-[1.02] hover:shadow-lg cursor-default animate-slide-up`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className={`text-sm font-medium ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
            {title}
          </p>
          <p className={`mt-2 text-2xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            {value}
          </p>
          {trend && (
            <p className={`mt-1 text-xs font-medium ${
              trend.startsWith('+') ? 'text-accent-emerald' : 'text-accent-rose'
            }`}>
              {trend}
            </p>
          )}
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colors.iconBg}`}>
          <span className={`text-xl ${colors.iconText}`}>{icon}</span>
        </div>
      </div>
    </div>
  );
};

export default StatCard;
