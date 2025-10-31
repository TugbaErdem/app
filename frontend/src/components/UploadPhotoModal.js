import { useState } from "react";
import { X, Upload, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { api } from "@/App";
import { toast } from "sonner";

export default function UploadPhotoModal({ onClose, onSuccess }) {
  const { t } = useTranslation();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    currency: 'TRY',
  });
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error(t('messages.selectPhoto'));
      return;
    }

    if (!formData.title || formData.title.trim() === '') {
      toast.error('Please enter a title');
      return;
    }

    if (!formData.description || formData.description.trim() === '') {
      toast.error('Please enter a description');
      return;
    }

    if (!formData.price || parseFloat(formData.price) <= 0) {
      toast.error('Please enter a valid price greater than 0');
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('file', file);
      formDataToSend.append('title', formData.title.trim());
      formDataToSend.append('description', formData.description.trim());
      formDataToSend.append('price', parseFloat(formData.price));
      formDataToSend.append('currency', formData.currency);

      await api.post('/photos/upload', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.detail || t('messages.uploadFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={onClose}>
      <div 
        className="bg-white rounded-3xl max-w-2xl w-full p-8 relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        data-testid="upload-modal"
      >
        <button 
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          onClick={onClose}
          data-testid="close-upload-modal-btn"
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-3xl font-bold text-ocean-700 mb-2" data-testid="upload-modal-title">
          {t('upload.title')}
        </h2>
        <p className="text-gray-600 mb-6 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-peach-500" />
          {t('upload.aiTagging')}
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('upload.photo')}
            </label>
            {preview ? (
              <div className="relative">
                <img src={preview} alt="Preview" className="w-full h-64 object-cover rounded-xl" />
                <button
                  type="button"
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                  onClick={() => {
                    setFile(null);
                    setPreview(null);
                  }}
                  data-testid="remove-photo-btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="border-2 border-dashed border-gray-300 rounded-xl p-12 flex flex-col items-center justify-center cursor-pointer hover:border-ocean-500 transition" data-testid="file-upload-area">
                <Upload className="w-12 h-12 text-gray-400 mb-4" />
                <p className="text-gray-600 mb-2">{t('upload.clickUpload')}</p>
                <p className="text-sm text-gray-400">{t('upload.fileInfo')}</p>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileChange}
                  data-testid="file-input"
                />
              </label>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('upload.title2')} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-ocean-500 outline-none transition"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              placeholder="Enter photo title"
              data-testid="title-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('upload.description')} <span className="text-red-500">*</span>
            </label>
            <textarea
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-ocean-500 outline-none transition"
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              placeholder="Describe your photo"
              data-testid="description-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('upload.price')} <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-ocean-500 outline-none transition"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
                placeholder="0.00"
                data-testid="price-input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('upload.currency')} <span className="text-red-500">*</span>
              </label>
              <select
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-ocean-500 outline-none transition"
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                data-testid="currency-select"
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
            data-testid="upload-submit-btn"
          >
            {loading ? t('upload.uploading') : t('upload.uploadBtn')}
          </button>
        </form>
      </div>
    </div>
  );
}
