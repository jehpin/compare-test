import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ChevronDown, Bell, CheckCircle2, Grid, Table, Layers, Sparkles, Calendar } from 'lucide-react';
import { MarketAsset, AssetCategory, UserAlert } from './types';
import { ALL_ASSETS, REGIONS, US_FLAG_URL, NVIDIA_LOGO_URL } from './data/marketData';
import { Header } from './components/Header';
import { LiveTickerTape } from './components/LiveTickerTape';
import { MarketBreadthWidget } from './components/MarketBreadthWidget';
import { NavigationTabs } from './components/NavigationTabs';
import { FeaturedCarousel } from './components/FeaturedCarousel';
import { SectionRow } from './components/SectionRow';
import { ProScreenerTable } from './components/ProScreenerTable';
import { MultiChartTerminal } from './components/MultiChartTerminal';
import { EconomicCalendarModal } from './components/EconomicCalendarModal';
import { MarketDetailModal } from './components/MarketDetailModal';
import { RegionSelectorModal } from './components/RegionSelectorModal';
import { SearchModal } from './components/SearchModal';
import { SidebarDrawer } from './components/SidebarDrawer';
import { GetStartedModal } from './components/GetStartedModal';
import { QuickTradeModal } from './components/QuickTradeModal';
import { AlertsModal } from './components/AlertsModal';
import { HeatmapView } from './components/HeatmapView';
import { playTickSound } from './utils/sound';

interface UserState {
  name: string;
  balance: number;
  portfolio: Record<string, { qty: number; avgPrice: number }>;
}

export default function App() {
  // --- Core State ---
  const [assets, setAssets] = useState<MarketAsset[]>(() => {
    const saved = localStorage.getItem('tv_market_assets');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return ALL_ASSETS;
      }
    }
    return ALL_ASSETS;
  });

  const [activeCategory, setActiveCategory] = useState<AssetCategory>('indices');
  const [selectedRegionId, setSelectedRegionId] = useState<string>('all');
  const [flashingAssetIds, setFlashingAssetIds] = useState<Record<string, 'up' | 'down'>>({});
  const [viewMode, setViewMode] = useState<'cards' | 'screener' | 'multichart'>('cards');

  // --- Watchlist State ---
  const [watchlistIds, setWatchlistIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('tv_watchlist');
    return saved ? JSON.parse(saved) : ['sp500', 'nasdaq100', 'nvda', 'aapl', 'btcusd'];
  });

  // --- User / Paper Trading State ---
  const [user, setUser] = useState<UserState | null>(() => {
    const saved = localStorage.getItem('tv_user_trader');
    return saved ? JSON.parse(saved) : null;
  });

  // --- Alerts State ---
  const [alerts, setAlerts] = useState<UserAlert[]>(() => {
    const saved = localStorage.getItem('tv_alerts');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeAlertToast, setActiveAlertToast] = useState<string | null>(null);

  // --- Preferences ---
  const [isLiveUpdating, setIsLiveUpdating] = useState<boolean>(true);
  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(false);

  // --- Modal Open States ---
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isRegionModalOpen, setIsRegionModalOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isHeatmapOpen, setIsHeatmapOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  // Active item in detail modal
  const [selectedAsset, setSelectedAsset] = useState<MarketAsset | null>(null);
  // Active item in quick trade modal
  const [tradeAsset, setTradeAsset] = useState<MarketAsset | null>(null);
  // Active item in alert modal
  const [alertAsset, setAlertAsset] = useState<MarketAsset | null>(null);

  // --- Keyboard Shortcuts (⌘K for search, 1/2/3 for view modes) ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // --- Save to LocalStorage ---
  useEffect(() => {
    localStorage.setItem('tv_watchlist', JSON.stringify(watchlistIds));
  }, [watchlistIds]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('tv_user_trader', JSON.stringify(user));
    } else {
      localStorage.removeItem('tv_user_trader');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('tv_alerts', JSON.stringify(alerts));
  }, [alerts]);

  // --- Real-time Price Simulation ---
  useEffect(() => {
    if (!isLiveUpdating) return;

    const interval = setInterval(() => {
      setAssets((prevAssets) => {
        // Pick 1-3 random assets to tick
        const countToUpdate = Math.floor(Math.random() * 2) + 1;
        const newFlashing: Record<string, 'up' | 'down'> = {};
        const updated = [...prevAssets];

        for (let i = 0; i < countToUpdate; i++) {
          const randIdx = Math.floor(Math.random() * updated.length);
          const asset = updated[randIdx];

          // Small random percent delta between -0.15% and +0.15%
          const deltaPct = (Math.random() - 0.49) * 0.003;
          const oldPrice = asset.price;
          const priceChange = oldPrice * deltaPct;
          const newPrice = Math.max(0.01, oldPrice + priceChange);
          const isUp = newPrice >= oldPrice;

          const updatedSparkline = [...asset.sparkline.slice(1), asset.sparkline[asset.sparkline.length - 1] + (isUp ? 1 : -1)];

          newFlashing[asset.id] = isUp ? 'up' : 'down';

          if (isSoundEnabled && i === 0) {
            playTickSound(isUp);
          }

          // Check alerts
          alerts.forEach((al) => {
            if (al.symbol === asset.symbol && al.active) {
              if (
                (al.condition === 'above' && newPrice >= al.targetPrice && oldPrice < al.targetPrice) ||
                (al.condition === 'below' && newPrice <= al.targetPrice && oldPrice > al.targetPrice)
              ) {
                setActiveAlertToast(`🔔 Alert Triggered: ${asset.symbol} is now $${newPrice.toFixed(2)} (${al.condition} $${al.targetPrice})`);
                setTimeout(() => setActiveAlertToast(null), 4000);
              }
            }
          });

          updated[randIdx] = {
            ...asset,
            price: Number(newPrice.toFixed(asset.price < 10 ? 4 : 2)),
            change: Number((asset.change + priceChange).toFixed(2)),
            changePercent: Number((asset.changePercent + deltaPct * 100).toFixed(2)),
            sparkline: updatedSparkline
          };
        }

        setFlashingAssetIds(newFlashing);
        setTimeout(() => setFlashingAssetIds({}), 900);

        return updated;
      });
    }, 2500);

    return () => clearInterval(interval);
  }, [isLiveUpdating, isSoundEnabled, alerts]);

  // --- Handlers ---
  const handleToggleWatchlist = useCallback((assetId: string) => {
    setWatchlistIds((prev) =>
      prev.includes(assetId) ? prev.filter((id) => id !== assetId) : [...prev, assetId]
    );
  }, []);

  const handleExecuteTrade = useCallback(
    (assetId: string, side: 'buy' | 'sell', qty: number, price: number) => {
      if (!user) return;
      const tradeVal = qty * price;

      setUser((prevUser) => {
        if (!prevUser) return null;
        const curPort = { ...prevUser.portfolio };
        const existing = curPort[assetId] || { qty: 0, avgPrice: price };

        if (side === 'buy') {
          const totalExistingCost = existing.qty * existing.avgPrice;
          const newTotalQty = existing.qty + qty;
          const newAvgPrice = (totalExistingCost + tradeVal) / newTotalQty;

          curPort[assetId] = {
            qty: newTotalQty,
            avgPrice: newAvgPrice
          };

          return {
            ...prevUser,
            balance: prevUser.balance - tradeVal,
            portfolio: curPort
          };
        } else {
          // Sell
          const newQty = Math.max(0, existing.qty - qty);
          if (newQty === 0) {
            delete curPort[assetId];
          } else {
            curPort[assetId] = {
              ...existing,
              qty: newQty
            };
          }

          return {
            ...prevUser,
            balance: prevUser.balance + tradeVal,
            portfolio: curPort
          };
        }
      });
    },
    [user]
  );

  const handleAddAlert = useCallback((symbol: string, targetPrice: number, condition: 'above' | 'below') => {
    const newAlert: UserAlert = {
      id: `alert-${Date.now()}`,
      symbol,
      targetPrice,
      condition,
      createdAt: new Date().toLocaleTimeString(),
      active: true
    };
    setAlerts((prev) => [...prev, newAlert]);
  }, []);

  const handleRemoveAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  // --- Filtered Data Collections ---
  const currentRegion = REGIONS.find((r) => r.id === selectedRegionId) || REGIONS[0];

  // Top featured carousel assets based on active category
  const featuredAssets = useMemo(() => {
    if (activeCategory === 'indices') {
      return assets.filter((a) => ['sp500', 'nasdaq100', 'dow30', 'russell2000'].includes(a.id));
    }
    if (activeCategory === 'futures') {
      return assets.filter((a) => a.category === 'futures');
    }
    if (activeCategory === 'forex') {
      return assets.filter((a) => a.category === 'forex');
    }
    if (activeCategory === 'crypto') {
      return assets.filter((a) => a.category === 'crypto');
    }
    if (activeCategory === 'bonds') {
      return assets.filter((a) => a.category === 'bonds');
    }
    return assets.slice(0, 4);
  }, [assets, activeCategory]);

  // World indices list
  const worldIndices = useMemo(() => {
    return assets.filter((a) => ['ni225', 'ukx', 'dax', 'cac40', 'hsi'].includes(a.id));
  }, [assets]);

  // US Stocks list
  const usStocks = useMemo(() => {
    return assets.filter((a) => ['nvda', 'aapl', 'msft', 'tsla', 'googl', 'amzn'].includes(a.id));
  }, [assets]);

  // Futures list
  const futuresItems = useMemo(() => {
    return assets.filter((a) => a.category === 'futures');
  }, [assets]);

  // Forex list
  const forexItems = useMemo(() => {
    return assets.filter((a) => a.category === 'forex');
  }, [assets]);

  // Crypto list
  const cryptoItems = useMemo(() => {
    return assets.filter((a) => a.category === 'crypto');
  }, [assets]);

  // Bonds list
  const bondsItems = useMemo(() => {
    return assets.filter((a) => a.category === 'bonds');
  }, [assets]);

  return (
    <div className="min-h-screen bg-[#131722] text-[#d1d4dc] antialiased flex flex-col selection:bg-[#2962ff]/30 selection:text-white">
      {/* 1. Top Real-time Benchmark Ticker Tape */}
      <LiveTickerTape
        assets={assets}
        onSelectAsset={(asset) => setSelectedAsset(asset)}
        flashingAssetIds={flashingAssetIds}
        isSoundEnabled={isSoundEnabled}
        onToggleSound={() => setIsSoundEnabled(!isSoundEnabled)}
      />

      {/* 2. Header */}
      <Header
        onOpenMenu={() => setIsMenuOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenCalendar={() => setIsCalendarOpen(true)}
        onOpenHeatmap={() => setIsHeatmapOpen(true)}
        isLiveUpdating={isLiveUpdating}
        onToggleLive={() => setIsLiveUpdating(!isLiveUpdating)}
        isSoundEnabled={isSoundEnabled}
        onToggleSound={() => setIsSoundEnabled(!isSoundEnabled)}
        viewMode={viewMode}
        onSelectViewMode={(mode) => setViewMode(mode)}
        user={user}
      />

      {/* Main App Body */}
      <main className="flex-1 pb-16">
        {/* Title Section with Dropdown Trigger & Mobile View Switcher */}
        <section className="px-4 pt-5 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            id="region-dropdown-trigger"
            onClick={() => setIsRegionModalOpen(true)}
            className="flex items-center space-x-1.5 text-left group focus:outline-none cursor-pointer"
          >
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight group-hover:text-gray-200 transition-colors">
              {currentRegion.label}
            </h1>
            <ChevronDown className="w-6 h-6 text-[#787b86] group-hover:text-white group-hover:translate-y-0.5 transition-all" />
          </button>

          {/* Mobile View Switcher */}
          <div className="flex md:hidden items-center space-x-1 bg-[#181b24] p-1 rounded-lg border border-[#2a2e39] text-xs self-start">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                viewMode === 'cards' ? 'bg-[#2962ff] text-white' : 'text-[#787b86]'
              }`}
            >
              Cards
            </button>
            <button
              onClick={() => setViewMode('screener')}
              className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                viewMode === 'screener' ? 'bg-[#2962ff] text-white' : 'text-[#787b86]'
              }`}
            >
              Screener
            </button>
            <button
              onClick={() => setViewMode('multichart')}
              className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                viewMode === 'multichart' ? 'bg-[#2962ff] text-white' : 'text-[#787b86]'
              }`}
            >
              Multi-Chart
            </button>
          </div>
        </section>

        {/* Pro Market Breadth & Global Clocks Barometer */}
        <MarketBreadthWidget assets={assets} />

        {/* VIEW MODE 1: PRO SCREENER TABLE */}
        {viewMode === 'screener' && (
          <ProScreenerTable
            assets={assets}
            onSelectAsset={(asset) => setSelectedAsset(asset)}
            onOpenTrade={(asset) => setTradeAsset(asset)}
            onSetAlert={(asset) => setAlertAsset(asset)}
            watchlistIds={watchlistIds}
            onToggleWatchlist={handleToggleWatchlist}
            flashingAssetIds={flashingAssetIds}
          />
        )}

        {/* VIEW MODE 2: MULTI-CHART MATRIX */}
        {viewMode === 'multichart' && (
          <MultiChartTerminal
            assets={assets}
            onSelectAsset={(asset) => setSelectedAsset(asset)}
            flashingAssetIds={flashingAssetIds}
          />
        )}

        {/* VIEW MODE 3: STANDARD CARDS & SECTIONS */}
        {viewMode === 'cards' && (
          <>
            {/* Navigation Category Tabs */}
            <NavigationTabs
              activeCategory={activeCategory}
              onSelectCategory={(cat) => setActiveCategory(cat)}
            />

            <div className="pt-4">
              {/* Top Featured Cards (S&P 500, Nasdaq 100, etc.) */}
              <FeaturedCarousel
                assets={featuredAssets}
                onSelectAsset={(asset) => setSelectedAsset(asset)}
                flashingAssetIds={flashingAssetIds}
              />

              {/* Dynamic Content Sections based on category */}
              {activeCategory === 'indices' && (
                <>
                  {/* World Indices Section */}
                  <SectionRow
                    id="world-indices"
                    title="World indices"
                    items={worldIndices}
                    onSelectAsset={(asset) => setSelectedAsset(asset)}
                    onViewCategory={() => setActiveCategory('indices')}
                    flashingAssetIds={flashingAssetIds}
                  />

                  {/* US Stocks Section (with US Flag) */}
                  <SectionRow
                    id="us-stocks"
                    title="US stocks"
                    flagUrl={US_FLAG_URL}
                    items={usStocks}
                    onSelectAsset={(asset) => setSelectedAsset(asset)}
                    onViewCategory={() => setActiveCategory('stocks')}
                    flashingAssetIds={flashingAssetIds}
                  />

                  {/* Crypto Section */}
                  <SectionRow
                    id="crypto-overview"
                    title="Crypto"
                    items={cryptoItems}
                    onSelectAsset={(asset) => setSelectedAsset(asset)}
                    onViewCategory={() => setActiveCategory('crypto')}
                    flashingAssetIds={flashingAssetIds}
                  />
                </>
              )}

              {activeCategory === 'futures' && (
                <>
                  <SectionRow
                    id="futures-all"
                    title="Commodities & Energy Futures"
                    items={futuresItems}
                    onSelectAsset={(asset) => setSelectedAsset(asset)}
                    flashingAssetIds={flashingAssetIds}
                  />
                  <SectionRow
                    id="us-stocks-sub"
                    title="US stocks"
                    flagUrl={US_FLAG_URL}
                    items={usStocks}
                    onSelectAsset={(asset) => setSelectedAsset(asset)}
                    flashingAssetIds={flashingAssetIds}
                  />
                </>
              )}

              {activeCategory === 'forex' && (
                <>
                  <SectionRow
                    id="forex-all"
                    title="Major Currency Pairs"
                    items={forexItems}
                    onSelectAsset={(asset) => setSelectedAsset(asset)}
                    flashingAssetIds={flashingAssetIds}
                  />
                  <SectionRow
                    id="bonds-sub"
                    title="Sovereign Bond Yields"
                    items={bondsItems}
                    onSelectAsset={(asset) => setSelectedAsset(asset)}
                    flashingAssetIds={flashingAssetIds}
                  />
                </>
              )}

              {activeCategory === 'crypto' && (
                <>
                  <SectionRow
                    id="crypto-all"
                    title="Digital Assets & Tokens"
                    items={cryptoItems}
                    onSelectAsset={(asset) => setSelectedAsset(asset)}
                    flashingAssetIds={flashingAssetIds}
                  />
                  <SectionRow
                    id="world-indices-sub"
                    title="World indices"
                    items={worldIndices}
                    onSelectAsset={(asset) => setSelectedAsset(asset)}
                    flashingAssetIds={flashingAssetIds}
                  />
                </>
              )}

              {activeCategory === 'bonds' && (
                <>
                  <SectionRow
                    id="bonds-all"
                    title="Government Bond Yields"
                    items={bondsItems}
                    onSelectAsset={(asset) => setSelectedAsset(asset)}
                    flashingAssetIds={flashingAssetIds}
                  />
                  <SectionRow
                    id="world-indices-bonds"
                    title="World indices"
                    items={worldIndices}
                    onSelectAsset={(asset) => setSelectedAsset(asset)}
                    flashingAssetIds={flashingAssetIds}
                  />
                </>
              )}

              {activeCategory === 'stocks' && (
                <>
                  <SectionRow
                    id="us-stocks-main"
                    title="US stocks"
                    flagUrl={US_FLAG_URL}
                    items={usStocks}
                    onSelectAsset={(asset) => setSelectedAsset(asset)}
                    flashingAssetIds={flashingAssetIds}
                  />
                  <SectionRow
                    id="world-indices-stock"
                    title="World indices"
                    items={worldIndices}
                    onSelectAsset={(asset) => setSelectedAsset(asset)}
                    flashingAssetIds={flashingAssetIds}
                  />
                </>
              )}
            </div>
          </>
        )}
      </main>

      {/* Floating Price Alert Toast */}
      {activeAlertToast && (
        <div className="fixed bottom-4 right-4 z-50 bg-[#1e222d] border border-[#26a69a] text-white px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-3 animate-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="w-5 h-5 text-[#26a69a] shrink-0" />
          <span className="text-xs font-semibold">{activeAlertToast}</span>
        </div>
      )}

      {/* --- MODALS & DRAWERS --- */}

      {/* 1. Market Detail View Modal */}
      <MarketDetailModal
        asset={selectedAsset}
        onClose={() => setSelectedAsset(null)}
        isWatchlisted={selectedAsset ? watchlistIds.includes(selectedAsset.id) : false}
        onToggleWatchlist={handleToggleWatchlist}
        onOpenTrade={(asset) => setTradeAsset(asset)}
        onSetAlert={(asset) => setAlertAsset(asset)}
      />

      {/* 2. Region Selector Dropdown */}
      <RegionSelectorModal
        isOpen={isRegionModalOpen}
        onClose={() => setIsRegionModalOpen(false)}
        selectedRegionId={selectedRegionId}
        onSelectRegion={(id) => setSelectedRegionId(id)}
      />

      {/* 3. Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        assets={assets}
        onSelectAsset={(asset) => setSelectedAsset(asset)}
      />

      {/* 4. Sidebar Drawer */}
      <SidebarDrawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        watchlistIds={watchlistIds}
        allAssets={assets}
        onSelectAsset={(asset) => setSelectedAsset(asset)}
        onToggleWatchlist={handleToggleWatchlist}
        user={user}
        onLogout={() => setUser(null)}
        onOpenAuth={() => setIsAuthOpen(true)}
        isSoundEnabled={isSoundEnabled}
        onToggleSound={() => setIsSoundEnabled(!isSoundEnabled)}
        isLiveUpdating={isLiveUpdating}
        onToggleLive={() => setIsLiveUpdating(!isLiveUpdating)}
        onOpenHeatmap={() => setIsHeatmapOpen(true)}
        alerts={alerts}
        onRemoveAlert={handleRemoveAlert}
      />

      {/* 5. Get Started / Sign In Modal */}
      <GetStartedModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLogin={(loggedInUser) => setUser(loggedInUser)}
      />

      {/* 6. Quick Paper Trade Modal */}
      <QuickTradeModal
        asset={tradeAsset}
        onClose={() => setTradeAsset(null)}
        user={user}
        onExecuteTrade={handleExecuteTrade}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* 7. Price Alerts Modal */}
      <AlertsModal
        asset={alertAsset}
        onClose={() => setAlertAsset(null)}
        onAddAlert={handleAddAlert}
      />

      {/* 8. Heatmap Modal */}
      <HeatmapView
        isOpen={isHeatmapOpen}
        onClose={() => setIsHeatmapOpen(false)}
        assets={assets}
        onSelectAsset={(asset) => setSelectedAsset(asset)}
      />

      {/* 9. Economic Calendar Modal */}
      <EconomicCalendarModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
      />
    </div>
  );
}
