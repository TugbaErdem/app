import { useState, useEffect } from "react";
import { Camera, LogOut, Search, Filter, Tag } from "lucide-react";
import { useTranslation } from "react-i18next";
import { api } from "@/App";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import PaymentModal from "@/components/PaymentModal";
import Logo from "@/components/Logo";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function PhotoGallery({ user, onLogout }) {
  const { t } = useTranslation();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadPhotos();
  }, []);

  const loadPhotos = async () => {
    try {
      const res = await api.get('/photos');
      setPhotos(res.data);
    } catch (error) {
      toast.error(t('messages.loadPhotosFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const res = await api.get('/photos', { params: { search } });
      setPhotos(res.data);
    } catch (error) {
      toast.error(t('messages.searchFailed'));
    } finally {
      setLoading(false);
    }
  };

  const openPhotoDetail = (photo) => {
    setSelectedPhoto(photo);
  };

  const handleBuyPhoto = () => {
    setShowPayment(true);
  };

  const getCurrencySymbol = (currency) => {
    return currency === 'USD' ? '$' : '₺';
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
              onClick={() => navigate('/dashboard')}
              data-testid="dashboard-btn"
            >
              {t('nav.dashboard')}
            </button>
            <button 
              className="px-6 py-2 rounded-full bg-gray-200 text-gray-700 hover:bg-gray-300 transition"
              onClick={onLogout}
              data-testid="logout-btn"
            >
              <LogOut className="w-4 h-4 inline mr-2" />
              {t('nav.logout')}
            </button>
          </div>
        </div>
      </header>

      <div className="pt-24 px-6 pb-12">
        <div className="max-w-7xl mx-auto">
          {/* Search Bar */}
          <div className="mb-12">
            <h1 className="text-4xl sm:text-5xl font-bold text-ocean-700 mb-8 text-center" data-testid="gallery-title">
              {t('gallery.title')}
            </h1>
            <div className="max-w-2xl mx-auto">
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder={t('gallery.searchPlaceholder')}
                    className="w-full pl-12 pr-4 py-4 rounded-full border-2 border-ocean-200 focus:border-ocean-500 outline-none transition"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    data-testid="search-input"
                  />
                </div>
                <button 
                  className="btn-primary"
                  onClick={handleSearch}
                  data-testid="search-btn"
                >
                  {t('buttons.search')}
                </button>
              </div>
            </div>
          </div>

          {/* Photos Grid */}
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-ocean-500"></div>
            </div>
          ) : photos.length === 0 ? (
            <div className="text-center py-20" data-testid="no-photos-message">
              <p className="text-2xl text-gray-500">{t('gallery.noPhotos')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" data-testid="photo-grid">
              {photos.map((photo) => (
                <div 
                  key={photo.id} 
                  className="bg-white rounded-2xl overflow-hidden shadow-lg hover-lift cursor-pointer"
                  onClick={() => openPhotoDetail(photo)}
                  data-testid={`photo-card-${photo.id}`}
                >
                  <div className="aspect-square overflow-hidden bg-gray-100">
                    <img 
                      src={`data:image/jpeg;base64,${photo.watermark_image}`}
                      alt={photo.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-lg text-ocean-700 mb-2 truncate" data-testid={`photo-title-${photo.id}`}>
                      {photo.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2 truncate">
                      {t('gallery.by')} {photo.photographer_name}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-peach-600" data-testid={`photo-price-${photo.id}`}>
                        {getCurrencySymbol(photo.currency || 'TRY')}{photo.price}
                      </span>
                      <div className="flex gap-1">
                        {photo.tags.slice(0, 2).map((tag, idx) => (
                          <span key={idx} className="text-xs bg-ocean-100 text-ocean-700 px-2 py-1 rounded-full">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Photo Detail Modal */}
      {selectedPhoto && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={() => setSelectedPhoto(null)}>
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()} data-testid="photo-detail-modal">
            <div className="p-8">
              <div className="aspect-video bg-gray-100 rounded-2xl overflow-hidden mb-6">
                <img 
                  src={`data:image/jpeg;base64,${selectedPhoto.watermark_image}`}
                  alt={selectedPhoto.title}
                  className="w-full h-full object-contain"
                />
              </div>
              <h2 className="text-3xl font-bold text-ocean-700 mb-4" data-testid="modal-photo-title">
                {selectedPhoto.title}
              </h2>
              <p className="text-gray-600 mb-4">{selectedPhoto.description}</p>
              <div className="flex items-center gap-2 mb-6 flex-wrap">
                {selectedPhoto.tags.map((tag, idx) => (
                  <span key={idx} className="text-sm bg-ocean-100 text-ocean-700 px-3 py-1 rounded-full flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    {tag}
                  </span>
                ))}
              </div>
              <div className="flex items-center justify-between border-t pt-6">
                <div>
                  <p className="text-sm text-gray-500">{t('gallery.price')}</p>
                  <p className="text-4xl font-bold text-peach-600" data-testid="modal-photo-price">
                    {getCurrencySymbol(selectedPhoto.currency || 'TRY')}{selectedPhoto.price}
                  </p>
                </div>
                {user.role === 'buyer' && (
                  <button 
                    className="btn-secondary text-lg px-8 py-4"
                    onClick={handleBuyPhoto}
                    data-testid="buy-photo-btn"
                  >
                    {t('buttons.buyNow')}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {showPayment && selectedPhoto && (
        <PaymentModal 
          photo={selectedPhoto}
          onClose={() => setShowPayment(false)}
          onSuccess={() => {
            setShowPayment(false);
            setSelectedPhoto(null);
            toast.success(t('payment.success'));
          }}
        />
      )}
    </div>
  );
}
