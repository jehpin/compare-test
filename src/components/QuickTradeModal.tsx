import React, { useState } from 'react';
import { X, DollarSign, ArrowUpRight, ArrowDownRight, CheckCircle2 } from 'lucide-react';
import { MarketAsset } from '../types';

interface QuickTradeModalProps {
  asset: MarketAsset | null;
  onClose: () => void;
  user: { name: string; balance: number; portfolio: Record<string, { qty: number; avgPrice: number }> } | null;
  onExecuteTrade: (assetId: string, type: 'buy' | 'sell', qty: number, price: number) => void;
  onOpenAuth: () => void;
}

export const QuickTradeModal: React.FC<QuickTradeModalProps> = ({
  asset,
  onClose,
  user,
  onExecuteTrade,
  onOpenAuth
}) => {
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [quantity, setQuantity] = useState<number>(1);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!asset) return null;

  const currentHolding = user?.portfolio[asset.id]?.qty || 0;
  const totalCost = quantity * asset.price;
  const canAfford = user ? user.balance >= totalCost : true;
  const canSell = currentHolding >= quantity;

  const handleTrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }

    if (quantity <= 0) return;

    if (side === 'buy' && !canAfford) {
      return;
    }
    if (side === 'sell' && !canSell) {
      return;
    }

    onExecuteTrade(asset.id, side, quantity, asset.price);
    setSuccessMsg(
      `Successfully ${side === 'buy' ? 'bought' : 'sold'} ${quantity} ${asset.symbol} @ $${asset.price.toFixed(2)}`
    );

    setTimeout(() => {
      setSuccessMsg(null);
      onClose();
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-sm bg-[#1e222d] border border-[#2a2e39] rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#2a2e39] flex items-center justify-between bg-[#131722]">
          <div>
            <span className="text-xs text-[#787b86] font-semibold uppercase">Order Ticket</span>
            <div className="text-base font-bold text-white flex items-center space-x-1.5">
              <span>{asset.symbol}</span>
              <span className="text-xs text-[#787b86] font-normal font-mono">
                ${asset.price.toFixed(2)}
              </span>
            </div>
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
          {successMsg ? (
            <div className="py-8 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-[#26a69a] mx-auto animate-bounce" />
              <div className="text-sm font-bold text-white">{successMsg}</div>
            </div>
          ) : (
            <form onSubmit={handleTrade} className="space-y-4">
              {/* Buy / Sell switch */}
              <div className="grid grid-cols-2 gap-2 bg-[#131722] p-1 rounded-lg border border-[#2a2e39]">
                <button
                  type="button"
                  onClick={() => setSide('buy')}
                  className={`py-2 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center justify-center space-x-1 ${
                    side === 'buy'
                      ? 'bg-[#26a69a] text-white shadow-sm'
                      : 'text-[#787b86] hover:text-white'
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4" />
                  <span>BUY</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSide('sell')}
                  className={`py-2 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center justify-center space-x-1 ${
                    side === 'sell'
                      ? 'bg-[#ef5350] text-white shadow-sm'
                      : 'text-[#787b86] hover:text-white'
                  }`}
                >
                  <ArrowDownRight className="w-4 h-4" />
                  <span>SELL</span>
                </button>
              </div>

              {/* Quantity Input */}
              <div>
                <div className="flex justify-between text-xs font-medium text-[#d1d4dc] mb-1">
                  <span>Quantity</span>
                  <span className="text-[#787b86]">
                    You own: {currentHolding} units
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-9 h-9 bg-[#131722] hover:bg-[#2a2e39] border border-[#2a2e39] text-white rounded-lg flex items-center justify-center font-bold text-base cursor-pointer"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="flex-1 bg-[#131722] border border-[#2a2e39] focus:border-[#2962ff] text-white font-mono font-bold text-center h-9 rounded-lg focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-9 h-9 bg-[#131722] hover:bg-[#2a2e39] border border-[#2a2e39] text-white rounded-lg flex items-center justify-center font-bold text-base cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Order calculation preview */}
              <div className="bg-[#131722] p-3 rounded-lg border border-[#2a2e39] space-y-1.5 text-xs">
                <div className="flex justify-between text-[#787b86]">
                  <span>Execution Price</span>
                  <span className="font-mono text-white">${asset.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#787b86]">
                  <span>Est. Order Value</span>
                  <span className="font-mono font-bold text-white">${totalCost.toFixed(2)}</span>
                </div>
                {user && (
                  <div className="flex justify-between text-[#787b86] pt-1.5 border-t border-[#2a2e39]">
                    <span>Available Cash</span>
                    <span className="font-mono text-[#26a69a]">${user.balance.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              {user ? (
                <button
                  type="submit"
                  disabled={
                    (side === 'buy' && !canAfford) ||
                    (side === 'sell' && !canSell)
                  }
                  className={`w-full py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md ${
                    side === 'buy'
                      ? canAfford
                        ? 'bg-[#26a69a] hover:bg-[#26a69a]/90 text-white shadow-[#26a69a]/20'
                        : 'bg-[#2a2e39] text-[#787b86] cursor-not-allowed'
                      : canSell
                      ? 'bg-[#ef5350] hover:bg-[#ef5350]/90 text-white shadow-[#ef5350]/20'
                      : 'bg-[#2a2e39] text-[#787b86] cursor-not-allowed'
                  }`}
                >
                  {side === 'buy'
                    ? canAfford
                      ? `Place Buy Order ($${totalCost.toFixed(2)})`
                      : 'Insufficient Cash Balance'
                    : canSell
                    ? `Place Sell Order ($${totalCost.toFixed(2)})`
                    : 'No Position to Sell'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="w-full bg-[#2962ff] hover:bg-[#2962ff]/90 text-white font-bold py-2.5 rounded-lg text-xs cursor-pointer"
                >
                  Sign In to Trade With $100,000 Demo
                </button>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
