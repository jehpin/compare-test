import React, { useState } from 'react';
import { X, Grid, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { MarketAsset } from '../types';

interface HeatmapViewProps {
  isOpen: boolean;
  onClose: () => void;
  assets: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
}

export const HeatmapView: React.FC<HeatmapViewProps> = ({
  isOpen,
  onClose,
  assets,
  onSelectAsset
}) => {
  const [filterCat, setFilterCat] = useState<'all' | 'stocks' | 'indices' | 'crypto'>('all');

  if (!isOpen) return null;

  const filtered = assets.filter((a) => filterCat === 'all' || a.category === filterCat);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-4xl bg-[#1e222d] border border-[#2a2e39] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#2a2e39] flex items-center justify-between bg-[#131722]">
          <div className="flex items-center space-x-2.5">
            <Grid className="w-5 h-5 text-[#2962ff]" />
            <div>
              <h2 className="text-base font-bold text-white">Market Performance Heatmap</h2>
              <p className="text-xs text-[#787b86]">Relative % change across symbols</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex space-x-1 bg-[#131722] p-1 rounded-lg border border-[#2a2e39]">
              {(['all', 'stocks', 'indices', 'crypto'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCat(cat)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded capitalize cursor-pointer transition-colors ${
                    filterCat === cat
                      ? 'bg-[#2962ff] text-white'
                      : 'text-[#787b86] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <button
              onClick={onClose}
              className="text-[#787b86] hover:text-white p-1 rounded hover:bg-[#2a2e39] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Heatmap Grid */}
        <div className="p-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {filtered.map((asset) => {
              const isPos = asset.changePercent >= 0;
              const absP = Math.abs(asset.changePercent);
              
              // Color intensity scale
              let bgStyle = '#2a2e39';
              if (isPos) {
                if (absP > 3) bgStyle = '#00796b';
                else if (absP > 1) bgStyle = '#00897b';
                else bgStyle = '#26a69a';
              } else {
                if (absP > 3) bgStyle = '#b71c1c';
                else if (absP > 1) bgStyle = '#c62828';
                else bgStyle = '#ef5350';
              }

              return (
                <button
                  key={asset.id}
                  onClick={() => {
                    onSelectAsset(asset);
                    onClose();
                  }}
                  className="p-4 rounded-lg flex flex-col justify-between transition-transform hover:scale-[1.02] cursor-pointer shadow-md text-left"
                  style={{ backgroundColor: bgStyle }}
                >
                  <div className="flex justify-between items-start">
                    <span className="font-extrabold text-white text-base tracking-tight drop-shadow-xs">
                      {asset.symbol}
                    </span>
                    <span className="text-[10px] uppercase font-bold bg-black/30 px-1.5 py-0.5 rounded text-white/90">
                      {asset.category}
                    </span>
                  </div>

                  <div className="mt-4 flex items-end justify-between">
                    <div className="text-white text-xs font-mono opacity-90">
                      ${asset.price.toFixed(asset.price < 10 ? 3 : 2)}
                    </div>
                    <div className="text-white font-bold text-sm font-mono flex items-center">
                      {isPos ? (
                        <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                      ) : (
                        <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
                      )}
                      {isPos ? '+' : ''}
                      {asset.changePercent.toFixed(2)}%
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
