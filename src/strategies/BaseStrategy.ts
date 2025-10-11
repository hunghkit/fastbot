// Base Strategy Interface
export interface StrategyConfig {
  strategyType: string;
  mainTimeframe: string;
  emaSettings: number[];
  rsiPeriod: number;
  rsiOverbought: number;
  rsiOversold: number;
  adxPeriod: number;
  adxThreshold: number;
  volumeBreakout: boolean;
  avoidSideway: boolean;
  multiTimeframe: boolean;

  // Supply & Demand
  supplyLevels: number[];
  demandLevels: number[];
  supplyStrength: number;
  demandStrength: number;
}

export interface TradingSignal {
  action: 'BUY' | 'SELL' | 'HOLD';
  confidence: number; // 0-100
  reason: string;
  entryPrice?: number;
  stopLoss?: number;
  takeProfit?: number[];
  timestamp: number;
}

export interface MarketData {
  symbol: string;
  timeframe: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  timestamp: number;
  ema?: {[key: number]: number};
  rsi?: number;
  adx?: number;
}

export interface StrategyResult {
  signal: TradingSignal;
  analysis: {
    trend: 'UP' | 'DOWN' | 'SIDEWAYS';
    strength: number;
    volumeAnalysis: string;
    supportResistance: {
      support: number[];
      resistance: number[];
    };
  };
}

// Base Strategy Class
export abstract class BaseStrategy {
  protected config: StrategyConfig;
  protected name: string;

  constructor(config: StrategyConfig, name: string) {
    this.config = config;
    this.name = name;
  }

  abstract analyze(marketData: MarketData[]): StrategyResult;
  abstract getDescription(): string;
  abstract getRequiredIndicators(): string[];

  protected calculateEMA(prices: number[], period: number): number[] {
    const ema: number[] = [];
    const multiplier = 2 / (period + 1);

    // First EMA is SMA
    let sum = 0;
    for (let i = 0; i < period && i < prices.length; i++) {
      sum += prices[i];
    }
    ema[period - 1] = sum / period;

    // Calculate EMA for remaining values
    for (let i = period; i < prices.length; i++) {
      ema[i] = prices[i] * multiplier + ema[i - 1] * (1 - multiplier);
    }

    return ema;
  }

  protected calculateRSI(prices: number[], period: number): number[] {
    const rsi: number[] = [];
    const gains: number[] = [];
    const losses: number[] = [];

    // Calculate price changes
    for (let i = 1; i < prices.length; i++) {
      const change = prices[i] - prices[i - 1];
      gains[i] = change > 0 ? change : 0;
      losses[i] = change < 0 ? Math.abs(change) : 0;
    }

    // Calculate initial average gain and loss
    let avgGain = 0;
    let avgLoss = 0;
    for (let i = 1; i <= period; i++) {
      avgGain += gains[i];
      avgLoss += losses[i];
    }
    avgGain /= period;
    avgLoss /= period;

    // Calculate RSI
    for (let i = period; i < prices.length; i++) {
      if (i === period) {
        const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
        rsi[i] = 100 - 100 / (1 + rs);
      } else {
        avgGain = (avgGain * (period - 1) + gains[i]) / period;
        avgLoss = (avgLoss * (period - 1) + losses[i]) / period;
        const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
        rsi[i] = 100 - 100 / (1 + rs);
      }
    }

    return rsi;
  }

  protected calculateADX(
    high: number[],
    low: number[],
    close: number[],
    period: number,
  ): number[] {
    const adx: number[] = [];
    const tr: number[] = [];
    const dmPlus: number[] = [];
    const dmMinus: number[] = [];

    // Calculate True Range and Directional Movement
    for (let i = 1; i < high.length; i++) {
      const tr1 = high[i] - low[i];
      const tr2 = Math.abs(high[i] - close[i - 1]);
      const tr3 = Math.abs(low[i] - close[i - 1]);
      tr[i] = Math.max(tr1, tr2, tr3);

      const highDiff = high[i] - high[i - 1];
      const lowDiff = low[i - 1] - low[i];

      dmPlus[i] = highDiff > lowDiff && highDiff > 0 ? highDiff : 0;
      dmMinus[i] = lowDiff > highDiff && lowDiff > 0 ? lowDiff : 0;
    }

    // Calculate smoothed values
    let sumTR = 0;
    let sumDMPlus = 0;
    let sumDMMinus = 0;

    for (let i = 1; i <= period; i++) {
      sumTR += tr[i];
      sumDMPlus += dmPlus[i];
      sumDMMinus += dmMinus[i];
    }

    let smoothedTR = sumTR;
    let smoothedDMPlus = sumDMPlus;
    let smoothedDMMinus = sumDMMinus;

    // Calculate ADX
    for (let i = period; i < high.length; i++) {
      if (i === period) {
        const diPlus = (smoothedDMPlus / smoothedTR) * 100;
        const diMinus = (smoothedDMMinus / smoothedTR) * 100;
        const dx = (Math.abs(diPlus - diMinus) / (diPlus + diMinus)) * 100;
        adx[i] = dx;
      } else {
        smoothedTR = smoothedTR - smoothedTR / period + tr[i];
        smoothedDMPlus = smoothedDMPlus - smoothedDMPlus / period + dmPlus[i];
        smoothedDMMinus =
          smoothedDMMinus - smoothedDMMinus / period + dmMinus[i];

        const diPlus = (smoothedDMPlus / smoothedTR) * 100;
        const diMinus = (smoothedDMMinus / smoothedTR) * 100;
        const dx = (Math.abs(diPlus - diMinus) / (diPlus + diMinus)) * 100;
        adx[i] = dx;
      }
    }

    return adx;
  }

  protected isTrending(adx: number): boolean {
    return adx > this.config.adxThreshold;
  }

  protected isOverbought(rsi: number): boolean {
    return rsi > this.config.rsiOverbought;
  }

  protected isOversold(rsi: number): boolean {
    return rsi < this.config.rsiOversold;
  }

  protected isVolumeBreakout(
    currentVolume: number,
    avgVolume: number,
  ): boolean {
    if (!this.config.volumeBreakout) return true;
    return currentVolume > avgVolume * 1.5; // 50% above average
  }

  protected findSupportResistance(prices: number[]): {
    support: number[];
    resistance: number[];
  } {
    const support: number[] = [];
    const resistance: number[] = [];

    // Simple pivot point detection
    for (let i = 2; i < prices.length - 2; i++) {
      const isSupport =
        prices[i] < prices[i - 1] &&
        prices[i] < prices[i - 2] &&
        prices[i] < prices[i + 1] &&
        prices[i] < prices[i + 2];
      const isResistance =
        prices[i] > prices[i - 1] &&
        prices[i] > prices[i - 2] &&
        prices[i] > prices[i + 1] &&
        prices[i] > prices[i + 2];

      if (isSupport) {
        support.push(prices[i]);
      }
      if (isResistance) {
        resistance.push(prices[i]);
      }
    }

    return {support, resistance};
  }
}
