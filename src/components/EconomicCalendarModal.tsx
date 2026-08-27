import React, { useState } from 'react';
import { X, Calendar, AlertCircle, Clock, Globe } from 'lucide-react';

interface EconomicCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface EconomicEvent {
  id: string;
  time: string;
  country: string;
  flag: string;
  event: string;
  impact: 'high' | 'medium' | 'low';
  forecast: string;
  previous: string;
  actual?: string;
}

export const EconomicCalendarModal: React.FC<EconomicCalendarModalProps> = ({
  isOpen,
  onClose
}) => {
  const [filterImpact, setFilterImpact] = useState<'all' | 'high' | 'medium'>('all');

  if (!isOpen) return null;

  const events: EconomicEvent[] = [
    {
      id: '1',
      time: '08:30 EST',
      country: 'USD',
      flag: '🇺🇸',
      event: 'Core CPI (MoM) (Jan)',
      impact: 'high',
      forecast: '0.3%',
      previous: '0.3%',
      actual: '0.2%'
    },
    {
      id: '2',
      time: '10:00 EST',
      country: 'USD',
      flag: '🇺🇸',
      event: 'ISM Non-Manufacturing PMI',
      impact: 'high',
      forecast: '53.5',
      previous: '52.1',
      actual: '54.0'
    },
    {
      id: '3',
      time: '14:00 EST',
      country: 'USD',
      flag: '🇺🇸',
      event: 'FOMC Meeting Minutes',
      impact: 'high',
      forecast: '5.25%',
      previous: '5.25%'
    },
    {
      id: '4',
      time: '04:00 GMT',
      country: 'EUR',
      flag: '🇪🇺',
      event: 'German Industrial Production (MoM)',
      impact: 'medium',
      forecast: '0.2%',
      previous: '-0.7%',
      actual: '0.5%'
    },
    {
      id: '5',
      time: '09:30 GMT',
      country: 'GBP',
      flag: '🇬🇧',
      event: 'BoE Interest Rate Decision',
      impact: 'high',
      forecast: '5.00%',
      previous: '5.00%'
    },
    {
      id: '6',
      time: '19:50 JST',
      country: 'JPY',
      flag: '🇯🇵',
      event: 'Bank of Japan (BoJ) Summary of Opinions',
      impact: 'medium',
      forecast: '0.25%',
      previous: '0.25%'
    },
    {
      id: '7',
      time: '16:30 EST',
      country: 'USD',
      flag: '🇺🇸',
      event: 'API Weekly Crude Oil Stock',
      impact: 'medium',
      forecast: '-1.2M',
      previous: '+2.4M'
    }
  ];

  const filtered = events.filter((e) => filterImpact === 'all' || e.impact === filterImpact);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-3xl bg-[#1e222d] border border-[#2a2e39] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#2a2e39] flex items-center justify-between bg-[#131722]">
          <div className="flex items-center space-x-2.5">
            <Calendar className="w-5 h-5 text-[#2962ff]" />
            <div>
              <h2 className="text-base font-bold text-white">Institutional Economic Calendar</h2>
              <p className="text-xs text-[#787b86]">Key macroeconomic market catalysts & central bank releases</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex space-x-1 bg-[#131722] p-1 rounded-lg border border-[#2a2e39]">
              {(['all', 'high', 'medium'] as const).map((imp) => (
                <button
                  key={imp}
                  onClick={() => setFilterImpact(imp)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded capitalize cursor-pointer transition-colors ${
                    filterImpact === imp
                      ? 'bg-[#2962ff] text-white'
                      : 'text-[#787b86] hover:text-white'
                  }`}
                >
                  {imp} Impact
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

        {/* Table / Event List */}
        <div className="p-4 overflow-y-auto flex-1">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-mono">
              <thead>
                <tr className="bg-[#131722] text-[#787b86] font-semibold border-b border-[#2a2e39] uppercase text-[10px] tracking-wider">
                  <th className="py-2.5 px-3">Time</th>
                  <th className="py-2.5 px-2 text-center">Cur</th>
                  <th className="py-2.5 px-3 font-sans">Event</th>
                  <th className="py-2.5 px-2 text-center">Impact</th>
                  <th className="py-2.5 px-3 text-right">Actual</th>
                  <th className="py-2.5 px-3 text-right">Forecast</th>
                  <th className="py-2.5 px-3 text-right">Previous</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2a2e39]/60">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#202430] transition-colors">
                    <td className="py-3 px-3 text-white/90 whitespace-nowrap">{item.time}</td>
                    <td className="py-3 px-2 text-center whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 font-bold">
                        <span>{item.flag}</span>
                        <span>{item.country}</span>
                      </span>
                    </td>
                    <td className="py-3 px-3 font-sans text-white font-medium">{item.event}</td>
                    <td className="py-3 px-2 text-center whitespace-nowrap">
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                          item.impact === 'high'
                            ? 'bg-[#ef5350]/20 text-[#ef5350] border border-[#ef5350]/40'
                            : 'bg-amber-400/20 text-amber-400 border border-amber-400/40'
                        }`}
                      >
                        {item.impact}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-white">
                      {item.actual || '—'}
                    </td>
                    <td className="py-3 px-3 text-right text-[#787b86]">{item.forecast}</td>
                    <td className="py-3 px-3 text-right text-[#787b86]">{item.previous}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
