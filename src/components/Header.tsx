import React from 'react';
import { Search, Menu, Calendar, Grid, Layers, Table, Volume2, VolumeX, Sparkles } from 'lucide-react';

interface HeaderProps {
  onOpenMenu: () => void;
  onOpenSearch: () => void;
  onOpenAuth: () => void;
  onOpenCalendar: () => void;
  onOpenHeatmap: () => void;
  isLiveUpdating: boolean;
  onToggleLive: () => void;
  isSoundEnabled: boolean;
  onToggleSound: () => void;
  viewMode: 'cards' | 'screener' | 'multichart';
  onSelectViewMode: (mode: 'cards' | 'screener' | 'multichart') => void;
  user: { name: string; balance: number } | null;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMenu,
  onOpenSearch,
  onOpenAuth,
  onOpenCalendar,
  onOpenHeatmap,
  isLiveUpdating,
  onToggleLive,
  isSoundEnabled,
  onToggleSound,
  viewMode,
  onSelectViewMode,
  user
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#131722] border-b border-[#2a2e39] px-3 sm:px-4 py-2.5 flex items-center justify-between transition-colors">
      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* Hamburger Menu button */}
        <button
          id="menu-drawer-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="text-[#d1d4dc] hover:text-white p-1.5 rounded-md hover:bg-[#1e222d] focus:outline-none transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* TradingView Icon Logo */}
        <button
          id="brand-home-btn"
          onClick={() => {
            onSelectViewMode('cards');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          aria-label="TradingView Markets Home"
          className="flex items-center space-x-2 focus:outline-none cursor-pointer group"
        >
          <div className="w-7 h-7 flex items-center justify-center">
            <svg
              className="w-6 h-6 text-white transition-transform group-hover:scale-105"
              fill="none"
              viewBox="0 0 28 28"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M12 4L4 12V24H12V4Z" fill="currentColor" />
              <path d="M24 4H16V12L24 4Z" fill="currentColor" />
              <path d="M16 24V16L24 24H16Z" fill="currentColor" />
            </svg>
          </div>
          <span className="hidden sm:inline font-bold text-white tracking-tight text-base sm:text-lg">
            TradingView
          </span>
          <span className="hidden lg:inline-block text-[10px] font-extrabold uppercase px-1.5 py-0.2 bg-[#2962ff]/20 text-[#2962ff] rounded border border-[#2962ff]/40">
            PRO
          </span>
        </button>
      </div>

      {/* Center View Mode Switcher (Desktop & Tablet) */}
      <div className="hidden md:flex items-center bg-[#181b24] p-1 rounded-lg border border-[#2a2e39] text-xs">
        <button
          onClick={() => onSelectViewMode('cards')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
            viewMode === 'cards'
              ? 'bg-[#2962ff] text-white shadow-xs'
              : 'text-[#787b86] hover:text-white'
          }`}
        >
          <Grid className="w-3.5 h-3.5" />
          <span>Overview</span>
        </button>

        <button
          onClick={() => onSelectViewMode('screener')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
            viewMode === 'screener'
              ? 'bg-[#2962ff] text-white shadow-xs'
              : 'text-[#787b86] hover:text-white'
          }`}
        >
          <Table className="w-3.5 h-3.5" />
          <span>Pro Screener</span>
        </button>

        <button
          onClick={() => onSelectViewMode('multichart')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
            viewMode === 'multichart'
              ? 'bg-[#2962ff] text-white shadow-xs'
              : 'text-[#787b86] hover:text-white'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Multi-Chart</span>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-1.5 sm:space-x-2">
        {/* Economic Calendar shortcut */}
        <button
          onClick={onOpenCalendar}
          title="Economic Calendar"
          className="p-1.5 rounded-md text-[#787b86] hover:text-white hover:bg-[#1e222d] transition-colors cursor-pointer hidden sm:flex items-center gap-1 text-xs font-semibold"
        >
          <Calendar className="w-4 h-4 text-[#2962ff]" />
          <span className="hidden xl:inline">Calendar</span>
        </button>

        {/* Heatmap button */}
        <button
          onClick={onOpenHeatmap}
          title="Market Heatmap"
          className="p-1.5 rounded-md text-[#787b86] hover:text-white hover:bg-[#1e222d] transition-colors cursor-pointer hidden sm:flex items-center gap-1 text-xs font-semibold"
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span className="hidden xl:inline">Heatmap</span>
        </button>

        {/* Live Market Pulse Indicator / Toggle */}
        <button
          id="live-feed-toggle-btn"
          onClick={onToggleLive}
          title={isLiveUpdating ? "Live Feed: Active (Click to pause)" : "Live Feed: Paused (Click to resume)"}
          className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
            isLiveUpdating
              ? 'bg-[#26a69a]/10 border-[#26a69a]/40 text-[#26a69a]'
              : 'bg-[#2a2e39]/50 border-[#2a2e39] text-[#787b86]'
          }`}
        >
          <span className="relative flex h-2 w-2">
            {isLiveUpdating && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#26a69a] opacity-75"></span>
            )}
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                isLiveUpdating ? 'bg-[#26a69a]' : 'bg-[#787b86]'
              }`}
            ></span>
          </span>
          <span className="hidden xs:inline text-[11px] font-mono font-bold">
            {isLiveUpdating ? 'LIVE' : 'PAUSED'}
          </span>
        </button>

        {/* Search button */}
        <button
          id="open-search-btn"
          onClick={onOpenSearch}
          aria-label="Search markets and symbols"
          className="text-[#d1d4dc] hover:text-white p-1.5 rounded-md hover:bg-[#1e222d] focus:outline-none transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <Search className="w-4 h-4" />
          <span className="hidden md:inline text-[10px] text-[#787b86] font-mono bg-[#1e222d] px-1.5 py-0.5 rounded border border-[#2a2e39]">
            ⌘K
          </span>
        </button>

        {/* Get Started or User Account button */}
        {user ? (
          <button
            id="user-profile-btn"
            onClick={onOpenMenu}
            className="flex items-center space-x-2 bg-[#1e222d] hover:bg-[#2a2e39] border border-[#2a2e39] px-2.5 py-1.5 rounded text-xs text-white font-medium transition-colors cursor-pointer"
          >
            <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-[#2962ff] to-[#7c4dff] flex items-center justify-center text-[10px] font-bold text-white">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <span className="hidden sm:inline text-xs text-white max-w-[80px] truncate">
              {user.name}
            </span>
          </button>
        ) : (
          <button
            id="get-started-btn"
            onClick={onOpenAuth}
            className="bg-gradient-to-r from-[#2962ff] to-[#7c4dff] hover:opacity-90 active:scale-95 text-white px-3 sm:px-3.5 py-1.5 text-xs font-semibold rounded transition-all cursor-pointer shadow-sm shadow-[#2962ff]/20"
          >
            Get started
          </button>
        )}
      </div>
    </header>
  );
};
