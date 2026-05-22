import { useEffect, useCallback } from 'react';
import { useTheme } from '../context/ThemeContext.jsx';

const Modal = ({ isOpen, onClose, title, children }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const handleEscape = useCallback(
    (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleEscape]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={`relative w-full max-w-lg ${
          isDark ? 'glass-card' : 'glass-card-light'
        } p-6 shadow-2xl animate-scale-in max-h-[90vh] overflow-y-auto scrollbar-thin`}
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className={`text-xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            {title}
          </h2>
          <button
            onClick={onClose}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
              isDark
                ? 'text-dark-text-secondary hover:bg-white/10 hover:text-dark-text'
                : 'text-light-text-secondary hover:bg-black/10 hover:text-light-text'
            }`}
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
