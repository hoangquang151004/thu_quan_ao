import React from 'react';
import { Loader2, Download, RefreshCw, AlertCircle } from 'lucide-react';

interface ResultViewProps {
  isLoading: boolean;
  generatedImage: string | null;
  error: string | null;
  onReset: () => void;
}

export const ResultView: React.FC<ResultViewProps> = ({ isLoading, generatedImage, error, onReset }) => {
  
  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = 'ai-try-on-result.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (error) {
    return (
      <div className="h-full w-full min-h-[400px] bg-red-50 rounded-xl flex flex-col items-center justify-center p-6 text-center border border-red-100">
        <AlertCircle size={48} className="text-red-400 mb-4" />
        <h3 className="text-lg font-medium text-red-900 mb-2">Đã xảy ra lỗi</h3>
        <p className="text-sm text-red-600 mb-6 max-w-xs">{error}</p>
        <button onClick={onReset} className="text-sm font-semibold underline text-red-700">
          Thử lại
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="h-full w-full min-h-[400px] bg-stone-50 rounded-xl flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
        {/* Animated background effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent w-full h-full -translate-x-full animate-[shimmer_2s_infinite]"></div>
        
        <Loader2 size={48} className="text-purple-600 animate-spin mb-4" />
        <h3 className="text-lg font-medium text-stone-900 mb-2">AI đang làm việc...</h3>
        <p className="text-sm text-stone-500 max-w-xs">
          Đang phân tích dáng người và ghép trang phục. Vui lòng đợi trong giây lát.
        </p>
      </div>
    );
  }

  if (generatedImage) {
    return (
      <div className="relative h-full w-full bg-stone-100 rounded-xl overflow-hidden group">
        <img 
          src={generatedImage} 
          alt="AI Result" 
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-4 left-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button 
            onClick={handleDownload}
            className="flex-1 bg-black text-white py-2 rounded-lg font-medium shadow-lg hover:bg-stone-800 flex items-center justify-center space-x-2"
          >
            <Download size={16} />
            <span>Tải về</span>
          </button>
          <button 
            onClick={onReset}
            className="bg-white text-stone-900 p-2 rounded-lg shadow-lg hover:bg-stone-100"
            title="Thử lại"
          >
            <RefreshCw size={20} />
          </button>
        </div>
        <div className="absolute top-4 right-4">
           <span className="bg-purple-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg flex items-center">
             <span className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></span>
             AI Generated
           </span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full min-h-[400px] bg-stone-100 rounded-xl flex flex-col items-center justify-center p-6 text-center border border-stone-200">
      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 opacity-50">
        <span className="text-2xl">✨</span>
      </div>
      <p className="text-stone-400 font-medium">Kết quả sẽ hiển thị tại đây</p>
    </div>
  );
};