import React, { useState, useMemo } from 'react';
import {
  ArrowUpDown,
  Search,
  Download,
  Star,
  Bell,
  TrendingUp,
  TrendingDown,
  Activity,
  SlidersHorizontal
} from 'lucide-react';
import { MarketAsset, AssetCategory } from '../types';
import { generateSvgSparklinePath } from '../utils/sparkline';

interface ProScreenerTableProps {
  assets: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
  onOpenTrade: (asset: MarketAsset) => void;
  onSetAlert: (asset: MarketAsset) => void;
  watchlistIds: string[];
  onToggleWatchlist: (assetId: string) => void;
  flashingAssetIds?: Record<string, 'up' | 'down'>;
}

type SortField = 'symbol' | 'price' | 'changePercent' | 'category' | 'sentimentScore';
type SortDirection = 'asc' | 'desc';

export const ProScreenerTable: React.FC<ProScreenerTableProps> = ({
  assets,
  onSelectAsset,
  onOpenTrade,
  onSetAlert,
  watchlistIds,
  onToggleWatchlist,
  flashingAssetIds = {}
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<AssetCategory | 'all' | 'watchlist'>('all');
  const [sortField, setSortField] = useState<SortField>('changePercent');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');

  const categories: { id: AssetCategory | 'all' | 'watchlist'; label: string }[] = [
    { id: 'all', label: 'All Instruments' },
    { id: 'watchlist', label: '★ Watchlist' },
    { id: 'indices', label: 'Indices' },
    { id: 'stocks', label: 'Stocks' },
    { id: 'crypto', label: 'Crypto' },
    { id: 'futures', label: 'Futures' },
    { id: 'forex', label: 'Forex' },
    { id: 'bonds', label: 'Bonds' },
  ];

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  // Filter & Sort
  const processedAssets = useMemo(() => {
    let result = [...assets];

    // Filter by Category or Watchlist
    if (filterCategory === 'watchlist') {
      result = result.filter((a) => watchlistIds.includes(a.id));
    } else if (filterCategory !== 'all') {
      result = result.filter((a) => a.category === filterCategory);
    }

    // Filter by Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (a) =>
          a.symbol.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q)
      );
    }

    // Sort
    result.sort((a, b) => {
      let valA: number | string = a[sortField] ?? 0;
      let valB: number | string = b[sortField] ?? 0;

      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortDir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortDir === 'asc' ? Number(valA) - Number(valB) : Number(valB) - Number(valA);
    });

    return result;
  }, [assets, filterCategory, searchQuery, sortField, sortDir, watchlistIds]);

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Symbol', 'Name', 'Category', 'Price', 'Change', 'Change %', 'Rating', 'Volume', 'Market Cap'];
    const rows = processedAssets.map((a) => [
      a.symbol,
      `"${a.name}"`,
      a.category,
      a.price,
      a.change,
      `${a.changePercent}%`,
      a.sentiment || 'Neutral',
      a.volume || 'N/A',
      a.marketCap || 'N/A'
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `TradingView_Screener_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="px-4 mb-8">
      <div className="bg-[#181b24] border border-[#2a2e39] rounded-xl overflow-hidden shadow-lg">
        {/* Table Control Bar */}
        <div className="p-4 border-b border-[#2a2e39] flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#131722]/70">
          {/* Category Tabs */}
          <div className="flex items-center space-x-1.5 overflow-x-auto hide-scrollbar pb-1 md:pb-0">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setFilterCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                  filterCategory === cat.id
                    ? 'bg-[#2962ff] text-white shadow-xs'
                    : 'bg-[#1e222d] text-[#787b86] hover:text-white hover:bg-[#2a2e39] border border-[#2a2e39]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search + Export */}
          <div className="flex items-center space-x-2">
            <div className="relative flex-1 sm:w-60">
              <Search className="w-4 h-4 text-[#787b86] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter symbols..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#1e222d] border border-[#2a2e39] rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-[#787b86] focus:outline-none focus:border-[#2962ff]"
              />
            </div>
            <button
              onClick={handleExportCSV}
              title="Export CSV"
              className="p-2 bg-[#1e222d] hover:bg-[#2a2e39] border border-[#2a2e39] text-[#d1d4dc] hover:text-white rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>

        {/* Dense Screener Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#131722] text-[#787b86] font-semibold border-b border-[#2a2e39] uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 w-10 text-center">Fav</th>
                <th
                  onClick={() => handleSort('symbol')}
                  className="py-3 px-4 cursor-pointer hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>Symbol / Name</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('category')}
                  className="py-3 px-3 cursor-pointer hover:text-white transition-colors hidden sm:table-cell"
                >
                  Asset Class
                </th>
                <th
                  onClick={() => handleSort('price')}
                  className="py-3 px-4 text-right cursor-pointer hover:text-white transition-colors"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Last Price</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('changePercent')}
                  className="py-3 px-4 text-right cursor-pointer hover:text-white transition-colors"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>24H Chg (%)</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-4 text-center hidden md:table-cell">Trend (7D)</th>
                <th
                  onClick={() => handleSort('sentimentScore')}
                  className="py-3 px-4 text-center cursor-pointer hover:text-white transition-colors hidden lg:table-cell"
                >
                  Technical Rating
                </th>
                <th className="py-3 px-4 text-right hidden xl:table-cell">Volume / Cap</th>
                <th className="py-3 px-4 text-right">Quick Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#2a2e39]/60 font-mono">
              {processedAssets.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[#787b86]">
                    No instruments matching your filter query.
                  </td>
                </tr>
              ) : (
                processedAssets.map((asset) => {
                  const isPos = asset.change >= 0;
                  const flash = flashingAssetIds[asset.id];
                  const isFav = watchlistIds.includes(asset.id);
                  const sparklinePath = generateSvgSparklinePath(asset.sparkline, 80, 24);

                  // Technical sentiment color
                  const rating = asset.sentiment || 'Neutral';
                  let ratingColor = 'text-amber-400 bg-amber-400/10 border-amber-400/30';
                  if (rating === 'Strong Buy') ratingColor = 'text-[#26a69a] bg-[#26a69a]/20 border-[#26a69a]/40 font-bold';
                  else if (rating === 'Buy') ratingColor = 'text-[#26a69a] bg-[#26a69a]/10 border-[#26a69a]/30';
                  else if (rating === 'Strong Sell') ratingColor = 'text-[#ef5350] bg-[#ef5350]/20 border-[#ef5350]/40 font-bold';
                  else if (rating === 'Sell') ratingColor = 'text-[#ef5350] bg-[#ef5350]/10 border-[#ef5350]/30';

                  return (
                    <tr
                      key={asset.id}
                      className={`hover:bg-[#202430] transition-colors group cursor-pointer ${
                        flash === 'up'
                          ? 'bg-[#26a69a]/15'
                          : flash === 'down'
                          ? 'bg-[#ef5350]/15'
                          : ''
                      }`}
                      onClick={() => onSelectAsset(asset)}
                    >
                      {/* Favorite Button */}
                      <td className="py-3 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => onToggleWatchlist(asset.id)}
                          className="text-[#787b86] hover:text-amber-400 transition-colors p-1 cursor-pointer"
                        >
                          <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                        </button>
                      </td>

                      {/* Symbol & Name */}
                      <td className="py-3 px-4 font-sans">
                        <div className="flex items-center space-x-2.5">
                          <div className="w-6 h-6 rounded bg-[#2a2e39] flex items-center justify-center font-bold text-white text-[10px] shrink-0">
                            {asset.symbol.slice(0, 2)}
                          </div>
                          <div>
                            <div className="font-bold text-white text-xs group-hover:text-[#2962ff] transition-colors flex items-center gap-1.5">
                              {asset.symbol}
                              <span className="text-[9px] px-1 py-0.2 bg-[#2a2e39] text-[#787b86] rounded font-mono uppercase">
                                {asset.region}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#787b86] truncate max-w-[140px] sm:max-w-[200px]">
                              {asset.name}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Asset Class */}
                      <td className="py-3 px-3 text-[#787b86] uppercase text-[10px] font-semibold hidden sm:table-cell">
                        <span className="px-2 py-0.5 rounded bg-[#1e222d] border border-[#2a2e39]">
                          {asset.category}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="py-3 px-4 text-right font-mono font-semibold text-white">
                        $
                        {asset.price.toLocaleString(undefined, {
                          minimumFractionDigits: asset.price < 10 ? (asset.price < 1 ? 4 : 3) : 2,
                          maximumFractionDigits: asset.price < 10 ? (asset.price < 1 ? 4 : 3) : 2
                        })}
                      </td>

                      {/* 24H Change */}
                      <td className="py-3 px-4 text-right">
                        <div
                          className={`font-semibold flex items-center justify-end ${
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
                        <div className="text-[10px] text-[#787b86]">
                          {isPos ? '+' : ''}
                          {asset.change.toFixed(asset.price < 10 ? 3 : 2)}
                        </div>
                      </td>

                      {/* Sparkline Trend */}
                      <td className="py-3 px-4 text-center hidden md:table-cell">
                        <div className="w-20 h-6 mx-auto">
                          <svg
                            className={`w-full h-full ${isPos ? 'text-[#26a69a]' : 'text-[#ef5350]'}`}
                            viewBox="0 0 80 24"
                            preserveAspectRatio="none"
                          >
                            <path
                              d={sparklinePath}
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                      </td>

                      {/* Technical Rating */}
                      <td className="py-3 px-4 text-center hidden lg:table-cell font-sans">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] border ${ratingColor}`}>
                          {rating}
                        </span>
                      </td>

                      {/* Volume / Cap */}
                      <td className="py-3 px-4 text-right text-[#787b86] hidden xl:table-cell font-mono">
                        <div className="text-white text-xs">{asset.volume || '1.42M'}</div>
                        <div className="text-[10px]">{asset.marketCap || 'N/A'}</div>
                      </td>

                      {/* Quick Actions */}
                      <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end space-x-1">
                          <button
                            onClick={() => onSetAlert(asset)}
                            title="Set Alert"
                            className="p-1.5 text-[#787b86] hover:text-white hover:bg-[#2a2e39] rounded transition-colors cursor-pointer"
                          >
                            <Bell className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onOpenTrade(asset)}
                            className="px-2.5 py-1 bg-[#2962ff] hover:bg-[#1e53e5] text-white font-semibold rounded text-[11px] transition-colors cursor-pointer shadow-xs"
                          >
                            Trade
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Summary */}
        <div className="p-3 bg-[#131722] border-t border-[#2a2e39] flex items-center justify-between text-xs text-[#787b86]">
          <span>Showing {processedAssets.length} of {assets.length} financial instruments</span>
          <span className="font-mono text-[11px]">Real-time quote engine active</span>
        </div>
      </div>
    </div>
  );
};
