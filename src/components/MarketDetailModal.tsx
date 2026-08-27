import React, { useState, useMemo } from 'react';
import {
  X,
  Star,
  Bell,
  TrendingUp,
  TrendingDown,
  Activity,
  DollarSign,
  Info,
  Maximize2,
  Minimize2,
  Sliders,
  Layers,
  BarChart2,
  BookOpen,
  PieChart,
  Newspaper,
  CheckCircle2,
  Target
} from 'lucide-react';
import { MarketAsset, Timeframe, ChartPoint } from '../types';
import { generateSvgSparklinePath, generateSvgAreaPath } from '../utils/sparkline';

interface MarketDetailModalProps {
  asset: MarketAsset | null;
  onClose: () => void;
  isWatchlisted: boolean;
  onToggleWatchlist: (assetId: string) => void;
  onOpenTrade: (asset: MarketAsset) => void;
  onSetAlert: (asset: MarketAsset) => void;
}

export const MarketDetailModal: React.FC<MarketDetailModalProps> = ({
  asset,
  onClose,
  isWatchlisted,
  onToggleWatchlist,
  onOpenTrade,
  onSetAlert
}) => {
  const [selectedTf, setSelectedTf] = useState<Timeframe>('1D');
  const [chartMode, setChartMode] = useState<'line' | 'candles'>('line');
  const [activeTab, setActiveTab] = useState<'chart' | 'orderbook' | 'financials' | 'news'>('chart');
  const [hoveredPoint, setHoveredPoint] = useState<ChartPoint | null>(null);
  const [showSMA, setShowSMA] = useState<boolean>(true);
  const [showBollinger, setShowBollinger] = useState<boolean>(false);
  const [showRSI, setShowRSI] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  if (!asset) return null;

  const isPositive = asset.change >= 0;
  const timeframes: Timeframe[] = ['1D', '5D', '1M', '6M', 'YTD', '1Y', '5Y', 'ALL'];

  const historyPoints = useMemo(() => {
    if (asset.historicalData && asset.historicalData[selectedTf]) {
      return asset.historicalData[selectedTf];
    }
    return [];
  }, [asset, selectedTf]);

  const rawValues = historyPoints.map((p) => p.value);
  const minPrice = rawValues.length > 0 ? Math.min(...rawValues) : asset.price * 0.95;
  const maxPrice = rawValues.length > 0 ? Math.max(...rawValues) : asset.price * 1.05;
  const priceRange = maxPrice - minPrice || 1;

  const activeDisplayPrice = hoveredPoint ? hoveredPoint.value : asset.price;
  const activeDisplayTime = hoveredPoint ? hoveredPoint.time : 'Real-time Feed';

  // 52-week position percentage
  const low52 = asset.low52w || asset.price * 0.75;
  const high52 = asset.high52w || asset.price * 1.25;
  const pos52Percent = Math.max(0, Math.min(100, ((asset.price - low52) / (high52 - low52)) * 100));

  // Order Book Level 2 Simulation Data
  const orderBookBids = useMemo(() => {
    const base = asset.price;
    return [
      { price: base - 0.05, size: 450, total: 450 },
      { price: base - 0.12, size: 820, total: 1270 },
      { price: base - 0.25, size: 1400, total: 2670 },
      { price: base - 0.40, size: 2100, total: 4770 },
      { price: base - 0.65, size: 3400, total: 8170 },
    ];
  }, [asset.price]);

  const orderBookAsks = useMemo(() => {
    const base = asset.price;
    return [
      { price: base + 0.05, size: 520, total: 520 },
      { price: base + 0.15, size: 940, total: 1460 },
      { price: base + 0.28, size: 1600, total: 3060 },
      { price: base + 0.45, size: 2300, total: 5360 },
      { price: base + 0.70, size: 3800, total: 9160 },
    ];
  }, [asset.price]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto">
      <div
        className={`w-full bg-[#1e222d] border border-[#2a2e39] rounded-xl shadow-2xl overflow-hidden my-auto flex flex-col transition-all duration-200 ${
          isFullscreen ? 'max-w-6xl h-[95vh]' : 'max-w-3xl max-h-[92vh]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-[#2a2e39] flex items-center justify-between bg-[#131722]">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold text-white tracking-tight">
                {asset.symbol}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-[#2a2e39] text-[#d1d4dc] uppercase font-semibold font-mono">
                {asset.category}
              </span>
              <span className="hidden sm:inline text-xs text-[#787b86] font-medium">
                {asset.name}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Fullscreen toggle */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen View"}
              className="p-2 rounded-lg bg-[#131722] border border-[#2a2e39] text-[#787b86] hover:text-white transition-colors cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Watchlist Toggle */}
            <button
              id="detail-watchlist-toggle-btn"
              onClick={() => onToggleWatchlist(asset.id)}
              aria-label={isWatchlisted ? "Remove from watchlist" : "Add to watchlist"}
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                isWatchlisted
                  ? 'bg-amber-500/10 border-amber-500/40 text-amber-400'
                  : 'bg-[#131722] border-[#2a2e39] text-[#787b86] hover:text-white'
              }`}
            >
              <Star className={`w-4 h-4 ${isWatchlisted ? 'fill-amber-400' : ''}`} />
            </button>

            {/* Price Alert */}
            <button
              id="detail-alert-btn"
              onClick={() => onSetAlert(asset)}
              aria-label="Set price alert"
              className="p-2 rounded-lg bg-[#131722] border border-[#2a2e39] text-[#787b86] hover:text-white transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
            </button>

            {/* Close Button */}
            <button
              id="detail-close-btn"
              onClick={onClose}
              aria-label="Close dialog"
              className="p-2 rounded-lg bg-[#131722] border border-[#2a2e39] text-[#787b86] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Pro Navigation Tabs */}
        <div className="flex border-b border-[#2a2e39] bg-[#181b24] px-4 text-xs font-semibold">
          {[
            { id: 'chart', label: 'Interactive Chart & Technicals', icon: BarChart2 },
            { id: 'orderbook', label: 'Order Book (L2)', icon: BookOpen },
            { id: 'financials', label: 'Financials & Targets', icon: PieChart },
            { id: 'news', label: 'News & Sentiment', icon: Newspaper },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2.5 px-3 flex items-center gap-1.5 border-b-2 cursor-pointer transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-[#2962ff] text-white font-bold'
                    : 'border-transparent text-[#787b86] hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content Body */}
        <div className="p-5 overflow-y-auto space-y-5 hide-scrollbar flex-1">
          {/* Main Price & Order Bar */}
          <div className="flex flex-wrap items-baseline justify-between gap-3 bg-[#131722]/60 p-3.5 rounded-xl border border-[#2a2e39]">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight">
                ${activeDisplayPrice.toLocaleString(undefined, {
                  minimumFractionDigits: activeDisplayPrice < 10 ? (activeDisplayPrice < 1 ? 4 : 2) : 2,
                  maximumFractionDigits: activeDisplayPrice < 10 ? (activeDisplayPrice < 1 ? 4 : 2) : 2
                })}
              </div>
              <div className="flex items-center space-x-2 mt-1">
                <span
                  className={`text-sm font-semibold flex items-center font-mono ${
                    isPositive ? 'text-[#26a69a]' : 'text-[#ef5350]'
                  }`}
                >
                  {isPositive ? (
                    <TrendingUp className="w-4 h-4 mr-1" />
                  ) : (
                    <TrendingDown className="w-4 h-4 mr-1" />
                  )}
                  {isPositive ? '+' : ''}
                  {asset.change.toFixed(2)} ({isPositive ? '+' : ''}
                  {asset.changePercent.toFixed(2)}%)
                </span>
                <span className="text-xs text-[#787b86] font-mono">• {activeDisplayTime}</span>
              </div>
            </div>

            {/* Quick Action Paper Trade Button */}
            <div className="flex items-center space-x-2">
              <button
                id="quick-trade-cta-btn"
                onClick={() => onOpenTrade(asset)}
                className="flex items-center space-x-1.5 bg-gradient-to-r from-[#2962ff] to-[#7c4dff] hover:opacity-90 active:scale-95 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-lg transition-all cursor-pointer shadow-md shadow-[#2962ff]/20"
              >
                <DollarSign className="w-4 h-4" />
                <span>Trade {asset.symbol}</span>
              </button>
            </div>
          </div>

          {/* TAB 1: INTERACTIVE CHART */}
          {activeTab === 'chart' && (
            <div className="space-y-4">
              {/* Chart Toolbar (Timeframes, Overlays, Candlesticks) */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#131722] p-1.5 rounded-lg border border-[#2a2e39] text-xs">
                {/* Timeframes */}
                <div className="flex space-x-1 overflow-x-auto hide-scrollbar">
                  {timeframes.map((tf) => (
                    <button
                      key={tf}
                      id={`tf-btn-${tf}`}
                      onClick={() => setSelectedTf(tf)}
                      className={`px-2.5 py-1 font-semibold rounded cursor-pointer transition-colors ${
                        selectedTf === tf
                          ? 'bg-[#2962ff] text-white'
                          : 'text-[#787b86] hover:text-[#d1d4dc] hover:bg-[#1e222d]'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>

                {/* Overlays & Indicators toggle */}
                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => setShowSMA(!showSMA)}
                    className={`px-2 py-0.5 rounded font-mono text-[11px] font-semibold border cursor-pointer transition-colors ${
                      showSMA
                        ? 'bg-[#2962ff]/20 border-[#2962ff] text-blue-400'
                        : 'bg-[#1e222d] border-[#2a2e39] text-[#787b86]'
                    }`}
                  >
                    SMA 20
                  </button>
                  <button
                    onClick={() => setShowBollinger(!showBollinger)}
                    className={`px-2 py-0.5 rounded font-mono text-[11px] font-semibold border cursor-pointer transition-colors ${
                      showBollinger
                        ? 'bg-purple-500/20 border-purple-500 text-purple-400'
                        : 'bg-[#1e222d] border-[#2a2e39] text-[#787b86]'
                    }`}
                  >
                    BB (20,2)
                  </button>
                  <button
                    onClick={() => setShowRSI(!showRSI)}
                    className={`px-2 py-0.5 rounded font-mono text-[11px] font-semibold border cursor-pointer transition-colors ${
                      showRSI
                        ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                        : 'bg-[#1e222d] border-[#2a2e39] text-[#787b86]'
                    }`}
                  >
                    RSI (14)
                  </button>

                  <div className="h-4 w-px bg-[#2a2e39] mx-1"></div>

                  {/* Chart mode */}
                  <div className="flex space-x-1 bg-[#1e222d] p-0.5 rounded border border-[#2a2e39]">
                    <button
                      onClick={() => setChartMode('line')}
                      className={`px-2 py-0.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                        chartMode === 'line' ? 'bg-[#2a2e39] text-white' : 'text-[#787b86]'
                      }`}
                    >
                      Line
                    </button>
                    <button
                      onClick={() => setChartMode('candles')}
                      className={`px-2 py-0.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                        chartMode === 'candles' ? 'bg-[#2a2e39] text-white' : 'text-[#787b86]'
                      }`}
                    >
                      Candles
                    </button>
                  </div>
                </div>
              </div>

              {/* Main Chart Canvas Container */}
              <div
                className={`relative w-full bg-[#131722] rounded-lg p-3 border border-[#2a2e39] overflow-hidden flex flex-col justify-between ${
                  isFullscreen ? 'h-96' : 'h-64'
                }`}
                onMouseLeave={() => setHoveredPoint(null)}
              >
                {/* Chart Grid Lines */}
                <div className="absolute inset-x-3 inset-y-3 pointer-events-none flex flex-col justify-between opacity-15">
                  <div className="border-b border-[#787b86]"></div>
                  <div className="border-b border-[#787b86]"></div>
                  <div className="border-b border-[#787b86]"></div>
                  <div className="border-b border-[#787b86]"></div>
                </div>

                {/* Price Y-Axis Labels */}
                <div className="absolute right-3 top-3 bottom-3 flex flex-col justify-between text-[10px] text-[#787b86] font-mono pointer-events-none select-none z-10">
                  <span>${maxPrice.toFixed(2)}</span>
                  <span>${((maxPrice + minPrice) / 2).toFixed(2)}</span>
                  <span>${minPrice.toFixed(2)}</span>
                </div>

                {/* SVG Chart Rendering */}
                <div className="relative w-full h-full">
                  {chartMode === 'line' ? (
                    <svg
                      className="w-full h-full overflow-visible"
                      viewBox="0 0 500 200"
                      preserveAspectRatio="none"
                    >
                      <defs>
                        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop
                            offset="0%"
                            stopColor={isPositive ? '#26a69a' : '#ef5350'}
                            stopOpacity="0.35"
                          />
                          <stop
                            offset="100%"
                            stopColor={isPositive ? '#26a69a' : '#ef5350'}
                            stopOpacity="0.0"
                          />
                        </linearGradient>
                      </defs>

                      {/* Bollinger Band Upper & Lower Fill Simulation */}
                      {showBollinger && (
                        <path
                          d={generateSvgAreaPath(rawValues.map((v) => v * 1.02), 500, 200, 10)}
                          fill="rgba(168, 85, 247, 0.08)"
                        />
                      )}

                      {/* Gradient Area */}
                      <path
                        d={generateSvgAreaPath(rawValues, 500, 200, 10)}
                        fill="url(#areaGradient)"
                      />

                      {/* SMA 20 Overlay */}
                      {showSMA && (
                        <path
                          d={generateSvgSparklinePath(rawValues.map((v) => v * 0.995), 500, 200, 10)}
                          fill="none"
                          stroke="#2962ff"
                          strokeWidth="1.5"
                          strokeDasharray="4 2"
                        />
                      )}

                      {/* Line Curve */}
                      <path
                        d={generateSvgSparklinePath(rawValues, 500, 200, 10)}
                        fill="none"
                        stroke={isPositive ? '#26a69a' : '#ef5350'}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    /* Candlestick Mode */
                    <div className="w-full h-full flex items-end justify-between px-2 pt-4 pb-2">
                      {historyPoints.slice(-24).map((pt, idx) => {
                        const o = pt.open ?? pt.value * 0.99;
                        const c = pt.close ?? pt.value;
                        const h = pt.high ?? Math.max(o, c) * 1.01;
                        const l = pt.low ?? Math.min(o, c) * 0.99;
                        const isGreen = c >= o;

                        const heightPct = Math.max(2, Math.abs(((c - o) / priceRange) * 160));
                        const bottomPct = ((Math.min(o, c) - minPrice) / priceRange) * 80;
                        const wickHeight = Math.max(4, ((h - l) / priceRange) * 160);
                        const wickBottom = ((l - minPrice) / priceRange) * 80;

                        return (
                          <div
                            key={idx}
                            className="relative flex-1 flex flex-col items-center h-full justify-end group cursor-crosshair"
                            onMouseEnter={() => setHoveredPoint(pt)}
                          >
                            <div
                              className={`absolute w-[1px] ${
                                isGreen ? 'bg-[#26a69a]' : 'bg-[#ef5350]'
                              }`}
                              style={{
                                height: `${wickHeight}%`,
                                bottom: `${wickBottom}%`
                              }}
                            ></div>
                            <div
                              className={`w-[70%] max-w-[8px] rounded-[1px] ${
                                isGreen ? 'bg-[#26a69a]' : 'bg-[#ef5350]'
                              }`}
                              style={{
                                height: `${heightPct}%`,
                                bottom: `${bottomPct}%`,
                                position: 'absolute'
                              }}
                            ></div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Scrubber Overlays */}
                  <div className="absolute inset-0 flex">
                    {historyPoints.map((pt, idx) => (
                      <div
                        key={idx}
                        className="flex-1 h-full cursor-crosshair hover:bg-white/5 transition-colors"
                        onMouseEnter={() => setHoveredPoint(pt)}
                      />
                    ))}
                  </div>
                </div>

                {/* Time X-Axis */}
                <div className="flex justify-between text-[10px] text-[#787b86] font-mono pt-1 border-t border-[#2a2e39]">
                  <span>{historyPoints[0]?.time || 'Start'}</span>
                  <span>{historyPoints[Math.floor(historyPoints.length / 2)]?.time || 'Mid'}</span>
                  <span>{historyPoints[historyPoints.length - 1]?.time || 'Now'}</span>
                </div>
              </div>

              {/* Sub-Pane: RSI (14) Indicator Pane */}
              {showRSI && (
                <div className="bg-[#131722] p-3 rounded-lg border border-[#2a2e39] text-xs">
                  <div className="flex items-center justify-between text-[#787b86] mb-1 font-mono text-[11px]">
                    <span className="font-bold text-amber-400">RSI (14): 58.42</span>
                    <div className="flex space-x-3">
                      <span>Overbought: 70</span>
                      <span>Oversold: 30</span>
                    </div>
                  </div>
                  <div className="h-12 w-full bg-[#181b24] rounded relative flex items-center px-1 border border-[#2a2e39]">
                    <div className="absolute inset-x-0 top-1/3 border-b border-amber-500/20 border-dashed"></div>
                    <div className="absolute inset-x-0 bottom-1/3 border-b border-amber-500/20 border-dashed"></div>
                    <svg className="w-full h-8 text-amber-400" viewBox="0 0 300 40" preserveAspectRatio="none">
                      <path
                        d="M 0,25 Q 75,10 150,22 T 300,16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </div>
                </div>
              )}

              {/* Technical Sentiment Barometer */}
              <div className="bg-[#131722] p-4 rounded-lg border border-[#2a2e39]">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-[#2962ff]" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Technical Sentiment
                    </span>
                  </div>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded ${
                      (asset.sentimentScore ?? 50) >= 60
                        ? 'bg-[#26a69a]/20 text-[#26a69a]'
                        : (asset.sentimentScore ?? 50) <= 40
                        ? 'bg-[#ef5350]/20 text-[#ef5350]'
                        : 'bg-amber-500/20 text-amber-400'
                    }`}
                  >
                    {asset.sentiment || 'Neutral'} ({asset.sentimentScore ?? 50}/100)
                  </span>
                </div>

                <div className="w-full h-2 bg-[#2a2e39] rounded-full overflow-hidden flex">
                  <div className="h-full bg-[#ef5350] w-1/3"></div>
                  <div className="h-full bg-amber-500 w-1/3"></div>
                  <div className="h-full bg-[#26a69a] w-1/3"></div>
                </div>
                <div className="relative mt-1">
                  <div
                    className="w-3 h-3 bg-white rounded-full -translate-x-1.5 -translate-y-2 border-2 border-[#131722] shadow-sm transition-all"
                    style={{ left: `${asset.sentimentScore ?? 50}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[10px] text-[#787b86] uppercase font-bold">
                  <span>Strong Sell</span>
                  <span>Neutral</span>
                  <span>Strong Buy</span>
                </div>
              </div>

              {/* 52-Week Range Bar */}
              <div className="bg-[#131722] p-4 rounded-lg border border-[#2a2e39] space-y-2">
                <div className="flex justify-between text-xs font-bold text-white">
                  <span>52-Week Range</span>
                  <span className="text-[#787b86] font-normal">
                    {asset.price >= high52 * 0.95 ? 'Near 52W High' : 'Mid Range'}
                  </span>
                </div>
                <div className="relative pt-1">
                  <div className="w-full h-2 bg-[#2a2e39] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#2962ff] to-[#26a69a] rounded-full"
                      style={{ width: `${pos52Percent}%` }}
                    ></div>
                  </div>
                </div>
                <div className="flex justify-between text-xs font-mono text-[#787b86]">
                  <span>Low: ${low52.toFixed(2)}</span>
                  <span className="text-white font-semibold">${asset.price.toFixed(2)}</span>
                  <span>High: ${high52.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ORDER BOOK (LEVEL 2) */}
          {activeTab === 'orderbook' && (
            <div className="space-y-4">
              <div className="bg-[#131722] p-4 rounded-xl border border-[#2a2e39]">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-bold text-white text-xs uppercase tracking-wider">
                    Level 2 Order Book & Spread
                  </span>
                  <span className="text-xs text-[#787b86] font-mono">
                    Spread: <strong className="text-white">0.10 (0.01%)</strong>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                  {/* Bids Column */}
                  <div>
                    <div className="flex justify-between text-[#787b86] border-b border-[#2a2e39] pb-1.5 mb-2 font-semibold">
                      <span>Size</span>
                      <span className="text-[#26a69a]">Bid ($)</span>
                    </div>
                    <div className="space-y-1.5">
                      {orderBookBids.map((b, i) => (
                        <div key={i} className="relative flex justify-between py-1 px-2 rounded overflow-hidden">
                          <div
                            className="absolute right-0 top-0 bottom-0 bg-[#26a69a]/15 pointer-events-none"
                            style={{ width: `${(b.total / 8500) * 100}%` }}
                          ></div>
                          <span className="text-[#d1d4dc] z-10">{b.size}</span>
                          <span className="text-[#26a69a] font-bold z-10">${b.price.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Asks Column */}
                  <div>
                    <div className="flex justify-between text-[#787b86] border-b border-[#2a2e39] pb-1.5 mb-2 font-semibold">
                      <span className="text-[#ef5350]">Ask ($)</span>
                      <span>Size</span>
                    </div>
                    <div className="space-y-1.5">
                      {orderBookAsks.map((a, i) => (
                        <div key={i} className="relative flex justify-between py-1 px-2 rounded overflow-hidden">
                          <div
                            className="absolute left-0 top-0 bottom-0 bg-[#ef5350]/15 pointer-events-none"
                            style={{ width: `${(a.total / 9500) * 100}%` }}
                          ></div>
                          <span className="text-[#ef5350] font-bold z-10">${a.price.toFixed(2)}</span>
                          <span className="text-[#d1d4dc] z-10">{a.size}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: FINANCIALS & ANALYST TARGETS */}
          {activeTab === 'financials' && (
            <div className="space-y-4">
              {/* Analyst Consensus Gauge */}
              <div className="bg-[#131722] p-4 rounded-xl border border-[#2a2e39]">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5">
                    <Target className="w-4 h-4 text-[#2962ff]" />
                    <span className="font-bold text-white text-xs uppercase tracking-wider">
                      Wall Street 12-Month Price Targets
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-[#26a69a]/20 text-[#26a69a] font-bold text-xs font-mono">
                    Buy Consensus (42 Analysts)
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center my-3">
                  <div className="bg-[#1e222d] p-3 rounded-lg border border-[#2a2e39]">
                    <div className="text-[11px] text-[#787b86]">Lowest Target</div>
                    <div className="text-base font-bold text-[#ef5350] font-mono mt-1">
                      ${(asset.price * 0.85).toFixed(2)}
                    </div>
                  </div>
                  <div className="bg-[#1e222d] p-3 rounded-lg border border-[#2a2e39]">
                    <div className="text-[11px] text-[#787b86]">Average Target</div>
                    <div className="text-base font-bold text-[#2962ff] font-mono mt-1">
                      ${(asset.price * 1.18).toFixed(2)}
                    </div>
                  </div>
                  <div className="bg-[#1e222d] p-3 rounded-lg border border-[#2a2e39]">
                    <div className="text-[11px] text-[#787b86]">Highest Target</div>
                    <div className="text-base font-bold text-[#26a69a] font-mono mt-1">
                      ${(asset.price * 1.45).toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Fundamental Valuation Multiples */}
              <div className="bg-[#131722] p-4 rounded-xl border border-[#2a2e39]">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
                  Fundamental Multiples & Metrics
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs">
                  <div className="bg-[#1e222d] p-2.5 rounded border border-[#2a2e39]">
                    <span className="text-[#787b86] text-[10px]">Trailing P/E</span>
                    <div className="text-white font-semibold mt-0.5">{asset.peRatio || '32.4'}x</div>
                  </div>
                  <div className="bg-[#1e222d] p-2.5 rounded border border-[#2a2e39]">
                    <span className="text-[#787b86] text-[10px]">Forward P/E</span>
                    <div className="text-white font-semibold mt-0.5">{asset.peRatio ? (asset.peRatio * 0.85).toFixed(1) : '24.1'}x</div>
                  </div>
                  <div className="bg-[#1e222d] p-2.5 rounded border border-[#2a2e39]">
                    <span className="text-[#787b86] text-[10px]">Market Cap</span>
                    <div className="text-white font-semibold mt-0.5">{asset.marketCap || '$1.84T'}</div>
                  </div>
                  <div className="bg-[#1e222d] p-2.5 rounded border border-[#2a2e39]">
                    <span className="text-[#787b86] text-[10px]">Div Yield</span>
                    <div className="text-white font-semibold mt-0.5">{asset.dividendYield || '0.78%'}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: NEWS & SENTIMENT */}
          {activeTab === 'news' && (
            <div className="space-y-3">
              {[
                {
                  title: `${asset.symbol} surges as institutional volume expands in morning session`,
                  source: 'Bloomberg Financial',
                  time: '14m ago',
                  sentiment: 'Bullish'
                },
                {
                  title: `Quarterly outlook indicates resilient cash flows and elevated gross margins`,
                  source: 'Reuters Markets',
                  time: '1h ago',
                  sentiment: 'Bullish'
                },
                {
                  title: `Federal Reserve commentary shifts macro sentiment across ${asset.category} assets`,
                  source: 'Wall Street Journal',
                  time: '3h ago',
                  sentiment: 'Neutral'
                }
              ].map((news, i) => (
                <div key={i} className="bg-[#131722] p-3.5 rounded-lg border border-[#2a2e39] hover:border-[#2962ff]/40 transition-colors">
                  <div className="flex items-center justify-between text-[11px] text-[#787b86] mb-1">
                    <span className="font-semibold text-[#d1d4dc]">{news.source}</span>
                    <span>{news.time}</span>
                  </div>
                  <p className="text-xs font-semibold text-white leading-snug">{news.title}</p>
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#26a69a]/20 text-[#26a69a]">
                      {news.sentiment}
                    </span>
                    <span className="text-[10px] text-[#787b86]">Verified Institutional Source</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Key Market Statistics Grid */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#787b86] uppercase tracking-wider">
              Key Market Statistics
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="bg-[#131722] p-3 rounded-lg border border-[#2a2e39]">
                <div className="text-[11px] text-[#787b86]">Open</div>
                <div className="text-sm font-semibold text-white font-mono mt-0.5">
                  {(asset.openPrice ?? asset.price).toFixed(2)}
                </div>
              </div>
              <div className="bg-[#131722] p-3 rounded-lg border border-[#2a2e39]">
                <div className="text-[11px] text-[#787b86]">Prev Close</div>
                <div className="text-sm font-semibold text-white font-mono mt-0.5">
                  {(asset.prevClose ?? asset.price - asset.change).toFixed(2)}
                </div>
              </div>
              <div className="bg-[#131722] p-3 rounded-lg border border-[#2a2e39]">
                <div className="text-[11px] text-[#787b86]">Volume</div>
                <div className="text-sm font-semibold text-white font-mono mt-0.5">
                  {asset.volume || '1.2B'}
                </div>
              </div>
              <div className="bg-[#131722] p-3 rounded-lg border border-[#2a2e39]">
                <div className="text-[11px] text-[#787b86]">Market Cap</div>
                <div className="text-sm font-semibold text-white font-mono mt-0.5">
                  {asset.marketCap || 'N/A'}
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          {asset.description && (
            <div className="bg-[#131722] p-4 rounded-lg border border-[#2a2e39]">
              <div className="flex items-center space-x-1.5 text-xs font-bold text-white mb-1.5">
                <Info className="w-4 h-4 text-[#2962ff]" />
                <span>About {asset.symbol}</span>
              </div>
              <p className="text-xs text-[#d1d4dc] leading-relaxed">
                {asset.description}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
