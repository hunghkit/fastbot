// Technical Indicators Calculation Functions
// Based on OHLCV data from exchanges

export interface OHLCV {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TechnicalIndicators {
  ema21: number;
  ema50: number;
  ema89: number;
  ema200: number;
  rsi: number;
  adx: number;
  supplyLevels: number[];
  demandLevels: number[];
  currentPrice?: number;
  ohlcvCount?: number;
  lastUpdate?: number;
}

// Calculate Exponential Moving Average (EMA)
export const calculateEMA = (prices: number[], period: number): number[] => {
  const ema: number[] = [];
  const multiplier = 2 / (period + 1);

  // First EMA is SMA
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += prices[i];
  }
  ema[period - 1] = sum / period;

  // Calculate subsequent EMAs
  for (let i = period; i < prices.length; i++) {
    ema[i] = prices[i] * multiplier + ema[i - 1] * (1 - multiplier);
  }

  return ema;
};

// Calculate Relative Strength Index (RSI)
export const calculateRSI = (
  prices: number[],
  period: number = 14,
): number[] => {
  const rsi: number[] = [];
  const gains: number[] = [];
  const losses: number[] = [];

  // Calculate price changes
  for (let i = 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? Math.abs(change) : 0);
  }

  // Calculate initial average gain and loss
  let avgGain = 0;
  let avgLoss = 0;

  for (let i = 0; i < period; i++) {
    avgGain += gains[i];
    avgLoss += losses[i];
  }

  avgGain /= period;
  avgLoss /= period;

  // Calculate RSI
  for (let i = period; i < gains.length; i++) {
    avgGain = (avgGain * (period - 1) + gains[i]) / period;
    avgLoss = (avgLoss * (period - 1) + losses[i]) / period;

    const rs = avgGain / avgLoss;
    const rsiValue = 100 - 100 / (1 + rs);
    rsi.push(rsiValue);
  }

  return rsi;
};

// Calculate Average Directional Index (ADX)
export const calculateADX = (ohlcv: OHLCV[], period: number = 14): number[] => {
  const adx: number[] = [];
  const tr: number[] = []; // True Range
  const dmPlus: number[] = []; // +DM
  const dmMinus: number[] = []; // -DM

  // Calculate True Range and Directional Movement
  for (let i = 1; i < ohlcv.length; i++) {
    const current = ohlcv[i];
    const previous = ohlcv[i - 1];

    const tr1 = current.high - current.low;
    const tr2 = Math.abs(current.high - previous.close);
    const tr3 = Math.abs(current.low - previous.close);

    tr.push(Math.max(tr1, tr2, tr3));

    const highDiff = current.high - previous.high;
    const lowDiff = previous.low - current.low;

    dmPlus.push(highDiff > lowDiff && highDiff > 0 ? highDiff : 0);
    dmMinus.push(lowDiff > highDiff && lowDiff > 0 ? lowDiff : 0);
  }

  // Calculate smoothed averages
  const atr: number[] = [];
  const diPlus: number[] = [];
  const diMinus: number[] = [];

  // Initial values
  let atrSum = 0;
  let dmPlusSum = 0;
  let dmMinusSum = 0;

  for (let i = 0; i < period; i++) {
    atrSum += tr[i];
    dmPlusSum += dmPlus[i];
    dmMinusSum += dmMinus[i];
  }

  atr[period - 1] = atrSum / period;
  diPlus[period - 1] = (dmPlusSum / period / (atrSum / period)) * 100;
  diMinus[period - 1] = (dmMinusSum / period / (atrSum / period)) * 100;

  // Calculate subsequent values
  for (let i = period; i < tr.length; i++) {
    atr[i] = (atr[i - 1] * (period - 1) + tr[i]) / period;
    diPlus[i] =
      ((diPlus[i - 1] * (period - 1) + dmPlus[i]) / period / atr[i]) * 100;
    diMinus[i] =
      ((diMinus[i - 1] * (period - 1) + dmMinus[i]) / period / atr[i]) * 100;

    const dx =
      (Math.abs(diPlus[i] - diMinus[i]) / (diPlus[i] + diMinus[i])) * 100;
    adx.push(dx);
  }

  return adx;
};

// Calculate Supply and Demand Levels (chỉ lấy high làm supply, low làm demand theo từng timeframe)
export const calculateSupplyDemandLevels = (
  ohlcv: OHLCV[],
): {supplyLevels: number[]; demandLevels: number[]} => {
  // Get current price (latest close price)
  const currentPrice = ohlcv[ohlcv.length - 1]?.close || 0;

  const totalCandles = ohlcv.length;
  const recentCandlesCount = Math.max(50, Math.floor(totalCandles / 2));

  // 1. Supply = max high của full timeframe và recent timeframe
  const fullTimeframeHigh = Math.max(...ohlcv.map(candle => candle.high));
  const recentTimeframeHigh = Math.max(
    ...ohlcv.slice(-recentCandlesCount).map(candle => candle.high),
  );

  // 2. Demand = min low của full timeframe và recent timeframe
  const fullTimeframeLow = Math.min(...ohlcv.map(candle => candle.low));
  const recentTimeframeLow = Math.min(
    ...ohlcv.slice(-recentCandlesCount).map(candle => candle.low),
  );

  // Collect and filter by current price
  let supplyLevels = [fullTimeframeHigh, recentTimeframeHigh].filter(
    level => level > currentPrice,
  );
  let demandLevels = [fullTimeframeLow, recentTimeframeLow].filter(
    level => level < currentPrice,
  );

  // Remove duplicates (if any)
  supplyLevels = Array.from(new Set(supplyLevels))
    .sort((a, b) => a - b)
    .slice(0, 2);
  demandLevels = Array.from(new Set(demandLevels))
    .sort((a, b) => b - a)
    .slice(0, 2);

  return {
    supplyLevels,
    demandLevels,
  };
};

// Main function to calculate all technical indicators
export const calculateTechnicalIndicators = (
  ohlcv: OHLCV[],
  emaPeriods: number[] = [21, 50, 89, 200],
  rsiPeriod: number = 14,
  adxPeriod: number = 14,
): TechnicalIndicators => {
  // Validate input data
  if (!ohlcv || ohlcv.length === 0) {
    throw new Error('No OHLCV data provided');
  }

  const maxPeriod = Math.max(...emaPeriods, rsiPeriod, adxPeriod);
  if (ohlcv.length < maxPeriod) {
    return {
      ema21: 0,
      ema50: 0,
      ema89: 0,
      ema200: 0,
      rsi: 50,
      adx: 0,
      supplyLevels: [],
      demandLevels: [],
    };
  }

  const closes = ohlcv.map(candle => candle.close);

  // Calculate EMAs
  const ema21 = calculateEMA(closes, emaPeriods[0]);
  const ema50 = calculateEMA(closes, emaPeriods[1]);
  const ema89 = calculateEMA(closes, emaPeriods[2]);
  const ema200 = calculateEMA(closes, emaPeriods[3]);

  // Calculate RSI
  const rsi = calculateRSI(closes, rsiPeriod);

  // Calculate ADX
  const adx = calculateADX(ohlcv, adxPeriod);

  // Calculate Supply/Demand levels
  const {supplyLevels, demandLevels} = calculateSupplyDemandLevels(ohlcv);

  const result = {
    ema21: ema21[ema21.length - 1] || 0,
    ema50: ema50[ema50.length - 1] || 0,
    ema89: ema89[ema89.length - 1] || 0,
    ema200: ema200[ema200.length - 1] || 0,
    rsi: rsi[rsi.length - 1] || 50,
    adx: adx[adx.length - 1] || 0,
    supplyLevels: supplyLevels.slice(-5),
    demandLevels: demandLevels.slice(-5),
    currentPrice: ohlcv[ohlcv.length - 1]?.close || 0,
    ohlcvCount: ohlcv.length,
    lastUpdate: Date.now(),
  };

  return result;
};

// Helper function to determine trend based on EMAs
export const getTrendFromEMAs = (
  ema21: number,
  ema50: number,
  ema89: number,
  ema200: number,
): string => {
  if (ema21 > ema50 && ema50 > ema89 && ema89 > ema200) {
    return 'bullish';
  } else if (ema21 < ema50 && ema50 < ema89 && ema89 < ema200) {
    return 'bearish';
  } else {
    return 'sideways';
  }
};

// Helper function to determine RSI condition
export const getRSICondition = (rsi: number): string => {
  if (rsi > 70) return 'overbought';
  if (rsi < 30) return 'oversold';
  return 'neutral';
};

// Helper function to determine ADX strength
export const getADXStrength = (adx: number): string => {
  if (adx > 25) return 'strong';
  if (adx > 15) return 'moderate';
  return 'weak';
};
