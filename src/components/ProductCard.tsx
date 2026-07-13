import React from 'react';
import { Product, PaymentFrequency } from '../types';
import { Calendar, ShieldAlert, BadgePercent } from 'lucide-react';

interface ProductCardProps {
  key?: React.Key;
  product: Product;
  onSelect: (product: Product) => void;
}

export default function ProductCard({ product, onSelect }: ProductCardProps) {
  // Compute minimum weekly installment
  const computeMinWeekly = (price: number, discount: number, rate: number) => {
    const discountedPrice = price * (1 - discount / 100);
    // Weekly rate: we divide total over say 52 weeks + insurance
    const insurance = price * (rate / 100);
    const weeklyPayment = (discountedPrice / 52) + (insurance / 4);
    return Math.round(weeklyPayment);
  };

  const minWeekly = computeMinWeekly(product.price, product.discount, product.insuranceRate);

  return (
    <div className="group rounded-2xl sm:rounded-3xl bg-slate-900/30 border border-slate-800/80 overflow-hidden hover:border-blue-500/30 transition-all duration-300 flex flex-col h-full hover:shadow-xl hover:shadow-blue-500/5 relative">
      
      {/* Discount badge */}
      {product.discount > 0 && (
        <div className="absolute top-2 left-2 sm:top-4 sm:left-4 z-10 bg-amber-500 text-slate-950 text-[9px] sm:text-xs font-extrabold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full flex items-center gap-1 shadow-md">
          <BadgePercent className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          -{product.discount}%
        </div>
      )}

      {/* Product Image */}
      <div className="h-32 sm:h-48 overflow-hidden relative bg-slate-950">
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
        <span className="absolute bottom-2 left-2 sm:bottom-3 sm:left-4 text-[8px] sm:text-[10px] font-mono uppercase tracking-wider font-semibold bg-slate-900/80 border border-slate-800 text-slate-300 px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-full">
          {product.category}
        </span>
      </div>

      {/* Content */}
      <div className="p-3 sm:p-5 flex flex-col flex-1 text-left space-y-3 sm:space-y-4">
        <div className="space-y-0.5 sm:space-y-1">
          <h4 className="text-xs sm:text-base font-bold text-white group-hover:text-blue-400 transition-colors tracking-tight line-clamp-1">
            {product.name}
          </h4>
          <p className="text-[10px] sm:text-xs text-slate-400 line-clamp-1 sm:line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Pricing Detail */}
        <div className="pt-2 sm:pt-3 border-t border-slate-800/80 mt-auto flex flex-col sm:flex-row gap-2 sm:gap-0 sm:justify-between sm:items-end">
          <div className="space-y-0.5">
            <span className="text-[8px] sm:text-[10px] text-slate-500 font-mono uppercase tracking-wider">Prix au comptant</span>
            <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
              <span className="text-xs sm:text-lg font-extrabold text-white">
                {(product.price * (1 - product.discount / 100)).toLocaleString()} <span className="text-[9px] sm:text-xs font-bold text-slate-400">FCFA</span>
              </span>
              {product.discount > 0 && (
                <span className="text-[9px] sm:text-xs text-slate-500 line-through">
                  {product.price.toLocaleString()}
                </span>
              )}
            </div>
          </div>

          <div className="text-left sm:text-right space-y-0.5">
            <span className="text-[8px] sm:text-[10px] text-amber-400 font-mono uppercase tracking-wider flex items-center gap-1 sm:justify-end">
              <Calendar className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              Dès
            </span>
            <span className="text-[10px] sm:text-sm font-bold text-amber-400 block">
              {minWeekly.toLocaleString()} <span className="text-[8px] sm:text-[10px] font-semibold text-slate-400">FCFA / sem</span>
            </span>
          </div>
        </div>

        {/* Insurance banner info */}
        <div className="hidden sm:flex bg-slate-950/40 border border-slate-900 rounded-xl p-2.5 items-center gap-2 text-[10px] text-slate-400">
          <ShieldAlert className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
          <span>Assurance intégrée (panne, casse accidentelle, surtension)</span>
        </div>

        {/* Action Button */}
        <button
          onClick={() => onSelect(product)}
          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-1.5 sm:py-2.5 px-2 sm:px-4 rounded-lg sm:rounded-xl text-[10px] sm:text-xs transition-all shadow-md group-hover:bg-blue-500 mt-1 sm:mt-2"
        >
          <span className="hidden sm:inline">Souscrire et voir l'échéancier</span>
          <span className="sm:hidden inline">Souscrire</span>
        </button>
      </div>
    </div>
  );
}
