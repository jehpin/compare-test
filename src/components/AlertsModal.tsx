import React, { useState } from 'react';
import { X, Bell, Plus, Check } from 'lucide-react';
import { MarketAsset } from '../types';

interface AlertsModalProps {
  asset: MarketAsset | null;
  onClose: () => void;
  onAddAlert: (symbol: string, targetPrice: number, condition: 'above' | 'below') => void;
}

export const AlertsModal: React.FC<AlertsModalProps> = ({
  asset,
  onClose,
  onAddAlert
}) => {
  if (!asset) return null;

  const [condition, setCondition] = useState<'above' | 'below'>('above');
  const [targetPrice, setTargetPrice] = useState<number>(
    Number((condition === 'above' ? asset.price * 1.05 : asset.price * 0.95).toFixed(2))
  );
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddAlert(asset.symbol, targetPrice, condition);
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-sm bg-[#1e222d] border border-[#2a2e39] rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#2a2e39] flex items-center justify-between bg-[#131722]">
          <div className="flex items-center space-x-2">
            <Bell className="w-5 h-5 text-[#2962ff]" />
            <h2 className="text-sm font-bold text-white">
              Set Price Alert for {asset.symbol}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-[#787b86] hover:text-white p-1 rounded hover:bg-[#2a2e39] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          {isSaved ? (
            <div className="py-6 text-center space-y-2">
              <Check className="w-8 h-8 text-[#26a69a] mx-auto animate-bounce" />
              <div className="text-sm font-bold text-white">Alert Set Successfully</div>
              <p className="text-xs text-[#787b86]">
                You will be notified when {asset.symbol} reaches ${targetPrice}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="bg-[#131722] p-3 rounded-lg border border-[#2a2e39] flex justify-between items-center text-xs">
                <span className="text-[#787b86]">Current Price</span>
                <span className="text-sm font-bold text-white font-mono">
                  ${asset.price.toFixed(2)}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#d1d4dc] mb-1.5">
                  Trigger Condition
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCondition('above')}
                    className={`py-2 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
                      condition === 'above'
                        ? 'bg-[#2962ff]/20 border-[#2962ff] text-white'
                        : 'bg-[#131722] border-[#2a2e39] text-[#787b86] hover:text-white'
                    }`}
                  >
                    Rises Above (≥)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCondition('below')}
                    className={`py-2 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
                      condition === 'below'
                        ? 'bg-[#2962ff]/20 border-[#2962ff] text-white'
                        : 'bg-[#131722] border-[#2a2e39] text-[#787b86] hover:text-white'
                    }`}
                  >
                    Drops Below (≤)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#d1d4dc] mb-1.5">
                  Target Price ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(parseFloat(e.target.value) || 0)}
                  className="w-full bg-[#131722] border border-[#2a2e39] focus:border-[#2962ff] rounded-lg px-3 py-2 text-sm text-white font-mono font-bold focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#2962ff] hover:bg-[#2962ff]/90 text-white font-semibold py-2.5 rounded-lg text-xs flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Alert</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
