import { useState } from "react";
import { Camera, Sparkles, ShoppingBag, TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import AuthModal from "@/components/AuthModal";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function Landing({ setUser }) {
  const { t } = useTranslation();
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authRole, setAuthRole] = useState('buyer');

  const openAuth = (mode, role) => {
    setAuthMode(mode);
    setAuthRole(role);
    setShowAuth(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-peach-50 via-white to-ocean-50">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 glass-effect">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2" data-testid="logo">
            <Camera className="w-8 h-8 text-ocean-500" />
            <span className="text-2xl font-bold text-ocean-700">{t('app.name')}</span>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <button 
              className="btn-primary"
              onClick={() => openAuth('login', 'buyer')}
              data-testid="login-btn"
            >
              {t('nav.signIn')}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center animate-slide-in-up">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-ocean-700 mb-6 leading-tight">
              Your Marketplace for
              <span className="block bg-gradient-to-r from-peach-500 to-ocean-500 bg-clip-text text-transparent">
                Stunning Photography
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto mb-12">
              Discover, purchase, and sell breathtaking photos. Powered by AI technology for smart search and tagging.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                className="btn-secondary text-lg px-8 py-4"
                onClick={() => openAuth('register', 'buyer')}
                data-testid="buyer-signup-btn"
              >
                <ShoppingBag className="inline mr-2" />
                Start Buying
              </button>
              <button 
                className="btn-primary text-lg px-8 py-4"
                onClick={() => openAuth('register', 'photographer')}
                data-testid="photographer-signup-btn"
              >
                <Camera className="inline mr-2" />
                Start Selling
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-center text-ocean-700 mb-16">
            Why Choose PhotoBazaar?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-white shadow-lg hover-lift" data-testid="feature-ai-tagging">
              <div className="w-16 h-16 bg-gradient-to-br from-peach-100 to-peach-200 rounded-2xl flex items-center justify-center mb-6">
                <Sparkles className="w-8 h-8 text-peach-600" />
              </div>
              <h3 className="text-2xl font-bold text-ocean-700 mb-4">AI-Powered Tagging</h3>
              <p className="text-gray-600">
                Every photo is automatically tagged using advanced AI, making discovery effortless and search incredibly smart.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-white shadow-lg hover-lift" data-testid="feature-secure-payment">
              <div className="w-16 h-16 bg-gradient-to-br from-ocean-100 to-ocean-200 rounded-2xl flex items-center justify-center mb-6">
                <ShoppingBag className="w-8 h-8 text-ocean-600" />
              </div>
              <h3 className="text-2xl font-bold text-ocean-700 mb-4">Secure Payments</h3>
              <p className="text-gray-600">
                Buy and sell with confidence using iyzico payment gateway with full Turkish Lira support.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-white shadow-lg hover-lift" data-testid="feature-watermark">
              <div className="w-16 h-16 bg-gradient-to-br from-peach-100 to-ocean-100 rounded-2xl flex items-center justify-center mb-6">
                <TrendingUp className="w-8 h-8 text-ocean-600" />
              </div>
              <h3 className="text-2xl font-bold text-ocean-700 mb-4">Protected Content</h3>
              <p className="text-gray-600">
                All preview photos are watermarked. Buyers get original high-quality files after purchase.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-to-r from-ocean-500 to-peach-500 rounded-3xl p-12 shadow-2xl animate-float">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
              Ready to Start Your Journey?
            </h2>
            <p className="text-white/90 text-lg mb-8">
              Join thousands of photographers and buyers in our vibrant marketplace
            </p>
            <button 
              className="bg-white text-ocean-700 px-8 py-4 rounded-full font-bold text-lg hover:scale-105 transition"
              onClick={() => openAuth('register', 'buyer')}
              data-testid="cta-get-started-btn"
            >
              Get Started Now
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-ocean-700 text-white py-8 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-ocean-100">© 2025 PhotoBazaar. All rights reserved.</p>
        </div>
      </footer>

      {showAuth && (
        <AuthModal 
          mode={authMode}
          role={authRole}
          onClose={() => setShowAuth(false)}
          setUser={setUser}
        />
      )}
    </div>
  );
}
