export type AssetCategory = 'indices' | 'futures' | 'forex' | 'crypto' | 'bonds' | 'stocks';

export type Timeframe = '1D' | '5D' | '1M' | '6M' | 'YTD' | '1Y' | '5Y' | 'ALL';

export interface ChartPoint {
  time: string;
  value: number;
  open?: number;
  high?: number;
  low?: number;
  close?: number;
  volume?: number;
}

export interface MarketAsset {
  id: string;
  symbol: string;
  name: string;
  category: AssetCategory;
  region: 'US' | 'Europe' | 'Asia' | 'Global' | 'Americas';
  price: number;
  change: number;
  changePercent: number;
  badge?: {
    text: string;
    bgColor: string;
  };
  iconType?: 'badge' | 'logo' | 'svg' | 'flag';
  iconUrl?: string;
  svgIcon?: 'apple' | 'facebook' | 'google' | 'microsoft' | 'amazon' | 'tesla';
  flagUrl?: string;
  sparkline: number[];
  historicalData?: Record<Timeframe, ChartPoint[]>;
  high52w?: number;
  low52w?: number;
  volume?: string;
  avgVolume?: string;
  marketCap?: string;
  peRatio?: number;
  dividendYield?: string;
  sentiment?: 'Strong Buy' | 'Buy' | 'Neutral' | 'Sell' | 'Strong Sell';
  sentimentScore?: number; // 0 to 100
  sector?: string;
  description?: string;
  openPrice?: number;
  prevClose?: number;
  dayHigh?: number;
  dayLow?: number;
}

export interface MarketSection {
  id: string;
  title: string;
  categoryLink?: AssetCategory;
  flagUrl?: string;
  items: MarketAsset[];
}

export interface MarketRegionOption {
  id: string;
  label: string;
  count: number;
  description: string;
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  timeAgo: string;
  relatedSymbol: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  url?: string;
}

export interface UserAlert {
  id: string;
  symbol: string;
  targetPrice: number;
  condition: 'above' | 'below';
  createdAt: string;
  active: boolean;
}
