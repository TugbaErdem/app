import { useState } from "react";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { api } from "@/App";
import { toast } from "sonner";

export default function AuthModal({ mode, role, onClose, setUser }) {
  const { t } = useTranslation();
  const [isLogin, setIsLogin] = useState(mode === 'login');
  const [userRole, setUserRole] = useState(role);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const data = isLogin 
        ? { email: formData.email, password: formData.password }
        : { ...formData, role: userRole };

      const res = await api.post(endpoint, data);
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
      toast.success(isLogin ? 'Welcome back!' : 'Account created successfully!');
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={onClose}>
      <div 
        className="bg-white rounded-3xl max-w-md w-full p-8 relative"
        onClick={(e) => e.stopPropagation()}
        data-testid="auth-modal"
      >
        <button 
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          onClick={onClose}
          data-testid="close-modal-btn"
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-3xl font-bold text-ocean-700 mb-6" data-testid="auth-modal-title">
          {isLogin ? t('auth.welcomeBack') : t('auth.createAccount')}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                I am a
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className={`p-3 rounded-xl border-2 transition ${
                    userRole === 'buyer'
                      ? 'border-ocean-500 bg-ocean-50 text-ocean-700'
                      : 'border-gray-200 hover:border-ocean-300'
                  }`}
                  onClick={() => setUserRole('buyer')}
                  data-testid="role-buyer-btn"
                >
                  Buyer
                </button>
                <button
                  type="button"
                  className={`p-3 rounded-xl border-2 transition ${
                    userRole === 'photographer'
                      ? 'border-peach-500 bg-peach-50 text-peach-600'
                      : 'border-gray-200 hover:border-peach-300'
                  }`}
                  onClick={() => setUserRole('photographer')}
                  data-testid="role-photographer-btn"
                >
                  Photographer
                </button>
              </div>
            </div>
          )}

          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name
              </label>
              <input
                type="text"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-ocean-500 outline-none transition"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                data-testid="name-input"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-ocean-500 outline-none transition"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              data-testid="email-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-ocean-500 outline-none transition"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              data-testid="password-input"
            />
          </div>

          <button
            type="submit"
            className="w-full btn-primary py-4 text-lg"
            disabled={loading}
            data-testid="auth-submit-btn"
          >
            {loading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            className="text-ocean-600 hover:text-ocean-700 font-medium"
            onClick={() => setIsLogin(!isLogin)}
            data-testid="toggle-auth-mode-btn"
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}
