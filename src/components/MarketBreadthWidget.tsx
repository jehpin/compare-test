import React from 'react';
import { Activity, Globe, Zap, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { MarketAsset } from '../types';

interface MarketBreadthWidgetProps {
  assets: MarketAsset[];
  onSelectSector?: (sectorName: string) => void;
}

export const MarketBreadthWidget: React.FC<MarketBreadthWidgetProps> = ({ assets }) => {
  // Calculate Market Breadth (Advancers vs Decliners)
  const total = assets.length;
  const advancing = assets.filter((a) => a.changePercent > 0).length;
  const declining = assets.filter((a) => a.changePercent < 0).length;
  const unchanged = total - advancing - declining;

  const advPct = total > 0 ? ((advancing / total) * 100).toFixed(0) : '0';
  const decPct = total > 0 ? ((declining / total) * 100).toFixed(0) : '0';

  // Major global trading centers
  const exchangeSessions = [
    { name: 'New York (NYSE)', status: 'OPEN', color: '#26a69a', time: '14:26 EST' },
    { name: 'London (LSE)', status: 'CLOSED', color: '#787b86', time: '19:26 GMT' },
    { name: 'Tokyo (TSE)', status: 'CLOSED', color: '#787b86', time: '04:26 JST' },
    { name: 'Hong Kong (HKEX)', status: 'CLOSED', color: '#787b86', time: '03:26 HKT' },
  ];

  // Sector performance summaries
  const sectors = [
    { name: 'Semiconductors', chg: +2.38, isUp: true },
    { name: 'Big Tech', chg: +1.64, isUp: true },
    { name: 'Energy', chg: -0.85, isUp: false },
    { name: 'Financials', chg: +0.42, isUp: true },
    { name: 'Healthcare', chg: -0.21, isUp: false },
    { name: 'Crypto', chg: +3.12, isUp: true },
  ];

  return (
    <div className="px-4 mb-5">
      <div className="bg-[#181b24] border border-[#2a2e39] rounded-xl p-3.5 sm:p-4 text-xs">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 divide-y md:divide-y-0 md:divide-x divide-[#2a2e39]">
          {/* 1. Market Breadth Barometer */}
          <div className="space-y-2 pr-0 md:pr-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white flex items-center gap-1.5 text-xs">
                <Activity className="w-3.5 h-3.5 text-[#2962ff]" />
                Market Breadth
              </span>
              <span className="text-[11px] text-[#787b86] font-mono">
                {advancing} Adv / {declining} Dec
              </span>
            </div>

            {/* Breadth Bar */}
            <div className="w-full h-2 bg-[#2a2e39] rounded-full overflow-hidden flex">
              <div
                style={{ width: `${advPct}%` }}
                className="bg-[#26a69a] transition-all duration-500"
                title={`Advancing: ${advPct}%`}
              ></div>
              <div
                style={{ width: `${decPct}%` }}
                className="bg-[#ef5350] transition-all duration-500"
                title={`Declining: ${decPct}%`}
              ></div>
            </div>

            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-[#26a69a] font-semibold">{advPct}% Bullish</span>
              <span className="text-[#787b86]">{unchanged} Flat</span>
              <span className="text-[#ef5350] font-semibold">{decPct}% Bearish</span>
            </div>
          </div>

          {/* 2. Global Exchange Sessions */}
          <div className="pt-3 md:pt-0 px-0 md:px-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white flex items-center gap-1.5 text-xs">
                <Globe className="w-3.5 h-3.5 text-[#26a69a]" />
                Global Market Sessions
              </span>
              <span className="text-[11px] text-[#787b86]">UTC-4</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {exchangeSessions.map((session) => (
                <div
                  key={session.name}
                  className="bg-[#1e222d] border border-[#2a2e39] rounded-md px-2 py-1 flex items-center justify-between"
                >
                  <span className="text-white/80 truncate text-[11px] font-medium max-w-[90px]">
                    {session.name.split(' ')[0]}
                  </span>
                  <div className="flex items-center gap-1">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: session.color }}
                    ></span>
                    <span
                      className="text-[10px] font-bold font-mono"
                      style={{ color: session.color }}
                    >
                      {session.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Sector Momentum */}
          <div className="pt-3 md:pt-0 pl-0 md:pl-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white flex items-center gap-1.5 text-xs">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                Sector Momentum
              </span>
              <span className="text-[11px] text-[#787b86]">24H Flow</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {sectors.map((s) => (
                <span
                  key={s.name}
                  className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${
                    s.isUp
                      ? 'bg-[#26a69a]/10 border-[#26a69a]/30 text-[#26a69a]'
                      : 'bg-[#ef5350]/10 border-[#ef5350]/30 text-[#ef5350]'
                  }`}
                >
                  {s.isUp ? (
                    <ArrowUpRight className="w-3 h-3 mr-0.5" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3 mr-0.5" />
                  )}
                  {s.name} {s.isUp ? '+' : ''}
                  {s.chg}%
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
