import React from 'react';
import { ChevronRight } from 'lucide-react';
import { AssetCategory } from '../types';

interface NavigationTabsProps {
  activeCategory: AssetCategory;
  onSelectCategory: (category: AssetCategory) => void;
  counts?: Partial<Record<AssetCategory, number>>;
}

interface TabConfig {
  id: AssetCategory;
  label: string;
}

const TABS: TabConfig[] = [
  { id: 'indices', label: 'Indices' },
  { id: 'futures', label: 'Futures' },
  { id: 'forex', label: 'Forex' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'bonds', label: 'Bonds' },
  { id: 'stocks', label: 'Stocks' }
];

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
  activeCategory,
  onSelectCategory
}) => {
  return (
    <nav className="px-4 border-b border-[#2a2e39] overflow-x-auto hide-scrollbar select-none">
      <ul className="flex space-x-6 text-sm font-medium text-[#787b86] whitespace-nowrap">
        {TABS.map((tab) => {
          const isActive = activeCategory === tab.id;
          return (
            <li key={tab.id}>
              <button
                id={`tab-${tab.id}`}
                onClick={() => onSelectCategory(tab.id)}
                className={`flex items-center cursor-pointer transition-colors pb-[11px] px-1 font-medium text-sm ${
                  isActive
                    ? 'text-white border-b-2 border-white font-semibold'
                    : 'hover:text-[#d1d4dc] pb-3'
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <ChevronRight className="w-4 h-4 ml-0.5 text-white stroke-[2.5]" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
