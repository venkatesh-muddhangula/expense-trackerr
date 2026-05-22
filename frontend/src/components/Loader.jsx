import { useTheme } from '../context/ThemeContext.jsx';

const Loader = ({ fullPage = false }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-bg/80 backdrop-blur-sm">
        <div className="flex flex-col items-center gap-4">
          <div className="relative h-12 w-12">
            <div
              className={`absolute inset-0 rounded-full border-4 border-t-accent-violet ${
                isDark ? 'border-dark-border' : 'border-light-border'
              } animate-spin-slow`}
            />
          </div>
          <p className={`text-sm font-medium ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
            Loading...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-12">
      <div className="flex flex-col items-center gap-4">
        <div className="relative h-10 w-10">
          <div
            className={`absolute inset-0 rounded-full border-4 border-t-accent-violet ${
              isDark ? 'border-dark-border' : 'border-light-border'
            } animate-spin-slow`}
          />
        </div>
        <p className={`text-sm font-medium ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
          Loading...
        </p>
      </div>
    </div>
  );
};

export default Loader;
