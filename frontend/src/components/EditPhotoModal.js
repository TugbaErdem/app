import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { api } from "@/App";
import { toast } from "sonner";

export default function EditPhotoModal({ photo, onClose, onSuccess }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    title: photo.title || '',
    description: photo.description || '',
    price: photo.price || '',
    currency: photo.currency || 'TRY',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.put(`/photos/${photo.id}`, formData);
      toast.success(t('messages.updateSuccess') || 'Photo updated successfully!');
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.detail || t('messages.updateFailed') || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={onClose}>
      <div 
        className="bg-white rounded-3xl max-w-2xl w-full p-8 relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        data-testid="edit-modal"
      >
        <button 
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          onClick={onClose}
          data-testid="close-edit-modal-btn"
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-3xl font-bold text-ocean-700 mb-2" data-testid="edit-modal-title">
          {t('upload.editTitle') || 'Edit Photo'}
        </h2>
        <p className="text-gray-600 mb-6">
          {t('upload.editDescription') || 'Update photo details'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('upload.title2') || 'Title'}
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-ocean-500 outline-none transition"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              data-testid="edit-title-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('upload.description') || 'Description'}
            </label>
            <textarea
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-ocean-500 outline-none transition"
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              data-testid="edit-description-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('upload.price') || 'Price'}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-ocean-500 outline-none transition"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
                data-testid="edit-price-input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('upload.currency') || 'Currency'}
              </label>
              <select
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-ocean-500 outline-none transition"
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                data-testid="edit-currency-select"
              >
                <option value="TRY">₺ TRY (Turkish Lira)</option>
                <option value="USD">$ USD (US Dollar)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full btn-primary py-4 text-lg"
            disabled={loading}
            data-testid="edit-submit-btn"
          >
            {loading ? (t('upload.updating') || 'Updating...') : (t('upload.updateBtn') || 'Update Photo')}
          </button>
        </form>
      </div>
    </div>
  );
}
