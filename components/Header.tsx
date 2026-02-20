import React from 'react';
import { ShoppingBag, Sparkles } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <div className="bg-black text-white p-2 rounded-full">
              <ShoppingBag size={20} />
            </div>
            <span className="text-xl font-bold tracking-tight font-serif">LUXE <span className="text-stone-500 font-sans font-light">FASHION</span></span>
          </div>
          
          <div className="flex items-center space-x-6 text-sm font-medium text-stone-600">
            <a href="#" className="hover:text-black transition-colors">Nam</a>
            <a href="#" className="hover:text-black transition-colors">Nữ</a>
            <a href="#" className="hover:text-black transition-colors">Phụ kiện</a>
            <div className="hidden sm:flex items-center px-3 py-1 bg-stone-100 rounded-full text-xs font-semibold text-purple-700 border border-purple-200">
              <Sparkles size={12} className="mr-1" />
              AI Studio
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};