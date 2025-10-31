import { useState } from "react";
import { X, CreditCard } from "lucide-react";
import { useTranslation } from "react-i18next";
import { api } from "@/App";
import { toast } from "sonner";

export default function PaymentModal({ photo, onClose, onSuccess }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    card_holder_name: '',
    card_number: '',
    card_expiry_month: '',
    card_expiry_year: '',
    card_cvc: '',
  });
  const [loading, setLoading] = useState(false);

  const getCurrencySymbol = (currency) => {
    return currency === 'USD' ? '$' : '₺';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/payment/process', {
        photo_id: photo.id,
        ...formData
      });

      toast.success(response.data.message || t('messages.emailSent'));
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.detail || t('messages.paymentFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={onClose}>
      <div 
        className="bg-white rounded-3xl max-w-md w-full p-8 relative"
        onClick={(e) => e.stopPropagation()}
        data-testid="payment-modal"
      >
        <button 
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          onClick={onClose}
          data-testid="close-payment-modal-btn"
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-3xl font-bold text-ocean-700 mb-2" data-testid="payment-modal-title">
          Complete Purchase
        </h2>
        <p className="text-gray-600 mb-6">
          Purchasing: <span className="font-semibold">{photo.title}</span>
        </p>

        <div className="bg-ocean-50 rounded-xl p-4 mb-6">
          <div className="flex justify-between items-center">
            <span className="text-gray-700">Total Amount</span>
            <span className="text-3xl font-bold text-peach-600" data-testid="payment-amount">
              {getCurrencySymbol(photo.currency || 'TRY')}{photo.price}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cardholder Name
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-ocean-500 outline-none transition"
              value={formData.card_holder_name}
              onChange={(e) => setFormData({ ...formData, card_holder_name: e.target.value })}
              placeholder="John Doe"
              required
              data-testid="card-holder-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Card Number
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-ocean-500 outline-none transition"
              value={formData.card_number}
              onChange={(e) => setFormData({ ...formData, card_number: e.target.value.replace(/\s/g, '') })}
              placeholder="1234 5678 9012 3456"
              maxLength="16"
              required
              data-testid="card-number-input"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Month
              </label>
              <input
                type="text"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-ocean-500 outline-none transition"
                value={formData.card_expiry_month}
                onChange={(e) => setFormData({ ...formData, card_expiry_month: e.target.value })}
                placeholder="MM"
                maxLength="2"
                required
                data-testid="card-month-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year
              </label>
              <input
                type="text"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-ocean-500 outline-none transition"
                value={formData.card_expiry_year}
                onChange={(e) => setFormData({ ...formData, card_expiry_year: e.target.value })}
                placeholder="YYYY"
                maxLength="4"
                required
                data-testid="card-year-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CVC
              </label>
              <input
                type="text"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-ocean-500 outline-none transition"
                value={formData.card_cvc}
                onChange={(e) => setFormData({ ...formData, card_cvc: e.target.value })}
                placeholder="123"
                maxLength="4"
                required
                data-testid="card-cvc-input"
              />
            </div>
          </div>

          <div className="bg-peach-50 rounded-xl p-4 text-sm text-gray-600">
            <CreditCard className="w-5 h-5 inline mr-2" />
            Payment processed securely via iyzico (Turkey)
          </div>

          <button
            type="submit"
            className="w-full btn-secondary py-4 text-lg"
            disabled={loading}
            data-testid="payment-submit-btn"
          >
            {loading ? 'Processing...' : `Pay ${getCurrencySymbol(photo.currency || 'TRY')}${photo.price}`}
          </button>
        </form>
      </div>
    </div>
  );
}
