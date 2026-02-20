import React, { useCallback, useState } from 'react';
import { Upload, X, Camera, Image as ImageIcon } from 'lucide-react';

interface UploadAreaProps {
  onImageUpload: (base64: string) => void;
  currentImage: string | null;
  onClear: () => void;
}

export const UploadArea: React.FC<UploadAreaProps> = ({ onImageUpload, currentImage, onClear }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageUpload(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [onImageUpload]);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  if (currentImage) {
    return (
      <div className="relative h-full w-full bg-stone-100 rounded-xl overflow-hidden group">
        <img 
          src={currentImage} 
          alt="User upload" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
           <button 
            onClick={onClear}
            className="bg-white text-red-600 px-4 py-2 rounded-full font-medium shadow-lg hover:bg-red-50 flex items-center space-x-2"
          >
            <X size={18} />
            <span>Xóa ảnh</span>
          </button>
        </div>
        <div className="absolute bottom-4 left-4">
           <span className="bg-black/50 backdrop-blur text-white px-2 py-1 rounded text-xs">Ảnh gốc</span>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`h-full w-full min-h-[400px] border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-6 text-center transition-colors ${
        isDragging ? 'border-purple-500 bg-purple-50' : 'border-stone-300 bg-stone-50 hover:border-stone-400'
      }`}
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
    >
      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 text-stone-400">
        <Camera size={32} />
      </div>
      <h3 className="text-lg font-medium text-stone-900 mb-2">Tải ảnh của bạn lên</h3>
      <p className="text-sm text-stone-500 mb-6 max-w-xs">
        Kéo thả ảnh vào đây hoặc nhấn để chọn ảnh chân dung/toàn thân rõ nét.
      </p>
      
      <label className="cursor-pointer bg-black text-white px-6 py-3 rounded-full font-medium hover:bg-stone-800 transition-colors shadow-lg shadow-stone-200">
        <span>Chọn từ thiết bị</span>
        <input 
          type="file" 
          className="hidden" 
          accept="image/*"
          onChange={handleInputChange}
        />
      </label>

      <div className="mt-8 flex items-center justify-center space-x-8 text-stone-400 text-xs">
        <div className="flex flex-col items-center">
            <ImageIcon size={16} className="mb-1" />
            <span>Rõ nét</span>
        </div>
        <div className="flex flex-col items-center">
            <div className="w-4 h-4 border border-current rounded-sm mb-1"></div>
            <span>Đủ sáng</span>
        </div>
      </div>
    </div>
  );
};