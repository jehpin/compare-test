import React, { useState } from 'react';
import { Maximize2, Minimize2, RefreshCw, BarChart2, TrendingUp, TrendingDown, Layers } from 'lucide-react';
import { MarketAsset, Timeframe } from '../types';
import { generateSvgSparklinePath, generateSvgAreaPath } from '../utils/sparkline';

interface MultiChartTerminalProps {
  assets: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
  flashingAssetIds?: Record<string, 'up' | 'down'>;
}

export const MultiChartTerminal: React.FC<MultiChartTerminalProps> = ({
  assets,
  onSelectAsset,
  flashingAssetIds = {}
}) => {
  // Default 4 primary benchmark assets
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'sp500',
    'nasdaq100',
    'btcusd',
    'nvda'
  ]);
  const [timeframe, setTimeframe] = useState<Timeframe>('1D');
  const [chartMode, setChartMode] = useState<'line' | 'candles'>('line');

  const selectedAssets = selectedIds
    .map((id) => assets.find((a) => a.id === id))
    .filter(Boolean) as MarketAsset[];

  const timeframes: Timeframe[] = ['1D', '5D', '1M', '6M', '1Y'];

  return (
    <div className="px-4 mb-8">
      {/* Control Toolbar */}
      <div className="bg-[#181b24] border border-[#2a2e39] rounded-t-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2">
          <Layers className="w-4 h-4 text-[#2962ff]" />
          <span className="font-bold text-white text-sm">Multi-Chart Matrix</span>
          <span className="text-[11px] px-2 py-0.5 rounded bg-[#2a2e39] text-[#d1d4dc] font-mono">
            4-GRID LIVE
          </span>
        </div>

        <div className="flex items-center space-x-2">
          {/* Timeframe selector */}
          <div className="flex space-x-1 bg-[#131722] p-1 rounded-lg border border-[#2a2e39]">
            {timeframes.map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2 py-1 rounded font-semibold transition-colors cursor-pointer text-xs ${
                  timeframe === tf
                    ? 'bg-[#2962ff] text-white'
                    : 'text-[#787b86] hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Chart Style Toggle */}
          <button
            onClick={() => setChartMode(chartMode === 'line' ? 'candles' : 'line')}
            className="px-2.5 py-1 rounded-lg bg-[#1e222d] border border-[#2a2e39] text-[#d1d4dc] hover:text-white font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <BarChart2 className="w-3.5 h-3.5 text-[#2962ff]" />
            <span className="capitalize">{chartMode}</span>
          </button>
        </div>
      </div>

      {/* 2x2 Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#131722] border-x border-b border-[#2a2e39] rounded-b-xl p-3">
        {selectedAssets.map((asset, idx) => {
          const isPos = asset.change >= 0;
          const flash = flashingAssetIds[asset.id];
          const historyPoints = asset.historicalData?.[timeframe] || [];
          const values = historyPoints.map((p) => p.value);
          const minP = values.length > 0 ? Math.min(...values) : asset.price * 0.98;
          const maxP = values.length > 0 ? Math.max(...values) : asset.price * 1.02;

          const sparklinePath = generateSvgSparklinePath(asset.sparkline, 300, 100);
          const areaPath = generateSvgAreaPath(asset.sparkline, 300, 100);

          return (
            <div
              key={asset.id}
              onClick={() => onSelectAsset(asset)}
              className={`bg-[#181b24] border border-[#2a2e39] rounded-lg p-3.5 hover:border-[#2962ff]/50 transition-all cursor-pointer group shadow-sm flex flex-col justify-between h-[220px] ${
                flash === 'up'
                  ? 'bg-[#26a69a]/10'
                  : flash === 'down'
                  ? 'bg-[#ef5350]/10'
                  : ''
              }`}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-white text-base group-hover:text-[#2962ff] transition-colors">
                      {asset.symbol}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#2a2e39] text-[#787b86] uppercase font-mono">
                      {asset.category}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#787b86] truncate max-w-[180px]">
                    {asset.name}
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-bold text-white font-mono text-base">
                    ${asset.price.toLocaleString(undefined, {
                      minimumFractionDigits: asset.price < 10 ? 3 : 2,
                      maximumFractionDigits: asset.price < 10 ? 3 : 2
                    })}
                  </div>
                  <div
                    className={`text-xs font-semibold flex items-center justify-end font-mono ${
                      isPos ? 'text-[#26a69a]' : 'text-[#ef5350]'
                    }`}
                  >
                    {isPos ? (
                      <TrendingUp className="w-3 h-3 mr-0.5" />
                    ) : (
                      <TrendingDown className="w-3 h-3 mr-0.5" />
                    )}
                    {isPos ? '+' : ''}
                    {asset.changePercent.toFixed(2)}%
                  </div>
                </div>
              </div>

              {/* Chart SVG */}
              <div className="w-full h-24 my-2 relative">
                {chartMode === 'candles' ? (
                  /* Candlesticks view */
                  <div className="w-full h-full flex items-end justify-between px-1 gap-1">
                    {(historyPoints.length > 0 ? historyPoints : Array(14).fill(0)).map((pt, i) => {
                      const pseudoOpen = pt.open || asset.price * (1 + (i % 3 === 0 ? -0.005 : 0.004));
                      const pseudoClose = pt.close || pt.value || asset.price * (1 + (i % 2 === 0 ? 0.006 : -0.003));
                      const isGreen = pseudoClose >= pseudoOpen;
                      const barH = Math.max(15, Math.min(85, ((pseudoClose - minP) / (maxP - minP || 1)) * 100));

                      return (
                        <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
                          <div
                            className={`w-0.5 ${isGreen ? 'bg-[#26a69a]' : 'bg-[#ef5350]'}`}
                            style={{ height: '100%' }}
                          ></div>
                          <div
                            className={`w-full max-w-[8px] rounded-[1px] ${
                              isGreen ? 'bg-[#26a69a]' : 'bg-[#ef5350]'
                            }`}
                            style={{ height: `${barH}%` }}
                          ></div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* Smooth Area Line view */
                  <svg
                    className={`w-full h-full ${isPos ? 'text-[#26a69a]' : 'text-[#ef5350]'}`}
                    viewBox="0 0 300 100"
                    preserveAspectRatio="none"
                  >
                    <defs>
                      <linearGradient id={`grad-${asset.id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="0%"
                          stopColor={isPos ? '#26a69a' : '#ef5350'}
                          stopOpacity="0.25"
                        />
                        <stop
                          offset="100%"
                          stopColor={isPos ? '#26a69a' : '#ef5350'}
                          stopOpacity="0.0"
                        />
                      </linearGradient>
                    </defs>
                    <path d={areaPath} fill={`url(#grad-${asset.id})`} />
                    <path
                      d={sparklinePath}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </div>

              {/* Card Footer */}
              <div className="flex items-center justify-between text-[10px] text-[#787b86] font-mono border-t border-[#2a2e39]/60 pt-1.5">
                <span>Low: ${minP.toFixed(2)}</span>
                <span className="text-[#d1d4dc] font-sans font-semibold group-hover:text-[#2962ff] transition-colors">
                  Click to inspect →
                </span>
                <span>High: ${maxP.toFixed(2)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
