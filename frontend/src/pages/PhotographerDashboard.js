import { useState, useEffect } from "react";
import { Camera, LogOut, Upload, Plus, Trash2, DollarSign, Edit, QrCode } from "lucide-react";
import { useTranslation } from "react-i18next";
import { api } from "@/App";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import UploadPhotoModal from "@/components/UploadPhotoModal";
import EditPhotoModal from "@/components/EditPhotoModal";
import QRCodeModal from "@/components/QRCodeModal";
import Logo from "@/components/Logo";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function PhotographerDashboard({ user, onLogout }) {
  const { t } = useTranslation();
  const [photos, setPhotos] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [photosRes, salesRes] = await Promise.all([
        api.get('/photos', { params: { photographer_id: user.id } }),
        api.get('/photographer/sales')
      ]);
      setPhotos(photosRes.data);
      setSales(salesRes.data);
    } catch (error) {
      toast.error(t('messages.loadDataFailed'));
    } finally {
      setLoading(false);
    }
  };

  const deletePhoto = async (photoId) => {
    if (!window.confirm(t('messages.deleteConfirm'))) return;
    
    try {
      await api.delete(`/photos/${photoId}`);
      toast.success(t('messages.deleteSuccess'));
      loadData();
    } catch (error) {
      toast.error(t('messages.deleteFailed'));
    }
  };

  const openEditModal = (photo) => {
    setSelectedPhoto(photo);
    setShowEdit(true);
  };

  const openQRCodeModal = (photo) => {
    setSelectedPhoto(photo);
    setShowQRCode(true);
  };

  const getCurrencySymbol = (currency) => {
    return currency === 'USD' ? '$' : '₺';
  };

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.price, 0);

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
              {t('nav.gallery')}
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
          {/* Welcome Section */}
          <div className="mb-12 flex justify-between items-center">
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold text-ocean-700 mb-4" data-testid="dashboard-title">
                {t('dashboard.photographer.title')}
              </h1>
              <p className="text-lg text-gray-600">{t('dashboard.photographer.welcome', { name: user.name })}</p>
            </div>
            <button 
              className="btn-primary flex items-center gap-2"
              onClick={() => setShowUpload(true)}
              data-testid="upload-photo-btn"
            >
              <Upload className="w-5 h-5" />
              {t('buttons.uploadPhoto')}
            </button>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-ocean-100 rounded-xl flex items-center justify-center">
                  <Camera className="w-6 h-6 text-ocean-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{t('dashboard.photographer.totalPhotos')}</p>
                  <p className="text-3xl font-bold text-ocean-700" data-testid="total-photos">{photos.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-peach-100 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-peach-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{t('dashboard.photographer.totalSales')}</p>
                  <p className="text-3xl font-bold text-peach-600" data-testid="total-sales">{sales.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-peach-100 to-ocean-100 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-ocean-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{t('dashboard.photographer.totalRevenue')}</p>
                  <p className="text-3xl font-bold text-ocean-700" data-testid="total-revenue">
                    ₺{totalRevenue.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* My Photos */}
          <div className="bg-white rounded-3xl p-8 shadow-lg">
            <h2 className="text-3xl font-bold text-ocean-700 mb-6">{t('dashboard.photographer.myPhotos')}</h2>
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-ocean-500"></div>
              </div>
            ) : photos.length === 0 ? (
              <div className="text-center py-12" data-testid="no-photos-message">
                <p className="text-xl text-gray-500 mb-6">{t('dashboard.photographer.noPhotos')}</p>
                <button 
                  className="btn-primary"
                  onClick={() => setShowUpload(true)}
                  data-testid="upload-first-photo-btn"
                >
                  <Upload className="w-5 h-5 inline mr-2" />
                  {t('dashboard.photographer.uploadFirst')}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" data-testid="photos-grid">
                {photos.map((photo) => (
                  <div key={photo.id} className="bg-gray-50 rounded-2xl overflow-hidden hover-lift" data-testid={`photo-${photo.id}`}>
                    <div className="aspect-square bg-gray-200">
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
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-2xl font-bold text-peach-600" data-testid={`photo-price-${photo.id}`}>
                          {getCurrencySymbol(photo.currency || 'TRY')}{photo.price}
                        </span>
                        <div className="text-sm text-gray-500">
                          {photo.tags.length} {t('dashboard.photographer.tags')}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          className="flex-1 bg-gradient-to-r from-ocean-500 to-peach-500 text-white py-2 rounded-full hover:opacity-90 transition text-sm flex items-center justify-center gap-1"
                          onClick={() => openQRCodeModal(photo)}
                          data-testid={`qr-btn-${photo.id}`}
                        >
                          <QrCode className="w-4 h-4" />
                          {t('dashboard.photographer.qrCode')}
                        </button>
                        <button 
                          className="flex-1 bg-ocean-500 text-white py-2 rounded-full hover:bg-ocean-600 transition text-sm flex items-center justify-center gap-1"
                          onClick={() => openEditModal(photo)}
                          data-testid={`edit-btn-${photo.id}`}
                        >
                          <Edit className="w-4 h-4" />
                          {t('dashboard.photographer.edit')}
                        </button>
                        <button 
                          className="flex-1 bg-red-500 text-white py-2 rounded-full hover:bg-red-600 transition text-sm flex items-center justify-center gap-1"
                          onClick={() => deletePhoto(photo.id)}
                          data-testid={`delete-btn-${photo.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                          {t('buttons.delete')}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {showUpload && (
        <UploadPhotoModal 
          onClose={() => setShowUpload(false)}
          onSuccess={() => {
            setShowUpload(false);
            loadData();
            toast.success('Photo uploaded successfully!');
          }}
        />
      )}

      {showEdit && selectedPhoto && (
        <EditPhotoModal 
          photo={selectedPhoto}
          onClose={() => {
            setShowEdit(false);
            setSelectedPhoto(null);
          }}
          onSuccess={() => {
            setShowEdit(false);
            setSelectedPhoto(null);
            loadData();
          }}
        />
      )}

      {showQRCode && selectedPhoto && (
        <QRCodeModal 
          photo={selectedPhoto}
          onClose={() => {
            setShowQRCode(false);
            setSelectedPhoto(null);
          }}
        />
      )}
    </div>
  );
}
