import React from 'react';
import { TrendingUp, TrendingDown, Volume2, VolumeX } from 'lucide-react';
import { MarketAsset } from '../types';

interface LiveTickerTapeProps {
  assets: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
  flashingAssetIds?: Record<string, 'up' | 'down'>;
  isSoundEnabled: boolean;
  onToggleSound: () => void;
}

export const LiveTickerTape: React.FC<LiveTickerTapeProps> = ({
  assets,
  onSelectAsset,
  flashingAssetIds = {},
  isSoundEnabled,
  onToggleSound
}) => {
  // Select 10 primary benchmark assets for the top ticker tape
  const tickerAssets = assets.filter((a) =>
    ['sp500', 'nasdaq100', 'dow30', 'nvda', 'aapl', 'btcusd', 'ethusd', 'gold', 'crude_oil', 'us10y'].includes(a.id)
  );

  return (
    <div className="bg-[#181b24] border-b border-[#2a2e39] py-1.5 px-3 flex items-center justify-between text-xs select-none">
      {/* Sound quick toggle & Session tag */}
      <div className="flex items-center space-x-2 shrink-0 pr-3 border-r border-[#2a2e39]/80 mr-2">
        <button
          onClick={onToggleSound}
          title={isSoundEnabled ? "Audio Market Ticks: ON" : "Audio Market Ticks: OFF"}
          className={`p-1 rounded cursor-pointer transition-colors ${
            isSoundEnabled
              ? 'text-[#26a69a] bg-[#26a69a]/10 hover:bg-[#26a69a]/20'
              : 'text-[#787b86] hover:text-white hover:bg-[#2a2e39]'
          }`}
        >
          {isSoundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
        </button>
        <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#787b86]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#26a69a]"></span>
          NYSE/NASDAQ REGULAR SESSION
        </span>
      </div>

      {/* Scrolling / Flex Ticker Strip */}
      <div className="flex-1 overflow-x-auto hide-scrollbar flex items-center space-x-4">
        {tickerAssets.map((asset) => {
          const isPos = asset.change >= 0;
          const flash = flashingAssetIds[asset.id];

          return (
            <button
              key={asset.id}
              onClick={() => onSelectAsset(asset)}
              className={`shrink-0 flex items-center space-x-2 px-2 py-0.5 rounded cursor-pointer transition-all hover:bg-[#2a2e39] ${
                flash === 'up'
                  ? 'bg-[#26a69a]/20 text-white'
                  : flash === 'down'
                  ? 'bg-[#ef5350]/20 text-white'
                  : 'text-[#d1d4dc]'
              }`}
            >
              <span className="font-bold text-white tracking-tight">{asset.symbol}</span>
              <span className="font-mono text-white/90">
                {asset.price.toLocaleString(undefined, {
                  minimumFractionDigits: asset.price < 10 ? (asset.price < 1 ? 4 : 3) : 2,
                  maximumFractionDigits: asset.price < 10 ? (asset.price < 1 ? 4 : 3) : 2
                })}
              </span>
              <span
                className={`flex items-center text-[11px] font-semibold font-mono ${
                  isPos ? 'text-[#26a69a]' : 'text-[#ef5350]'
                }`}
              >
                {isPos ? (
                  <TrendingUp className="w-3 h-3 mr-0.5 inline" />
                ) : (
                  <TrendingDown className="w-3 h-3 mr-0.5 inline" />
                )}
                {isPos ? '+' : ''}
                {asset.changePercent.toFixed(2)}%
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
