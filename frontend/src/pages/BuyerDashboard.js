import { useState, useEffect } from "react";
import { Camera, LogOut, ShoppingBag, Download } from "lucide-react";
import { useTranslation } from "react-i18next";
import { api } from "@/App";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/Logo";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function BuyerDashboard({ user, onLogout }) {
  const { t } = useTranslation();
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadPurchases();
  }, []);

  const loadPurchases = async () => {
    try {
      const res = await api.get('/purchases');
      setPurchases(res.data);
    } catch (error) {
      toast.error(t('messages.loadDataFailed'));
    } finally {
      setLoading(false);
    }
  };

  const downloadPhoto = (photo) => {
    const link = document.createElement('a');
    link.href = `data:image/jpeg;base64,${photo.original_image}`;
    link.download = `${photo.title}.jpg`;
    link.click();
    toast.success(t('messages.downloadSuccess'));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-peach-50 to-ocean-50">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 glass-effect">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/gallery')} data-testid="logo-link">
            <Logo className="w-10 h-10" />
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-ocean-700">{t('app.name')}</span>
              <span className="text-sm font-light tracking-widest text-peach-600" style={{ fontFamily: "'Caveat', cursive" }}>shepshak</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <button 
              className="px-6 py-2 rounded-full bg-ocean-500 text-white hover:bg-ocean-600 transition"
              onClick={() => navigate('/gallery')}
              data-testid="gallery-btn"
            >
              Gallery
            </button>
            <button 
              className="px-6 py-2 rounded-full bg-gray-200 text-gray-700 hover:bg-gray-300 transition"
              onClick={onLogout}
              data-testid="logout-btn"
            >
              <LogOut className="w-4 h-4 inline mr-2" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="pt-24 px-6 pb-12">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-12">
            <h1 className="text-4xl sm:text-5xl font-bold text-ocean-700 mb-4" data-testid="dashboard-title">
              Welcome back, {user.name}!
            </h1>
            <p className="text-lg text-gray-600">Manage your photo collection</p>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-ocean-100 rounded-xl flex items-center justify-center">
                  <ShoppingBag className="w-6 h-6 text-ocean-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Purchases</p>
                  <p className="text-3xl font-bold text-ocean-700" data-testid="total-purchases">{purchases.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-peach-100 rounded-xl flex items-center justify-center">
                  <Download className="w-6 h-6 text-peach-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Available Downloads</p>
                  <p className="text-3xl font-bold text-peach-600">{purchases.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-peach-100 to-ocean-100 rounded-xl flex items-center justify-center">
                  <Camera className="w-6 h-6 text-ocean-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Spent</p>
                  <p className="text-3xl font-bold text-ocean-700" data-testid="total-spent">
                    ₺{purchases.reduce((sum, p) => sum + p.price, 0).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Purchased Photos */}
          <div className="bg-white rounded-3xl p-8 shadow-lg">
            <h2 className="text-3xl font-bold text-ocean-700 mb-6">Your Purchased Photos</h2>
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-ocean-500"></div>
              </div>
            ) : purchases.length === 0 ? (
              <div className="text-center py-12" data-testid="no-purchases-message">
                <p className="text-xl text-gray-500 mb-6">You haven't purchased any photos yet</p>
                <button 
                  className="btn-primary"
                  onClick={() => navigate('/gallery')}
                  data-testid="browse-gallery-btn"
                >
                  Browse Gallery
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="purchases-grid">
                {purchases.map((purchase) => (
                  <div key={purchase.id} className="bg-gray-50 rounded-2xl overflow-hidden hover-lift" data-testid={`purchase-${purchase.id}`}>
                    <div className="aspect-square bg-gray-200">
                      <img 
                        src={`data:image/jpeg;base64,${purchase.photo.original_image}`}
                        alt={purchase.photo.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-lg text-ocean-700 mb-2" data-testid={`purchase-title-${purchase.id}`}>
                        {purchase.photo.title}
                      </h3>
                      <p className="text-sm text-gray-500 mb-4">
                        Purchased on {new Date(purchase.created_at).toLocaleDateString()}
                      </p>
                      <button 
                        className="w-full btn-secondary"
                        onClick={() => downloadPhoto(purchase.photo)}
                        data-testid={`download-btn-${purchase.id}`}
                      >
                        <Download className="w-4 h-4 inline mr-2" />
                        Download Original
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
