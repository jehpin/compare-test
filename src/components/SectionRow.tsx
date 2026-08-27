import React from 'react';
import { ChevronRight } from 'lucide-react';
import { MarketAsset } from '../types';

interface SectionRowProps {
  id: string;
  title: string;
  flagUrl?: string;
  items: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
  onViewCategory?: () => void;
  flashingAssetIds?: Record<string, 'up' | 'down'>;
}

export const SectionRow: React.FC<SectionRowProps> = ({
  id,
  title,
  flagUrl,
  items,
  onSelectAsset,
  onViewCategory,
  flashingAssetIds = {}
}) => {
  if (!items || items.length === 0) return null;

  return (
    <section className="px-4 mb-7" id={`section-${id}`}>
      {/* Section Header */}
      <div className="flex items-center justify-between mb-3.5">
        <button
          onClick={onViewCategory}
          className="flex items-center text-xl font-bold text-white hover:text-gray-300 transition-colors group cursor-pointer focus:outline-none"
        >
          {flagUrl && (
            <img
              src={flagUrl}
              alt="Flag"
              referrerPolicy="no-referrer"
              className="w-5 h-5 sm:w-6 sm:h-6 rounded-full mr-2 object-cover border border-[#2a2e39]"
            />
          )}
          <span>{title}</span>
          <ChevronRight className="w-5 h-5 ml-1 text-white group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* Horizontal Scroll Cards */}
      <div className="flex overflow-x-auto space-x-3.5 hide-scrollbar snap-x snap-mandatory pb-2">
        {items.map((asset) => {
          const isPositive = asset.change >= 0;
          const flashType = flashingAssetIds[asset.id];

          return (
            <button
              key={asset.id}
              id={`card-${asset.id}`}
              onClick={() => onSelectAsset(asset)}
              className={`block snap-start shrink-0 w-[240px] sm:w-[260px] text-left bg-[#1e222d] border border-[#2a2e39] rounded-lg p-4 hover:bg-[#2a2e39] hover:border-[#363a45] transition-all cursor-pointer group shadow-sm ${
                flashType === 'up'
                  ? 'flash-up'
                  : flashType === 'down'
                  ? 'flash-down'
                  : ''
              }`}
            >
              {/* Card Header */}
              <div className="flex items-start space-x-3 mb-6">
                {/* Visual Icon / Logo */}
                {renderAssetIcon(asset)}

                <div className="min-w-0 flex-1">
                  <div className="font-bold text-white text-base tracking-tight truncate group-hover:text-blue-400 transition-colors">
                    {asset.symbol}
                  </div>
                  {asset.name && asset.name !== asset.symbol && (
                    <div className="text-xs text-[#787b86] truncate">
                      {asset.name}
                    </div>
                  )}
                </div>
              </div>

              {/* Price & Change Row */}
              <div className="flex justify-between items-end">
                <div>
                  <div className="text-white font-semibold text-lg tracking-tight font-mono">
                    {asset.price.toLocaleString(undefined, {
                      minimumFractionDigits: asset.price < 10 ? (asset.price < 1 ? 4 : 2) : 2,
                      maximumFractionDigits: asset.price < 10 ? (asset.price < 1 ? 4 : 2) : 2
                    })}
                  </div>
                  <div
                    className={`text-sm font-medium ${
                      isPositive ? 'text-[#26a69a]' : 'text-[#ef5350]'
                    }`}
                  >
                    {isPositive ? '+' : ''}
                    {asset.change.toFixed(asset.price < 10 ? (asset.price < 1 ? 4 : 2) : 2)}{' '}
                    ({isPositive ? '+' : ''}
                    {asset.changePercent.toFixed(2)}%)
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

function renderAssetIcon(asset: MarketAsset) {
  // Case 1: Image URL Logo (like NVIDIA from html)
  if (asset.iconType === 'logo' && asset.iconUrl) {
    return (
      <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center overflow-hidden shrink-0 border border-[#2a2e39]">
        <img
          src={asset.iconUrl}
          alt={`${asset.symbol} logo`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  // Case 2: SVG Icons (like Apple, Microsoft, Tesla, etc.)
  if (asset.iconType === 'svg') {
    if (asset.svgIcon === 'apple') {
      return (
        <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center shrink-0 border border-[#2a2e39]">
          {/* Apple Logo SVG from html */}
          <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.61-.75 1.04-1.8 0.92-2.85-.9.04-1.97.6-2.6 1.34-.56.64-1.04 1.71-.91 2.74 1 .08 2-.49 2.59-1.23z" />
          </svg>
        </div>
      );
    }
    if (asset.svgIcon === 'microsoft') {
      return (
        <div className="w-8 h-8 rounded-full bg-[#1e222d] flex items-center justify-center shrink-0 border border-[#2a2e39]">
          <div className="grid grid-cols-2 gap-0.5 w-4 h-4">
            <div className="bg-[#f25022] rounded-[1px]"></div>
            <div className="bg-[#7fba00] rounded-[1px]"></div>
            <div className="bg-[#00a4ef] rounded-[1px]"></div>
            <div className="bg-[#ffb900] rounded-[1px]"></div>
          </div>
        </div>
      );
    }
    if (asset.svgIcon === 'tesla') {
      return (
        <div className="w-8 h-8 rounded-full bg-[#e82127] flex items-center justify-center shrink-0 text-white font-bold text-xs">
          T
        </div>
      );
    }
    if (asset.svgIcon === 'google') {
      return (
        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 font-bold text-[#4285f4] text-xs">
          G
        </div>
      );
    }
    if (asset.svgIcon === 'amazon') {
      return (
        <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center shrink-0 text-[#ff9900] font-bold text-xs">
          a
        </div>
      );
    }
  }

  // Case 3: Badge circle (like NI225, UKX, DAX, S&P 500)
  if (asset.badge) {
    return (
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-xs shrink-0 shadow-xs"
        style={{ backgroundColor: asset.badge.bgColor }}
      >
        {asset.badge.text}
      </div>
    );
  }

  // Default fallback
  return (
    <div className="w-8 h-8 rounded-full bg-[#2a2e39] flex items-center justify-center font-bold text-white text-xs shrink-0">
      {asset.symbol.slice(0, 3)}
    </div>
  );
}
