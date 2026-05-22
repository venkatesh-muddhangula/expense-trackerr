import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useTheme } from '../context/ThemeContext.jsx';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/transactions', label: 'Transactions', icon: '💳' },
  { to: '/analytics', label: 'Analytics', icon: '📈' },
  { to: '/budget', label: 'Budget', icon: '🎯' },
  { to: '/profile', label: 'Profile', icon: '👤' },
];

const Sidebar = ({ isOpen, onClose }) => {
  const { logout } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const handleLogout = async () => {
    await logout();
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isDark ? 'glass-sidebar' : 'glass-sidebar-light'} flex flex-col`}
      >
        <div className={`flex h-16 items-center gap-3 px-6 border-b ${isDark ? 'border-dark-border' : 'border-light-border'}`}>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent-violet to-accent-blue">
            <span className="text-lg">💰</span>
          </div>
          <div>
            <h1 className={`text-lg font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
              ExpenseTracker
            </h1>
          </div>
          <button
            onClick={onClose}
            className={`ml-auto lg:hidden rounded-lg p-1.5 transition-colors ${
              isDark ? 'text-dark-text-secondary hover:bg-white/10' : 'text-light-text-secondary hover:bg-black/10'
            }`}
          >
            ✕
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? isDark
                      ? 'bg-accent-violet/15 text-accent-violet shadow-lg shadow-accent-violet/5'
                      : 'bg-accent-violet/10 text-accent-violet'
                    : isDark
                    ? 'text-dark-text-secondary hover:bg-white/5 hover:text-dark-text'
                    : 'text-light-text-secondary hover:bg-black/5 hover:text-light-text'
                }`
              }
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className={`px-3 py-4 border-t ${isDark ? 'border-dark-border' : 'border-light-border'}`}>
          <button
            onClick={handleLogout}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
              isDark
                ? 'text-accent-rose/80 hover:bg-accent-rose/10 hover:text-accent-rose'
                : 'text-accent-rose/80 hover:bg-accent-rose/10 hover:text-accent-rose'
            }`}
          >
            <span className="text-lg">🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
