import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Camera, ArrowLeft } from "lucide-react";
import { api } from "@/App";
import { toast } from "sonner";
import PaymentModal from "@/components/PaymentModal";
import Logo from "@/components/Logo";

export default function DirectPurchase() {
  const { photoId } = useParams();
  const navigate = useNavigate();
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPayment, setShowPayment] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadPhoto();
    checkAuth();
  }, [photoId]);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const res = await api.get('/auth/me');
        setUser(res.data);
      } catch (error) {
        console.log('Not authenticated');
      }
    }
  };

  const loadPhoto = async () => {
    try {
      const res = await api.get(`/photos/${photoId}`);
      setPhoto(res.data);
    } catch (error) {
      toast.error('Photo not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleBuy = () => {
    if (!user) {
      toast.error('Please login to purchase');
      navigate('/');
      return;
    }
    if (user.role !== 'buyer') {
      toast.error('Only buyers can purchase photos');
      return;
    }
    setShowPayment(true);
  };

  const getCurrencySymbol = (currency) => {
    return currency === 'USD' ? '$' : '₺';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-peach-50 to-ocean-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-ocean-500"></div>
      </div>
    );
  }

  if (!photo) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-peach-50 to-ocean-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <Logo className="w-10 h-10" />
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-ocean-700">PhotoBazaar</span>
              <span className="text-sm font-light tracking-widest text-peach-600" style={{ fontFamily: "'Caveat', cursive" }}>shepshak</span>
            </div>
          </div>
          <button 
            className="flex items-center gap-2 text-ocean-600 hover:text-ocean-700"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Home
          </button>
        </div>
      </header>

      {/* Photo Purchase Section */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="grid md:grid-cols-2">
            {/* Photo Preview */}
            <div className="bg-gray-100 flex items-center justify-center p-8">
              <img 
                src={`data:image/jpeg;base64,${photo.watermark_image}`}
                alt={photo.title}
                className="w-full h-auto rounded-xl shadow-lg"
              />
            </div>

            {/* Photo Details */}
            <div className="p-8 flex flex-col justify-between">
              <div>
                <h1 className="text-4xl font-bold text-ocean-700 mb-4">
                  {photo.title}
                </h1>
                <p className="text-gray-600 mb-6">
                  {photo.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-6">
                  {photo.tags.slice(0, 8).map((tag, idx) => (
                    <span 
                      key={idx} 
                      className="bg-ocean-100 text-ocean-700 px-3 py-1 rounded-full text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="bg-ocean-50 rounded-xl p-4 mb-6">
                  <p className="text-sm text-gray-600 mb-1">By</p>
                  <p className="text-lg font-semibold text-ocean-700">
                    {photo.photographer_name}
                  </p>
                </div>
              </div>

              <div>
                <div className="bg-gradient-to-r from-peach-50 to-ocean-50 rounded-xl p-6 mb-6">
                  <p className="text-sm text-gray-600 mb-2">Price</p>
                  <p className="text-5xl font-bold text-peach-600">
                    {getCurrencySymbol(photo.currency || 'TRY')}{photo.price}
                  </p>
                </div>

                <button 
                  className="w-full btn-secondary text-xl py-4"
                  onClick={handleBuy}
                >
                  Purchase Now
                </button>

                <p className="text-sm text-center text-gray-500 mt-4">
                  Get original high-resolution photo after purchase
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showPayment && (
        <PaymentModal 
          photo={photo}
          onClose={() => setShowPayment(false)}
          onSuccess={() => {
            setShowPayment(false);
            toast.success('Photo purchased successfully!');
            navigate('/dashboard');
          }}
        />
      )}
    </div>
  );
}
