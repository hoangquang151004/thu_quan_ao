import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { UploadArea } from './components/UploadArea';
import { ResultView } from './components/ResultView';
import { SAMPLE_PRODUCTS } from './constants';
import { Product, GenerationState } from './types';
import { generateVirtualTryOn } from './services/geminiService';
import { Wand2, Lock, AlertTriangle, Zap } from 'lucide-react';

const App: React.FC = () => {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [userImage, setUserImage] = useState<string | null>(null);
  const [generationState, setGenerationState] = useState<GenerationState>({
    isLoading: false,
    generatedImage: null,
    error: null,
  });
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  const [isCheckingKey, setIsCheckingKey] = useState<boolean>(true);

  // Check API Key on mount (using window.aistudio logic as requested for High Quality models)
  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(hasKey);
      } else {
        // Fallback for development if not running in the specific environment context
        // We assume env var is present if not in the specific UI wrapper
        setHasApiKey(!!process.env.API_KEY);
      }
      setIsCheckingKey(false);
    };
    checkKey();
  }, []);

  const handleApiKeySelection = async () => {
    if (window.aistudio && window.aistudio.openSelectKey) {
      await window.aistudio.openSelectKey();
      // Assume success after closing dialog as per instructions (Race condition mitigation)
      setHasApiKey(true);
    }
  };

  const processGeneration = async (img: string, product: Product) => {
    let currentHasKey = hasApiKey;

    // Ensure API Key exists before proceeding
    if (!currentHasKey) {
        if (window.aistudio && window.aistudio.openSelectKey) {
            await window.aistudio.openSelectKey();
            setHasApiKey(true);
            currentHasKey = true;
        }
    }

    setGenerationState({ isLoading: true, generatedImage: null, error: null });

    try {
      const resultImage = await generateVirtualTryOn(img, product.image);
      setGenerationState({
        isLoading: false,
        generatedImage: resultImage,
        error: null
      });
    } catch (err: any) {
      const errorMessage = (err.message || "").toLowerCase();
      const status = err.status;
      
      // Handle "Requested entity was not found" (404 on API resource) and Permission Denied (403)
      if (
          errorMessage.includes("requested entity was not found") ||
          errorMessage.includes("permission") ||
          errorMessage.includes("access") ||
          status === 403
      ) {
         setHasApiKey(false);
         setGenerationState({
            isLoading: false,
            generatedImage: null,
            error: "Khóa API không có quyền truy cập hoặc không hợp lệ. Vui lòng chọn lại khóa API từ dự án có tính năng thanh toán (Billing enabled)."
         });
      } else {
        setGenerationState({
            isLoading: false,
            generatedImage: null,
            error: err.message || "Đã xảy ra lỗi không xác định."
        });
      }
    }
  };

  const handleGenerate = async () => {
    if (!userImage || !selectedProduct) return;
    await processGeneration(userImage, selectedProduct);
  };

  const handleQuickTry = async () => {
    if (!userImage) return;
    
    // Select first product
    const firstProduct = SAMPLE_PRODUCTS[0];
    setSelectedProduct(firstProduct);
    
    // Trigger generation with explicit params
    await processGeneration(userImage, firstProduct);
  };

  const handleReset = () => {
    setGenerationState({ isLoading: false, generatedImage: null, error: null });
  };

  if (isCheckingKey) {
      return <div className="min-h-screen flex items-center justify-center bg-stone-50"><div className="animate-pulse text-stone-400">Loading...</div></div>;
  }

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      <Header />

      {!hasApiKey && (
        <div className="bg-blue-50 border-b border-blue-100 p-4">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-blue-800 gap-4">
                <div className="flex items-center gap-2">
                    <Lock size={18} />
                    <span className="text-sm font-medium">Cần có khóa API để sử dụng tính năng thử đồ chất lượng cao.</span>
                </div>
                <button 
                    onClick={handleApiKeySelection}
                    className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm whitespace-nowrap"
                >
                    Chọn Khóa API
                </button>
            </div>
             <div className="max-w-7xl mx-auto mt-2 text-xs text-blue-600 text-center sm:text-left">
                Đọc thêm về thanh toán tại <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-800">ai.google.dev/gemini-api/docs/billing</a>
            </div>
        </div>
      )}

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8 h-full">
          
          {/* Left Column: Product Selection */}
          <div className="w-full lg:w-1/3 flex flex-col space-y-6">
            <div>
              <h2 className="text-2xl font-serif font-bold text-stone-900 mb-2">Bộ Sưu Tập Mới</h2>
              <p className="text-stone-500 text-sm">Chọn trang phục bạn muốn thử.</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 overflow-y-auto max-h-[calc(100vh-250px)] pr-2 scrollbar-hide">
              {SAMPLE_PRODUCTS.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isSelected={selectedProduct?.id === product.id}
                  onSelect={setSelectedProduct}
                />
              ))}
            </div>
          </div>

          {/* Right Column: Interactive Area */}
          <div className="w-full lg:w-2/3 flex flex-col space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-serif font-bold text-stone-900 mb-2">Phòng Thử Đồ Ảo</h2>
                <p className="text-stone-500 text-sm">Công nghệ AI tiên tiến giúp bạn xem trước trang phục.</p>
              </div>
              
              <div className="flex items-center gap-3">
                {/* Quick Try Button */}
                {userImage && !generationState.isLoading && !generationState.generatedImage && (
                    <button
                        onClick={handleQuickTry}
                        className="flex items-center space-x-2 px-4 py-2 bg-white border border-stone-200 text-stone-700 rounded-full font-medium hover:bg-stone-50 transition-colors shadow-sm"
                        title="Tự động chọn món đồ đầu tiên và thử"
                    >
                        <Zap size={16} className="text-yellow-500 fill-current" />
                        <span className="hidden sm:inline">Thử Nhanh</span>
                    </button>
                )}

                {userImage && selectedProduct && !generationState.isLoading && !generationState.generatedImage && (
                    <button
                    onClick={handleGenerate}
                    className={`
                        flex items-center space-x-2 px-6 py-2 rounded-full font-bold shadow-xl transition-all transform hover:scale-105
                        ${!hasApiKey ? 'bg-stone-300 text-stone-500 cursor-not-allowed' : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700'}
                    `}
                    disabled={!hasApiKey}
                    >
                    <Wand2 size={18} />
                    <span>Thử Đồ Ngay</span>
                    </button>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 flex-grow flex flex-col md:flex-row gap-6 min-h-[500px]">
              
              {/* Upload Side */}
              <div className="flex-1 flex flex-col space-y-3">
                <span className="text-xs font-bold uppercase text-stone-400 tracking-wider">Ảnh Của Bạn</span>
                <UploadArea 
                  onImageUpload={setUserImage} 
                  currentImage={userImage} 
                  onClear={() => {
                    setUserImage(null);
                    setGenerationState({ isLoading: false, generatedImage: null, error: null });
                  }}
                />
              </div>

              {/* Arrow or Divider */}
              <div className="hidden md:flex flex-col justify-center items-center text-stone-300">
                <div className="w-px h-full bg-stone-100"></div>
              </div>

              {/* Result Side */}
              <div className="flex-1 flex flex-col space-y-3">
                <span className="text-xs font-bold uppercase text-stone-400 tracking-wider">Kết Quả AI</span>
                <ResultView 
                  isLoading={generationState.isLoading}
                  generatedImage={generationState.generatedImage}
                  error={generationState.error}
                  onReset={handleReset}
                />
              </div>
            </div>
            
            {/* Tips */}
            <div className="bg-purple-50 rounded-lg p-4 flex items-start space-x-3 text-purple-900 text-sm">
                <div className="min-w-5 mt-0.5">💡</div>
                <p>
                    Để có kết quả tốt nhất, hãy sử dụng ảnh toàn thân có ánh sáng tốt, nền đơn giản và tư thế đứng thẳng tự nhiên. 
                    AI sẽ tự động điều chỉnh ánh sáng của trang phục để khớp với ảnh của bạn.
                </p>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default App;