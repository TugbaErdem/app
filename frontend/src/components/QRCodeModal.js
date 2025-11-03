import { X, Download } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useTranslation } from "react-i18next";

export default function QRCodeModal({ photo, onClose }) {
  const { t } = useTranslation();
  
  // Create direct purchase URL for this photo
  const purchaseUrl = `${window.location.origin}/purchase/${photo.id}`;

  const downloadQRCode = () => {
    const svg = document.getElementById('qr-code-svg');
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      
      const downloadLink = document.createElement('a');
      downloadLink.download = `qr-code-${photo.title}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={onClose}>
      <div 
        className="bg-white rounded-3xl max-w-md w-full p-8 relative"
        onClick={(e) => e.stopPropagation()}
        data-testid="qr-code-modal"
      >
        <button 
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          onClick={onClose}
          data-testid="close-qr-modal-btn"
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-3xl font-bold text-ocean-700 mb-2">
          {t('qrcode.title')}
        </h2>
        <p className="text-gray-600 mb-6">
          {t('qrcode.description')}
        </p>

        <div className="bg-gray-50 rounded-2xl p-8 mb-6 flex justify-center">
          <QRCodeSVG
            id="qr-code-svg"
            value={purchaseUrl}
            size={256}
            level="H"
            includeMargin={true}
          />
        </div>

        <div className="bg-ocean-50 rounded-xl p-4 mb-6">
          <p className="text-sm font-medium text-ocean-700 mb-2">{t('qrcode.photoLabel')}</p>
          <p className="text-gray-700 font-semibold">{photo.title}</p>
          <p className="text-sm text-gray-600 mt-2">
            {t('qrcode.priceLabel')} {photo.currency === 'USD' ? '$' : '₺'}{photo.price}
          </p>
        </div>

        <button
          onClick={downloadQRCode}
          className="w-full btn-primary py-4 text-lg flex items-center justify-center gap-2"
          data-testid="download-qr-btn"
        >
          <Download className="w-5 h-5" />
          {t('qrcode.downloadBtn')}
        </button>

        <p className="text-xs text-center text-gray-500 mt-4">
          {t('qrcode.scanInfo')}
        </p>
      </div>
    </div>
  );
}
