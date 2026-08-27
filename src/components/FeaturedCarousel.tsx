import React from 'react';
import { MarketAsset } from '../types';
import { generateSvgSparklinePath } from '../utils/sparkline';

interface FeaturedCarouselProps {
  assets: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
  flashingAssetIds?: Record<string, 'up' | 'down'>;
}

export const FeaturedCarousel: React.FC<FeaturedCarouselProps> = ({
  assets,
  onSelectAsset,
  flashingAssetIds = {}
}) => {
  if (!assets || assets.length === 0) return null;

  return (
    <section className="px-4 mb-6">
      <div className="flex overflow-x-auto space-x-3.5 hide-scrollbar snap-x snap-mandatory py-1">
        {assets.map((asset) => {
          const isPositive = asset.change >= 0;
          const flashType = flashingAssetIds[asset.id];
          const sparklinePath = generateSvgSparklinePath(asset.sparkline, 100, 30);

          return (
            <button
              key={asset.id}
              id={`featured-card-${asset.id}`}
              onClick={() => onSelectAsset(asset)}
              className={`block snap-start shrink-0 w-[240px] text-left bg-[#1e222d] border border-[#2a2e39] rounded-lg p-4 hover:bg-[#2a2e39] hover:border-[#363a45] transition-all cursor-pointer relative group shadow-sm ${
                flashType === 'up'
                  ? 'flash-up'
                  : flashType === 'down'
                  ? 'flash-down'
                  : ''
              }`}
            >
              {/* Header with Circle Badge & Symbol */}
              <div className="flex items-center space-x-3 mb-7">
                {asset.badge ? (
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-[10px] shrink-0 shadow-xs"
                    style={{ backgroundColor: asset.badge.bgColor }}
                  >
                    {asset.badge.text}
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full bg-[#2a2e39] flex items-center justify-center font-bold text-white text-xs shrink-0">
                    {asset.symbol.slice(0, 3)}
                  </div>
                )}
                <span className="font-bold text-white text-base tracking-tight truncate group-hover:text-blue-400 transition-colors">
                  {asset.symbol}
                </span>
              </div>

              {/* Price & Sparkline Row */}
              <div className="flex justify-between items-end">
                <div>
                  <div className="text-white font-semibold text-lg tracking-tight font-mono">
                    {asset.price.toLocaleString(undefined, {
                      minimumFractionDigits: asset.price < 10 ? 4 : 2,
                      maximumFractionDigits: asset.price < 10 ? 4 : 2
                    })}
                  </div>
                  <div
                    className={`text-sm font-medium ${
                      isPositive ? 'text-[#26a69a]' : 'text-[#ef5350]'
                    }`}
                  >
                    {isPositive ? '+' : ''}
                    {asset.change.toFixed(2)} ({isPositive ? '+' : ''}
                    {asset.changePercent.toFixed(2)}%)
                  </div>
                </div>

                {/* Smooth Sparkline */}
                <div className="w-16 h-8 shrink-0 flex items-center justify-end">
                  <svg
                    className={`w-16 h-8 ${
                      isPositive ? 'text-[#26a69a]' : 'text-[#ef5350]'
                    }`}
                    viewBox="0 0 100 30"
                    preserveAspectRatio="none"
                    fill="none"
                  >
                    <path
                      d={sparklinePath}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
