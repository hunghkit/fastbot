import {
  BaseStrategy,
  StrategyConfig,
  StrategyResult,
  MarketData,
  TradingSignal,
} from './BaseStrategy';

export class ScalpingStrategy extends BaseStrategy {
  private lastSignalTime = 0;
  private minSignalInterval = 5 * 60 * 1000; // 5 minutes minimum between signals
  private quickProfitTarget = 0.5; // 0.5% quick profit target
  private maxLossPercent = 0.3; // 0.3% max loss

  constructor(config: StrategyConfig) {
    super(config, 'Scalping');
  }

  getDescription(): string {
    return 'Chiến lược Scalping giao dịch nhanh với lợi nhuận nhỏ, tận dụng biến động giá ngắn hạn và volume cao.';
  }

  getRequiredIndicators(): string[] {
    return ['EMA', 'RSI'];
  }

  analyze(marketData: MarketData[]): StrategyResult {
    if (marketData.length < Math.max(...this.config.emaSettings)) {
      return this.createHoldSignal('Không đủ dữ liệu để phân tích');
    }

    const latest = marketData[marketData.length - 1];
    const previous = marketData[marketData.length - 2];
    const closes = marketData.map(d => d.close);
    const volumes = marketData.map(d => d.volume);

    const ema34 = this.calculateEMA(closes, 34);
    const ema89 = this.calculateEMA(closes, 89);
    const rsi = this.calculateRSI(closes, this.config.rsiPeriod);

    const currentRSI = rsi[rsi.length - 1];
    const currentEMA34 = ema34[ema34.length - 1];
    const currentEMA89 = ema89[ema89.length - 1];

    // Volume spike detection
    const avgVolume = volumes.slice(-20).reduce((sum, v) => sum + v, 0) / 20;
    const volumeSpike = latest.volume > avgVolume * 2;

    // Price momentum
    const priceChange =
      ((latest.close - previous.close) / previous.close) * 100;
    const priceMomentum = Math.abs(priceChange);

    // Check signal timing
    const timeSinceLastSignal = Date.now() - this.lastSignalTime;
    if (timeSinceLastSignal < this.minSignalInterval) {
      return this.createHoldSignal('Chờ đủ thời gian giữa các tín hiệu');
    }

    // Generate scalping signal
    const scalpingSignal = this.generateScalpingSignal(
      latest,
      currentRSI,
      currentEMA34,
      currentEMA89,
      volumeSpike,
      priceMomentum,
    );

    // Support/Resistance for quick reference
    const supportResistance = this.findSupportResistance(closes.slice(-50)); // Last 50 candles

    return {
      signal: scalpingSignal,
      analysis: {
        trend: this.analyzeTrend(currentEMA34, currentEMA89, latest.close),
        strength: priceMomentum,
        volumeAnalysis: volumeSpike ? 'Volume spike detected' : 'Normal volume',
        supportResistance,
      },
    };
  }

  private generateScalpingSignal(
    latest: MarketData,
    rsi: number,
    ema34: number,
    ema89: number,
    volumeSpike: boolean,
    priceMomentum: number,
  ): TradingSignal {
    // Scalping conditions
    const isPriceAboveEMA34 = latest.close > ema34;
    const isPriceBelowEMA34 = latest.close < ema34;
    const isStrongMomentum = priceMomentum > 0.2; // 0.2% momentum
    const isRSIInRange = rsi > 30 && rsi < 70; // Avoid extreme RSI

    // Long scalping signal
    if (isPriceAboveEMA34 && rsi < 60 && isStrongMomentum && volumeSpike) {
      return this.createScalpingBuySignal(latest.close, rsi);
    }

    // Short scalping signal
    if (isPriceBelowEMA34 && rsi > 40 && isStrongMomentum && volumeSpike) {
      return this.createScalpingSellSignal(latest.close, rsi);
    }

    // Quick reversal signals
    if (this.isOversold(rsi) && isPriceAboveEMA34 && volumeSpike) {
      return this.createScalpingBuySignal(latest.close, rsi);
    }

    if (this.isOverbought(rsi) && isPriceBelowEMA34 && volumeSpike) {
      return this.createScalpingSellSignal(latest.close, rsi);
    }

    return this.createHoldSignal('Không có tín hiệu scalping phù hợp');
  }

  private createScalpingBuySignal(price: number, rsi: number): TradingSignal {
    this.lastSignalTime = Date.now();

    const stopLoss = price * (1 - this.maxLossPercent / 100);
    const takeProfit = [
      price * (1 + this.quickProfitTarget / 100), // 0.5% profit
      price * (1 + (this.quickProfitTarget * 2) / 100), // 1% profit
    ];

    return {
      action: 'BUY',
      confidence: this.calculateScalpingConfidence(rsi, 'BUY'),
      reason: `Scalping Buy: RSI ${rsi.toFixed(1)}, Target +${
        this.quickProfitTarget
      }%`,
      entryPrice: price,
      stopLoss,
      takeProfit,
      timestamp: Date.now(),
    };
  }

  private createScalpingSellSignal(price: number, rsi: number): TradingSignal {
    this.lastSignalTime = Date.now();

    const stopLoss = price * (1 + this.maxLossPercent / 100);
    const takeProfit = [
      price * (1 - this.quickProfitTarget / 100), // 0.5% profit
      price * (1 - (this.quickProfitTarget * 2) / 100), // 1% profit
    ];

    return {
      action: 'SELL',
      confidence: this.calculateScalpingConfidence(rsi, 'SELL'),
      reason: `Scalping Sell: RSI ${rsi.toFixed(1)}, Target +${
        this.quickProfitTarget
      }%`,
      entryPrice: price,
      stopLoss,
      takeProfit,
      timestamp: Date.now(),
    };
  }

  private calculateScalpingConfidence(
    rsi: number,
    side: 'BUY' | 'SELL',
  ): number {
    let confidence = 50; // Base confidence for scalping

    // RSI position bonus
    if (side === 'BUY') {
      if (rsi < 35) confidence += 25; // Strong oversold
      else if (rsi < 45) confidence += 15;
      else if (rsi < 55) confidence += 10;
    } else {
      if (rsi > 65) confidence += 25; // Strong overbought
      else if (rsi > 55) confidence += 15;
      else if (rsi > 45) confidence += 10;
    }

    // Volume spike bonus
    confidence += 10;

    return Math.min(confidence, 85); // Cap at 85% for scalping
  }

  private analyzeTrend(
    ema34: number,
    ema89: number,
    price: number,
  ): 'UP' | 'DOWN' | 'SIDEWAYS' {
    // For scalping, we care more about short-term trend
    if (price > ema34 && ema34 > ema89) return 'UP';
    if (price < ema34 && ema34 < ema89) return 'DOWN';
    return 'SIDEWAYS';
  }

  private createHoldSignal(reason: string): TradingSignal {
    return {
      action: 'HOLD',
      confidence: 0,
      reason,
      timestamp: Date.now(),
    };
  }

  // Public methods for configuration
  public setMinSignalInterval(intervalMs: number): void {
    this.minSignalInterval = intervalMs;
  }

  public setQuickProfitTarget(targetPercent: number): void {
    this.quickProfitTarget = targetPercent;
  }

  public setMaxLossPercent(lossPercent: number): void {
    this.maxLossPercent = lossPercent;
  }

  public getScalpingConfig(): {
    minSignalInterval: number;
    quickProfitTarget: number;
    maxLossPercent: number;
  } {
    return {
      minSignalInterval: this.minSignalInterval,
      quickProfitTarget: this.quickProfitTarget,
      maxLossPercent: this.maxLossPercent,
    };
  }
}
