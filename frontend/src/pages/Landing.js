import { useState } from "react";
import { Camera, Sparkles, ShoppingBag, TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import AuthModal from "@/components/AuthModal";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import Logo from "@/components/Logo";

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
          <div className="flex items-center gap-3" data-testid="logo">
            <Logo className="w-16 h-16" />
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-ocean-700">{t('app.name')}</span>
              <span className="text-sm font-light tracking-widest text-peach-600" style={{ fontFamily: "'Caveat', cursive" }}>shepshak</span>
            </div>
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
          <div className="text-center animate-slide-in-up mb-12">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-ocean-700 mb-6 leading-tight">
              {t('landing.hero.title1')}
              <span className="block bg-gradient-to-r from-peach-500 to-ocean-500 bg-clip-text text-transparent">
                {t('landing.hero.title2')}
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto mb-12">
              {t('app.description')}
            </p>
          </div>

          {/* Photographer Guide */}
          <div className="max-w-4xl mx-auto mb-12">
            <div className="bg-gradient-to-r from-ocean-500 to-peach-500 rounded-3xl p-1 shadow-xl">
              <div className="bg-white rounded-3xl p-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-ocean-700 mb-6 text-center">
                  {t('landing.photographerGuide.title')}
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3 p-4 bg-ocean-50 rounded-xl">
                    <span className="text-2xl">{t('landing.photographerGuide.step1').split(' ')[0]}</span>
                    <p className="text-gray-700 font-medium">{t('landing.photographerGuide.step1').substring(3)}</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-peach-50 rounded-xl">
                    <span className="text-2xl">{t('landing.photographerGuide.step2').split(' ')[0]}</span>
                    <p className="text-gray-700 font-medium">{t('landing.photographerGuide.step2').substring(3)}</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-peach-50 rounded-xl">
                    <span className="text-2xl">{t('landing.photographerGuide.step3').split(' ')[0]}</span>
                    <p className="text-gray-700 font-medium">{t('landing.photographerGuide.step3').substring(3)}</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-ocean-50 rounded-xl">
                    <span className="text-2xl">{t('landing.photographerGuide.step4').split(' ')[0]}</span>
                    <p className="text-gray-700 font-medium">{t('landing.photographerGuide.step4').substring(3)}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Featured Hero Image */}
          <div className="max-w-5xl mx-auto mb-12 animate-fade-in">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl hover-lift">
              <img 
                src="https://customer-assets.emergentagent.com/job_photobazaar-7/artifacts/rat7y1vc_anaf.JPG"
                alt="Photography inspiration"
                className="w-full h-auto object-cover"
                style={{ maxHeight: '600px' }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
              <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                <p className="text-2xl sm:text-3xl font-bold mb-2">Capture Every Moment</p>
                <p className="text-base sm:text-lg opacity-90">Share your vision with the world</p>
              </div>
            </div>
          </div>

          {/* Poetic Foreword */}
          <div className="max-w-4xl mx-auto mb-12 relative">
            <div className="bg-gradient-to-br from-peach-50/80 via-white/90 to-ocean-50/80 backdrop-blur-sm rounded-3xl p-8 sm:p-12 shadow-xl border border-white/50">
              <div className="absolute -top-6 left-1/2 transform -translate-x-1/2">
                <div className="bg-gradient-to-r from-ocean-500 to-peach-500 rounded-full p-4 shadow-lg">
                  <Camera className="w-8 h-8 text-white" />
                </div>
              </div>
              <div className="mt-4 text-left sm:text-center space-y-4">
                {t('app.foreword').split('\n\n').map((paragraph, idx) => (
                  <p 
                    key={idx} 
                    className="text-base sm:text-lg leading-relaxed text-gray-700 font-medium"
                    style={{ 
                      fontFamily: "'Inter', sans-serif",
                      lineHeight: '1.8'
                    }}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
              <div className="mt-6 flex justify-center">
                <div className="h-1 w-24 bg-gradient-to-r from-ocean-500 to-peach-500 rounded-full"></div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              className="btn-secondary text-lg px-8 py-4"
              onClick={() => openAuth('register', 'buyer')}
              data-testid="buyer-signup-btn"
            >
              <ShoppingBag className="inline mr-2" />
              {t('buttons.startBuying')}
            </button>
            <button 
              className="btn-primary text-lg px-8 py-4"
              onClick={() => openAuth('register', 'photographer')}
              data-testid="photographer-signup-btn"
            >
              <Camera className="inline mr-2" />
              {t('buttons.startSelling')}
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-center text-ocean-700 mb-16">
            {t('landing.features.title')}
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-white shadow-lg hover-lift" data-testid="feature-ai-tagging">
              <div className="w-16 h-16 bg-gradient-to-br from-peach-100 to-peach-200 rounded-2xl flex items-center justify-center mb-6">
                <Sparkles className="w-8 h-8 text-peach-600" />
              </div>
              <h3 className="text-2xl font-bold text-ocean-700 mb-4">{t('landing.features.aiTagging.title')}</h3>
              <p className="text-gray-600">
                {t('landing.features.aiTagging.description')}
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-white shadow-lg hover-lift" data-testid="feature-secure-payment">
              <div className="w-16 h-16 bg-gradient-to-br from-ocean-100 to-ocean-200 rounded-2xl flex items-center justify-center mb-6">
                <ShoppingBag className="w-8 h-8 text-ocean-600" />
              </div>
              <h3 className="text-2xl font-bold text-ocean-700 mb-4">{t('landing.features.securePayment.title')}</h3>
              <p className="text-gray-600">
                {t('landing.features.securePayment.description')}
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-white shadow-lg hover-lift" data-testid="feature-watermark">
              <div className="w-16 h-16 bg-gradient-to-br from-peach-100 to-ocean-100 rounded-2xl flex items-center justify-center mb-6">
                <TrendingUp className="w-8 h-8 text-ocean-600" />
              </div>
              <h3 className="text-2xl font-bold text-ocean-700 mb-4">{t('landing.features.watermark.title')}</h3>
              <p className="text-gray-600">
                {t('landing.features.watermark.description')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Who Are We Section */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl sm:text-5xl font-bold text-ocean-700 mb-8 text-center">
            {t('about.title')}
          </h2>
          <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed whitespace-pre-line">
            {t('about.story')}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-to-br from-ocean-700 via-ocean-600 to-peach-600">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-white/20 backdrop-blur-md rounded-3xl p-12 border-2 border-white/30 shadow-2xl">
            <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-6" style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.5)' }}>
              {t('landing.cta.title')}
            </h2>
            <p className="text-white text-xl mb-8 font-semibold" style={{ textShadow: '1px 1px 4px rgba(0,0,0,0.5)' }}>
              {t('landing.cta.description')}
            </p>
            <button 
              className="bg-white text-ocean-700 px-10 py-4 rounded-full font-bold text-xl hover:scale-105 transition shadow-xl hover:shadow-2xl"
              onClick={() => openAuth('register', 'buyer')}
              data-testid="cta-get-started-btn"
            >
              {t('buttons.getStarted')}
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-gray-900 via-ocean-900 to-gray-800 text-white py-16 px-6 border-t-4 border-peach-500">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col items-center gap-8">
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-2xl px-8 py-4">
              <Logo className="w-20 h-20" />
              <span className="text-4xl font-bold tracking-widest text-white" style={{ fontFamily: "'Caveat', cursive" }}>shepshak</span>
            </div>
            <div className="text-center space-y-3 bg-white/5 backdrop-blur-sm rounded-xl px-8 py-6">
              <p className="text-white text-xl font-medium">
                {t('contact.email')} <a href="mailto:info@shepshak.store" className="text-peach-400 hover:text-peach-300 underline font-bold">info@shepshak.store</a>
              </p>
              <p className="text-gray-300 text-lg font-medium">{t('contact.copyright')}</p>
            </div>
          </div>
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
