import React from 'react';
import { X, Check, Globe, MapPin } from 'lucide-react';
import { REGIONS } from '../data/marketData';

interface RegionSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedRegionId: string;
  onSelectRegion: (id: string) => void;
}

export const RegionSelectorModal: React.FC<RegionSelectorModalProps> = ({
  isOpen,
  onClose,
  selectedRegionId,
  onSelectRegion
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-md bg-[#1e222d] border border-[#2a2e39] rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#2a2e39] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Globe className="w-5 h-5 text-[#2962ff]" />
            <h2 className="text-base font-bold text-white">Select Market Region</h2>
          </div>
          <button
            id="close-region-modal-btn"
            onClick={onClose}
            aria-label="Close region selector"
            className="text-[#787b86] hover:text-white p-1 rounded hover:bg-[#2a2e39] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 space-y-1.5 max-h-[70vh] overflow-y-auto">
          {REGIONS.map((region) => {
            const isSelected = selectedRegionId === region.id;
            return (
              <button
                key={region.id}
                id={`region-opt-${region.id}`}
                onClick={() => {
                  onSelectRegion(region.id);
                  onClose();
                }}
                className={`w-full flex items-start justify-between p-3 rounded-lg text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#2962ff]/15 border border-[#2962ff]/40 text-white'
                    : 'hover:bg-[#2a2e39] text-[#d1d4dc] border border-transparent'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div
                    className={`p-2 rounded-md mt-0.5 ${
                      isSelected
                        ? 'bg-[#2962ff] text-white'
                        : 'bg-[#131722] text-[#787b86]'
                    }`}
                  >
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-sm text-white">
                        {region.label}
                      </span>
                      <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#131722] text-[#787b86] font-mono border border-[#2a2e39]">
                        {region.count} symbols
                      </span>
                    </div>
                    <p className="text-xs text-[#787b86] mt-0.5">
                      {region.description}
                    </p>
                  </div>
                </div>

                {isSelected && (
                  <Check className="w-5 h-5 text-[#2962ff] shrink-0 mt-1" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
