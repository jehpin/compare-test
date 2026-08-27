import { ChartPoint, Timeframe } from '../types';

/**
 * Generate a smooth SVG path d attribute from an array of numbers
 */
export function generateSvgSparklinePath(
  points: number[],
  width: number = 100,
  height: number = 30,
  padding: number = 2
): string {
  if (!points || points.length < 2) return '';

  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;

  const innerHeight = height - padding * 2;
  const stepX = width / (points.length - 1);

  const coords = points.map((val, idx) => {
    const x = idx * stepX;
    // Invert Y because SVG coordinates top-to-bottom
    const y = height - padding - ((val - min) / range) * innerHeight;
    return { x, y };
  });

  // Build curved bezier line
  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;

  for (let i = 0; i < coords.length - 1; i++) {
    const curr = coords[i];
    const next = coords[i + 1];
    const midX = (curr.x + next.x) / 2;
    d += ` Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}, ${midX.toFixed(1)} ${((curr.y + next.y) / 2).toFixed(1)}`;
  }
  const last = coords[coords.length - 1];
  d += ` T ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;

  return d;
}

/**
 * Generate closed area path for gradient fills under the sparkline
 */
export function generateSvgAreaPath(
  points: number[],
  width: number = 100,
  height: number = 30,
  padding: number = 2
): string {
  const linePath = generateSvgSparklinePath(points, width, height, padding);
  if (!linePath) return '';
  return `${linePath} L ${width} ${height} L 0 ${height} Z`;
}

/**
 * Generate realistic historical data for different timeframes
 */
export function generateMockHistory(basePrice: number, isPositive: boolean): Record<Timeframe, ChartPoint[]> {
  const timeframes: Timeframe[] = ['1D', '5D', '1M', '6M', 'YTD', '1Y', '5Y', 'ALL'];
  const result = {} as Record<Timeframe, ChartPoint[]>;

  const configs: Record<Timeframe, { count: number; volatility: number; trendFactor: number; timeFormatter: (i: number) => string }> = {
    '1D': {
      count: 24,
      volatility: 0.004,
      trendFactor: isPositive ? 0.002 : -0.002,
      timeFormatter: (i) => `${(9 + Math.floor(i / 3.5)).toString().padStart(2, '0')}:${((i * 15) % 60).toString().padStart(2, '0')}`
    },
    '5D': {
      count: 30,
      volatility: 0.008,
      trendFactor: isPositive ? 0.003 : -0.003,
      timeFormatter: (i) => `Day ${Math.floor(i / 6) + 1}`
    },
    '1M': {
      count: 30,
      volatility: 0.015,
      trendFactor: isPositive ? 0.005 : -0.004,
      timeFormatter: (i) => `Day ${i + 1}`
    },
    '6M': {
      count: 40,
      volatility: 0.025,
      trendFactor: isPositive ? 0.008 : -0.006,
      timeFormatter: (i) => `Wk ${Math.floor(i / 1.5) + 1}`
    },
    'YTD': {
      count: 35,
      volatility: 0.02,
      trendFactor: isPositive ? 0.007 : -0.005,
      timeFormatter: (i) => `M${Math.floor(i / 5) + 1}`
    },
    '1Y': {
      count: 50,
      volatility: 0.03,
      trendFactor: isPositive ? 0.01 : -0.008,
      timeFormatter: (i) => `Month ${Math.floor(i / 4.2) + 1}`
    },
    '5Y': {
      count: 60,
      volatility: 0.045,
      trendFactor: isPositive ? 0.015 : -0.01,
      timeFormatter: (i) => `'${20 + Math.floor(i / 12)}`
    },
    'ALL': {
      count: 70,
      volatility: 0.06,
      trendFactor: isPositive ? 0.02 : -0.012,
      timeFormatter: (i) => `${2016 + Math.floor(i / 7)}`
    }
  };

  for (const tf of timeframes) {
    const { count, volatility, trendFactor, timeFormatter } = configs[tf];
    const points: ChartPoint[] = [];
    
    // Start price backwards
    let current = basePrice * (1 - trendFactor * count);
    if (current <= 0) current = basePrice * 0.5;

    for (let i = 0; i < count; i++) {
      const randomWalk = (Math.random() - 0.48) * volatility * current;
      const trend = trendFactor * current;
      const open = current;
      current = Math.max(0.01, current + randomWalk + trend);
      const close = current;
      const high = Math.max(open, close) + Math.random() * volatility * current * 0.5;
      const low = Math.min(open, close) - Math.random() * volatility * current * 0.5;
      const volume = Math.floor(100000 + Math.random() * 900000);

      points.push({
        time: timeFormatter(i),
        value: Number(close.toFixed(2)),
        open: Number(open.toFixed(2)),
        high: Number(high.toFixed(2)),
        low: Number(low.toFixed(2)),
        close: Number(close.toFixed(2)),
        volume
      });
    }

    // Ensure the last point matches current price closely
    if (points.length > 0) {
      points[points.length - 1].value = basePrice;
      points[points.length - 1].close = basePrice;
    }

    result[tf] = points;
  }

  return result;
}
