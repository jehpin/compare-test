import React, { useState } from 'react';
import { X, CheckCircle, Shield, TrendingUp } from 'lucide-react';

interface GetStartedModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: { name: string; balance: number; portfolio: Record<string, { qty: number; avgPrice: number }> }) => void;
}

export const GetStartedModal: React.FC<GetStartedModalProps> = ({
  isOpen,
  onClose,
  onLogin
}) => {
  const [userName, setUserName] = useState('');
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = userName.trim() || 'Alex Trader';
    onLogin({
      name: finalName,
      balance: 100000.0,
      portfolio: {
        nvda: { qty: 10, avgPrice: 780.0 },
        aapl: { qty: 25, avgPrice: 180.5 }
      }
    });
    onClose();
  };

  const handleQuickDemo = () => {
    onLogin({
      name: 'Pro Trader (Demo)',
      balance: 100000.0,
      portfolio: {
        sp500: { qty: 5, avgPrice: 5050.0 },
        nvda: { qty: 15, avgPrice: 775.0 },
        btcusd: { qty: 0.5, avgPrice: 60200.0 }
      }
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-md bg-[#1e222d] border border-[#2a2e39] rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#2a2e39] flex items-center justify-between bg-[#131722]">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded bg-gradient-to-tr from-[#2962ff] to-[#7c4dff] flex items-center justify-center text-white font-bold text-xs">
              TV
            </div>
            <h2 className="text-sm font-bold text-white">
              {mode === 'signup' ? 'Join TradingView Markets' : 'Welcome Back'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-[#787b86] hover:text-white p-1 rounded hover:bg-[#2a2e39] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <div className="text-center space-y-1">
            <h3 className="text-lg font-bold text-white">
              Trade global markets with $100,000 virtual balance
            </h3>
            <p className="text-xs text-[#787b86]">
              Real-time prices, advanced charts, custom watchlists, and live simulation.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3 pt-2">
            <div>
              <label className="block text-xs font-semibold text-[#d1d4dc] mb-1">
                Your Trader Nickname / Name
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="e.g. Jordan Belfort"
                className="w-full bg-[#131722] border border-[#2a2e39] focus:border-[#2962ff] rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-[#2962ff] to-[#7c4dff] hover:opacity-90 active:scale-98 text-white font-semibold py-2.5 rounded-lg text-sm transition-all cursor-pointer shadow-md shadow-[#2962ff]/20"
            >
              {mode === 'signup' ? 'Start Trading for Free' : 'Sign In'}
            </button>
          </form>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-[#2a2e39] w-full"></div>
            <span className="bg-[#1e222d] px-2 text-[11px] text-[#787b86] absolute">
              OR
            </span>
          </div>

          {/* 1-Click Instant Demo Login */}
          <button
            onClick={handleQuickDemo}
            className="w-full bg-[#131722] hover:bg-[#2a2e39] border border-[#2a2e39] text-white font-semibold py-2.5 rounded-lg text-xs flex items-center justify-center space-x-2 transition-colors cursor-pointer"
          >
            <TrendingUp className="w-4 h-4 text-[#26a69a]" />
            <span>Launch Instant Demo Account ($100k)</span>
          </button>

          {/* Perks list */}
          <div className="pt-2 grid grid-cols-2 gap-2 text-[11px] text-[#787b86]">
            <div className="flex items-center space-x-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-[#26a69a]" />
              <span>Real-time price ticks</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-[#26a69a]" />
              <span>Free Paper Portfolio</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-[#26a69a]" />
              <span>Custom Watchlists</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-[#26a69a]" />
              <span>Price Alerts</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
