import React, { useState } from 'react';
import {
  X,
  Star,
  Newspaper,
  Grid,
  Bell,
  Sliders,
  DollarSign,
  TrendingUp,
  Volume2,
  VolumeX,
  Zap,
  LogOut,
  User
} from 'lucide-react';
import { MarketAsset, NewsItem, UserAlert } from '../types';
import { NEWS_ITEMS } from '../data/marketData';

interface SidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  watchlistIds: string[];
  allAssets: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
  onToggleWatchlist: (id: string) => void;
  user: { name: string; balance: number; portfolio: Record<string, { qty: number; avgPrice: number }> } | null;
  onLogout: () => void;
  onOpenAuth: () => void;
  isSoundEnabled: boolean;
  onToggleSound: () => void;
  isLiveUpdating: boolean;
  onToggleLive: () => void;
  onOpenHeatmap: () => void;
  alerts: UserAlert[];
  onRemoveAlert: (id: string) => void;
}

type DrawerTab = 'watchlist' | 'news' | 'portfolio' | 'alerts' | 'settings';

export const SidebarDrawer: React.FC<SidebarDrawerProps> = ({
  isOpen,
  onClose,
  watchlistIds,
  allAssets,
  onSelectAsset,
  onToggleWatchlist,
  user,
  onLogout,
  onOpenAuth,
  isSoundEnabled,
  onToggleSound,
  isLiveUpdating,
  onToggleLive,
  onOpenHeatmap,
  alerts,
  onRemoveAlert
}) => {
  const [activeTab, setActiveTab] = useState<DrawerTab>('watchlist');

  if (!isOpen) return null;

  const watchlistedAssets = allAssets.filter((a) => watchlistIds.includes(a.id));

  // Portfolio assets
  const portfolioList = user
    ? Object.entries(user.portfolio).map(([assetId, pos]: [string, { qty: number; avgPrice: number }]) => {
        const asset = allAssets.find((a) => a.id === assetId);
        const currentPrice = asset ? asset.price : pos.avgPrice;
        const totalVal = pos.qty * currentPrice;
        const costBasis = pos.qty * pos.avgPrice;
        const pnl = totalVal - costBasis;
        const pnlPercent = costBasis > 0 ? (pnl / costBasis) * 100 : 0;
        return {
          asset,
          symbol: asset?.symbol || assetId,
          qty: pos.qty,
          avgPrice: pos.avgPrice,
          currentPrice,
          totalVal,
          pnl,
          pnlPercent
        };
      })
    : [];

  const totalPortfolioVal = portfolioList.reduce((sum, p) => sum + p.totalVal, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-start bg-black/75 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-sm sm:max-w-md bg-[#1e222d] h-full border-r border-[#2a2e39] flex flex-col shadow-2xl animate-in slide-in-from-left duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Top Header */}
        <div className="p-4 border-b border-[#2a2e39] flex items-center justify-between bg-[#131722]">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded bg-gradient-to-tr from-[#2962ff] to-[#7c4dff] flex items-center justify-center text-white font-bold text-xs">
              TV
            </div>
            <div>
              <h2 className="text-sm font-bold text-white leading-tight">
                TradingView Markets
              </h2>
              <p className="text-[11px] text-[#787b86]">Professional Workspace</p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="text-[#787b86] hover:text-white p-1.5 rounded hover:bg-[#2a2e39] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Account / Balance Bar */}
        {user ? (
          <div className="p-3 bg-[#181c27] border-b border-[#2a2e39] flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-full bg-[#2962ff] flex items-center justify-center font-bold text-white text-xs">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="text-xs font-semibold text-white">{user.name}</div>
                <div className="text-[11px] text-[#26a69a] font-mono font-medium">
                  Cash: ${user.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            </div>

            <button
              onClick={onLogout}
              title="Sign Out"
              className="text-[#787b86] hover:text-[#ef5350] p-1.5 rounded hover:bg-[#2a2e39] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="p-3 bg-[#181c27] border-b border-[#2a2e39] flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-white">Paper Trading Demo</div>
              <div className="text-[11px] text-[#787b86]">Sign in for $100k virtual balance</div>
            </div>
            <button
              onClick={() => {
                onClose();
                onOpenAuth();
              }}
              className="text-xs bg-[#2962ff] hover:bg-[#2962ff]/90 text-white font-semibold px-2.5 py-1 rounded cursor-pointer"
            >
              Sign In
            </button>
          </div>
        )}

        {/* Navigation Tabs in Drawer */}
        <div className="flex border-b border-[#2a2e39] bg-[#131722] text-xs font-semibold">
          <button
            onClick={() => setActiveTab('watchlist')}
            className={`flex-1 py-2.5 text-center flex items-center justify-center space-x-1 border-b-2 cursor-pointer transition-colors ${
              activeTab === 'watchlist'
                ? 'border-[#2962ff] text-white bg-[#1e222d]'
                : 'border-transparent text-[#787b86] hover:text-white'
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>Watchlist ({watchlistIds.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('portfolio')}
            className={`flex-1 py-2.5 text-center flex items-center justify-center space-x-1 border-b-2 cursor-pointer transition-colors ${
              activeTab === 'portfolio'
                ? 'border-[#2962ff] text-white bg-[#1e222d]'
                : 'border-transparent text-[#787b86] hover:text-white'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Portfolio</span>
          </button>

          <button
            onClick={() => setActiveTab('news')}
            className={`flex-1 py-2.5 text-center flex items-center justify-center space-x-1 border-b-2 cursor-pointer transition-colors ${
              activeTab === 'news'
                ? 'border-[#2962ff] text-white bg-[#1e222d]'
                : 'border-transparent text-[#787b86] hover:text-white'
            }`}
          >
            <Newspaper className="w-3.5 h-3.5" />
            <span>News</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex-1 py-2.5 text-center flex items-center justify-center space-x-1 border-b-2 cursor-pointer transition-colors ${
              activeTab === 'settings'
                ? 'border-[#2962ff] text-white bg-[#1e222d]'
                : 'border-transparent text-[#787b86] hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Settings</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {/* WATCHLIST TAB */}
          {activeTab === 'watchlist' && (
            <div>
              {watchlistedAssets.length === 0 ? (
                <div className="py-12 text-center text-[#787b86] space-y-2">
                  <Star className="w-8 h-8 mx-auto text-[#787b86]/40" />
                  <div className="text-sm font-semibold text-white">Your watchlist is empty</div>
                  <p className="text-xs">Click the star icon on any asset card to track it here.</p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {watchlistedAssets.map((asset) => {
                    const isPositive = asset.change >= 0;
                    return (
                      <div
                        key={asset.id}
                        className="flex items-center justify-between p-2.5 rounded-lg bg-[#131722] hover:bg-[#2a2e39] border border-[#2a2e39] transition-colors group"
                      >
                        <button
                          onClick={() => {
                            onSelectAsset(asset);
                            onClose();
                          }}
                          className="flex-1 flex items-center space-x-2.5 text-left cursor-pointer"
                        >
                          <div className="font-bold text-sm text-white group-hover:text-blue-400">
                            {asset.symbol}
                          </div>
                          <span className="text-[10px] text-[#787b86] uppercase font-mono">
                            {asset.category}
                          </span>
                        </button>

                        <div className="flex items-center space-x-3">
                          <div className="text-right">
                            <div className="text-xs font-semibold text-white font-mono">
                              {asset.price.toLocaleString(undefined, {
                                minimumFractionDigits: asset.price < 10 ? 4 : 2,
                                maximumFractionDigits: asset.price < 10 ? 4 : 2
                              })}
                            </div>
                            <div
                              className={`text-[11px] font-medium ${
                                isPositive ? 'text-[#26a69a]' : 'text-[#ef5350]'
                              }`}
                            >
                              {isPositive ? '+' : ''}
                              {asset.changePercent.toFixed(2)}%
                            </div>
                          </div>

                          <button
                            onClick={() => onToggleWatchlist(asset.id)}
                            title="Remove from watchlist"
                            className="text-[#787b86] hover:text-[#ef5350] p-1 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* PORTFOLIO TAB */}
          {activeTab === 'portfolio' && (
            <div className="space-y-3">
              <div className="p-3 bg-[#131722] rounded-lg border border-[#2a2e39]">
                <div className="text-xs text-[#787b86]">Total Portfolio Value</div>
                <div className="text-xl font-bold text-white font-mono mt-0.5">
                  ${((user?.balance || 0) + totalPortfolioVal).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="flex justify-between text-xs mt-2 pt-2 border-t border-[#2a2e39]">
                  <span className="text-[#787b86]">Holdings: ${totalPortfolioVal.toFixed(2)}</span>
                  <span className="text-[#26a69a]">Cash: ${(user?.balance || 0).toFixed(2)}</span>
                </div>
              </div>

              {portfolioList.length === 0 ? (
                <div className="py-8 text-center text-[#787b86] text-xs">
                  No active holdings. Use &quot;Trade&quot; on any symbol to simulate paper orders.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {portfolioList.map((pos) => (
                    <div
                      key={pos.symbol}
                      className="p-2.5 bg-[#131722] border border-[#2a2e39] rounded-lg"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-sm text-white">{pos.symbol}</span>
                        <span className="text-xs font-mono font-semibold text-white">
                          ${pos.totalVal.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-[11px] text-[#787b86] mt-1">
                        <span>{pos.qty} shares @ ${pos.avgPrice.toFixed(2)}</span>
                        <span
                          className={`font-medium ${
                            pos.pnl >= 0 ? 'text-[#26a69a]' : 'text-[#ef5350]'
                          }`}
                        >
                          {pos.pnl >= 0 ? '+' : ''}${pos.pnl.toFixed(2)} ({pos.pnl >= 0 ? '+' : ''}
                          {pos.pnlPercent.toFixed(2)}%)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* NEWS TAB */}
          {activeTab === 'news' && (
            <div className="space-y-2">
              {NEWS_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="p-3 bg-[#131722] border border-[#2a2e39] rounded-lg hover:border-[#363a45] transition-colors"
                >
                  <div className="flex items-center justify-between text-[10px] text-[#787b86] mb-1">
                    <span className="font-semibold text-blue-400">{item.source}</span>
                    <span>{item.timeAgo}</span>
                  </div>
                  <h4 className="text-xs font-semibold text-white leading-snug">
                    {item.title}
                  </h4>
                  <div className="mt-2 flex items-center space-x-1.5">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#1e222d] text-[#d1d4dc] font-mono border border-[#2a2e39]">
                      ${item.relatedSymbol}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SETTINGS & QUICK TOOLS TAB */}
          {activeTab === 'settings' && (
            <div className="space-y-3">
              {/* Quick Heatmap launcher */}
              <button
                onClick={() => {
                  onClose();
                  onOpenHeatmap();
                }}
                className="w-full flex items-center justify-between p-3 rounded-lg bg-[#131722] hover:bg-[#2a2e39] border border-[#2a2e39] transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center space-x-2.5">
                  <Grid className="w-4 h-4 text-[#2962ff]" />
                  <div>
                    <div className="text-xs font-bold text-white">Market Heatmap</div>
                    <div className="text-[11px] text-[#787b86]">Visual sector treemap</div>
                  </div>
                </div>
                <TrendingUp className="w-4 h-4 text-[#787b86]" />
              </button>

              {/* Sound Feedback toggle */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#131722] border border-[#2a2e39]">
                <div className="flex items-center space-x-2.5">
                  {isSoundEnabled ? (
                    <Volume2 className="w-4 h-4 text-[#26a69a]" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-[#787b86]" />
                  )}
                  <div>
                    <div className="text-xs font-bold text-white">Audio Pulse</div>
                    <div className="text-[11px] text-[#787b86]">Subtle tick feedback</div>
                  </div>
                </div>
                <button
                  onClick={onToggleSound}
                  className={`w-10 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                    isSoundEnabled ? 'bg-[#26a69a]' : 'bg-[#2a2e39]'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      isSoundEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  ></div>
                </button>
              </div>

              {/* Live simulation stream toggle */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#131722] border border-[#2a2e39]">
                <div className="flex items-center space-x-2.5">
                  <Zap className="w-4 h-4 text-[#2962ff]" />
                  <div>
                    <div className="text-xs font-bold text-white">Real-Time Ticks</div>
                    <div className="text-[11px] text-[#787b86]">Simulate live exchange ticks</div>
                  </div>
                </div>
                <button
                  onClick={onToggleLive}
                  className={`w-10 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                    isLiveUpdating ? 'bg-[#2962ff]' : 'bg-[#2a2e39]'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      isLiveUpdating ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  ></div>
                </button>
              </div>

              {/* Active Alerts List */}
              <div className="p-3 bg-[#131722] rounded-lg border border-[#2a2e39] space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-white">
                  <span className="flex items-center space-x-1">
                    <Bell className="w-3.5 h-3.5 text-[#2962ff]" />
                    <span>Price Alerts ({alerts.length})</span>
                  </span>
                </div>
                {alerts.length === 0 ? (
                  <div className="text-[11px] text-[#787b86]">No alerts set yet.</div>
                ) : (
                  <div className="space-y-1">
                    {alerts.map((al) => (
                      <div
                        key={al.id}
                        className="flex items-center justify-between text-xs p-1.5 bg-[#1e222d] rounded border border-[#2a2e39]"
                      >
                        <span className="font-semibold text-white">{al.symbol}</span>
                        <span className="text-[#787b86] font-mono">
                          {al.condition} ${al.targetPrice}
                        </span>
                        <button
                          onClick={() => onRemoveAlert(al.id)}
                          className="text-[#ef5350] hover:text-white p-0.5 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
