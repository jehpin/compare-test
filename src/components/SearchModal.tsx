import React, { useState, useEffect, useRef } from 'react';
import { Search, X, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { MarketAsset, AssetCategory } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  assets: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  assets,
  onSelectAsset
}) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setSelectedCategory('all');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'indices', label: 'Indices' },
    { id: 'stocks', label: 'Stocks' },
    { id: 'crypto', label: 'Crypto' },
    { id: 'forex', label: 'Forex' },
    { id: 'futures', label: 'Futures' },
    { id: 'bonds', label: 'Bonds' }
  ];

  const filteredAssets = assets.filter((asset) => {
    const matchesCat = selectedCategory === 'all' || asset.category === selectedCategory;
    const q = query.toLowerCase().trim();
    if (!q) return matchesCat;
    const matchesQuery =
      asset.symbol.toLowerCase().includes(q) ||
      asset.name.toLowerCase().includes(q) ||
      (asset.sector && asset.sector.toLowerCase().includes(q));
    return matchesCat && matchesQuery;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 p-3 bg-black/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-xl bg-[#1e222d] border border-[#2a2e39] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="p-3.5 border-b border-[#2a2e39] flex items-center space-x-3 bg-[#131722]">
          <Search className="w-5 h-5 text-[#787b86]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search symbol, index, company, or market..."
            className="flex-1 bg-transparent text-white placeholder-[#787b86] text-sm focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-[#787b86] hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs text-[#787b86] hover:text-white bg-[#2a2e39] px-2 py-1 rounded cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Category Filters */}
        <div className="px-3.5 py-2 border-b border-[#2a2e39] flex space-x-2 overflow-x-auto hide-scrollbar bg-[#181c27]">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-full whitespace-nowrap cursor-pointer transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-[#2962ff] text-white'
                  : 'text-[#787b86] hover:text-white hover:bg-[#2a2e39]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div className="p-2 overflow-y-auto space-y-1 divide-y divide-[#2a2e39]/40">
          {filteredAssets.length === 0 ? (
            <div className="py-12 text-center text-[#787b86] text-sm">
              No symbols found matching &quot;{query}&quot;
            </div>
          ) : (
            filteredAssets.map((asset) => {
              const isPositive = asset.change >= 0;
              return (
                <button
                  key={asset.id}
                  onClick={() => {
                    onSelectAsset(asset);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-[#2a2e39] transition-colors text-left cursor-pointer group"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-[#131722] border border-[#2a2e39] flex items-center justify-center text-xs font-bold text-white shrink-0">
                      {asset.symbol.slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-white group-hover:text-blue-400">
                          {asset.symbol}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#131722] text-[#787b86] uppercase font-semibold">
                          {asset.category}
                        </span>
                      </div>
                      <div className="text-xs text-[#787b86] truncate">
                        {asset.name}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 ml-3">
                    <div className="text-sm font-semibold text-white font-mono">
                      {asset.price.toLocaleString(undefined, {
                        minimumFractionDigits: asset.price < 10 ? (asset.price < 1 ? 4 : 2) : 2,
                        maximumFractionDigits: asset.price < 10 ? (asset.price < 1 ? 4 : 2) : 2
                      })}
                    </div>
                    <div
                      className={`text-xs font-medium ${
                        isPositive ? 'text-[#26a69a]' : 'text-[#ef5350]'
                      }`}
                    >
                      {isPositive ? '+' : ''}
                      {asset.changePercent.toFixed(2)}%
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
