import React from 'react';
import { Product } from '../types';
import { Plus } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  isSelected: boolean;
  onSelect: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, isSelected, onSelect }) => {
  return (
    <div 
      className={`group relative cursor-pointer rounded-lg overflow-hidden border transition-all duration-300 ${
        isSelected ? 'border-black ring-1 ring-black shadow-lg' : 'border-stone-200 hover:border-stone-400'
      }`}
      onClick={() => onSelect(product)}
    >
      <div className="aspect-[3/4] overflow-hidden bg-stone-100">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {isSelected && (
          <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
            <span className="bg-white text-black px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full shadow-sm">
              Đang chọn
            </span>
          </div>
        )}
      </div>
      <div className="p-3 bg-white">
        <h3 className="text-sm font-medium text-stone-900 truncate">{product.name}</h3>
        <p className="text-sm text-stone-500 mt-1">{product.price}</p>
      </div>
      <button 
        className={`absolute top-2 right-2 p-1.5 rounded-full transition-colors ${
          isSelected ? 'bg-black text-white' : 'bg-white/80 text-black hover:bg-black hover:text-white'
        }`}
      >
        <Plus size={16} />
      </button>
    </div>
  );
};