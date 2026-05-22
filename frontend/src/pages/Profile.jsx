import { useState, useRef } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { formatDate } from '../utils/formatDate.js';
import Loader from '../components/Loader.jsx';

const Profile = () => {
  const { user, updateProfile, loading: authLoading } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const fileInputRef = useRef(null);
  const [name, setName] = useState(user?.name || '');
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (authLoading) {
    return <Loader />;
  }

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }
      await updateProfile(formData);
      setAvatarFile(null);
      setAvatarPreview(null);
    } catch {
      // Error toast handled in AuthContext
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = isDark ? 'glass-input' : 'glass-input-light';
  const displayAvatar = avatarPreview || user?.avatar;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className={`${isDark ? 'glass-card' : 'glass-card-light'} p-8`}>
        <div className="flex flex-col items-center text-center mb-8">
          <div className="relative group">
            <div
              className={`h-24 w-24 rounded-2xl overflow-hidden flex items-center justify-center text-3xl font-bold ${
                isDark ? 'bg-accent-violet/20 text-accent-violet' : 'bg-accent-violet/15 text-accent-violet'
              }`}
            >
              {displayAvatar ? (
                <img
                  src={displayAvatar}
                  alt={user?.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || 'U'
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <span className="text-white text-sm font-medium">📷</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>
          <h2 className={`mt-4 text-xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            {user?.name}
          </h2>
          <p className={`text-sm ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
            {user?.email}
          </p>
        </div>

        <div className={`rounded-xl p-4 mb-6 ${isDark ? 'bg-white/5' : 'bg-black/5'}`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className={`text-xs font-medium uppercase tracking-wider ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
                Email
              </p>
              <p className={`mt-1 text-sm font-medium ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                {user?.email}
              </p>
            </div>
            <div>
              <p className={`text-xs font-medium uppercase tracking-wider ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
                Member Since
              </p>
              <p className={`mt-1 text-sm font-medium ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                {user?.created_at ? formatDate(user.created_at) : 'N/A'}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-dark-text-secondary' : 'text-light-text-secondary'}`}>
              Display Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className={`${inputClass} w-full focus:border-accent-violet focus:ring-1 focus:ring-accent-violet/50`}
            />
          </div>

          {avatarPreview && (
            <div className="flex items-center gap-3">
              <img
                src={avatarPreview}
                alt="Preview"
                className="h-12 w-12 rounded-xl object-cover"
              />
              <div>
                <p className={`text-sm font-medium ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                  New avatar selected
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setAvatarPreview(null);
                    setAvatarFile(null);
                  }}
                  className="text-xs text-accent-rose hover:text-accent-rose/80"
                >
                  Remove
                </button>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                isDark
                  ? 'bg-white/5 text-dark-text-secondary hover:bg-white/10 hover:text-dark-text'
                  : 'bg-black/5 text-light-text-secondary hover:bg-black/10 hover:text-light-text'
              }`}
            >
              📷 Change Avatar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary px-6 py-2.5 text-sm transition-all duration-200 hover:btn-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin-slow rounded-full border-2 border-white/30 border-t-white" />
                  Saving...
                </span>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
