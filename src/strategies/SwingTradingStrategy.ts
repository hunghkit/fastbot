import {
  BaseStrategy,
  StrategyConfig,
  StrategyResult,
  MarketData,
  TradingSignal,
} from './BaseStrategy';

export class SwingTradingStrategy extends BaseStrategy {
  private swingHighs: number[] = [];
  private swingLows: number[] = [];
  private lastSwingHigh = 0;
  private lastSwingLow = 0;
  private swingDirection: 'UP' | 'DOWN' | 'NEUTRAL' = 'NEUTRAL';
  private minSwingPercent = 2; // Minimum 2% swing

  constructor(config: StrategyConfig) {
    super(config, 'Swing Trading');
  }

  getDescription(): string {
    return 'Chiến lược Swing Trading nắm bắt các sóng giá trung hạn, sử dụng phân tích swing highs/lows và các chỉ báo kỹ thuật để xác định điểm vào/lệnh.';
  }

  getRequiredIndicators(): string[] {
    return ['EMA', 'RSI', 'ADX'];
  }

  analyze(marketData: MarketData[]): StrategyResult {
    if (marketData.length < Math.max(...this.config.emaSettings)) {
      return this.createHoldSignal('Không đủ dữ liệu để phân tích');
    }

    const latest = marketData[marketData.length - 1];
    const closes = marketData.map(d => d.close);
    const highs = marketData.map(d => d.high);
    const lows = marketData.map(d => d.low);

    const ema34 = this.calculateEMA(closes, 34);
    const ema89 = this.calculateEMA(closes, 89);
    const ema200 = this.calculateEMA(closes, 200);
    const rsi = this.calculateRSI(closes, this.config.rsiPeriod);
    const adx = this.calculateADX(highs, lows, closes, this.config.adxPeriod);

    const currentRSI = rsi[rsi.length - 1];
    const currentADX = adx[adx.length - 1];
    const currentEMA34 = ema34[ema34.length - 1];
    const currentEMA89 = ema89[ema89.length - 1];
    const currentEMA200 = ema200[ema200.length - 1];

    // Update swing analysis
    this.updateSwingAnalysis(highs, lows, closes);

    // Generate swing signal
    const swingSignal = this.generateSwingSignal(
      latest,
      currentRSI,
      currentADX,
      currentEMA34,
      currentEMA89,
      currentEMA200,
    );

    // Support/Resistance analysis
    const supportResistance = this.findSupportResistance(closes);

    return {
      signal: swingSignal,
      analysis: {
        trend: this.analyzeTrend(
          currentEMA34,
          currentEMA89,
          currentEMA200,
          latest.close,
        ),
        strength: currentADX,
        volumeAnalysis: this.analyzeVolume(marketData),
        supportResistance,
      },
    };
  }

  private updateSwingAnalysis(
    highs: number[],
    lows: number[],
    closes: number[],
  ): void {
    // Simple swing detection using pivot points
    const lookback = 5; // Look back 5 candles for swing detection

    for (let i = lookback; i < highs.length - lookback; i++) {
      const currentHigh = highs[i];
      const currentLow = lows[i];

      // Check for swing high
      let isSwingHigh = true;
      for (let j = i - lookback; j <= i + lookback; j++) {
        if (j !== i && highs[j] >= currentHigh) {
          isSwingHigh = false;
          break;
        }
      }

      if (isSwingHigh && currentHigh > this.lastSwingHigh) {
        this.lastSwingHigh = currentHigh;
        this.swingHighs.push(currentHigh);
      }

      // Check for swing low
      let isSwingLow = true;
      for (let j = i - lookback; j <= i + lookback; j++) {
        if (j !== i && lows[j] <= currentLow) {
          isSwingLow = false;
          break;
        }
      }

      if (isSwingLow && currentLow < this.lastSwingLow) {
        this.lastSwingLow = currentLow;
        this.swingLows.push(currentLow);
      }
    }

    // Determine swing direction
    if (this.swingHighs.length > 0 && this.swingLows.length > 0) {
      const latestHigh = this.swingHighs[this.swingHighs.length - 1];
      const latestLow = this.swingLows[this.swingLows.length - 1];

      if (latestHigh > latestLow) {
        this.swingDirection = 'UP';
      } else {
        this.swingDirection = 'DOWN';
      }
    }
  }

  private generateSwingSignal(
    latest: MarketData,
    rsi: number,
    adx: number,
    ema34: number,
    ema89: number,
    ema200: number,
  ): TradingSignal {
    // Trend confirmation
    const isUptrend = ema34 > ema89 && ema89 > ema200 && latest.close > ema34;
    const isDowntrend = ema34 < ema89 && ema89 < ema200 && latest.close < ema34;
    const isTrending = this.isTrending(adx);

    // Swing setup conditions
    const isOversoldSetup = this.isOversold(rsi) && isUptrend && isTrending;
    const isOverboughtSetup =
      this.isOverbought(rsi) && isDowntrend && isTrending;

    // Higher timeframe confirmation
    const higherTimeframeConfirmation = this.checkHigherTimeframeConfirmation(
      latest.close,
      ema34,
      ema89,
      ema200,
    );

    // Volume confirmation
    const volumeConfirmation = this.isVolumeBreakout(
      latest.volume,
      this.calculateAverageVolume(latest),
    );

    // Generate signals
    if (isOversoldSetup && higherTimeframeConfirmation && volumeConfirmation) {
      return this.createSwingBuySignal(latest.close, rsi, adx);
    }

    if (
      isOverboughtSetup &&
      higherTimeframeConfirmation &&
      volumeConfirmation
    ) {
      return this.createSwingSellSignal(latest.close, rsi, adx);
    }

    // Pullback entries
    if (isUptrend && this.swingDirection === 'UP' && rsi < 50 && rsi > 30) {
      return this.createSwingBuySignal(latest.close, rsi, adx);
    }

    if (isDowntrend && this.swingDirection === 'DOWN' && rsi > 50 && rsi < 70) {
      return this.createSwingSellSignal(latest.close, rsi, adx);
    }

    return this.createHoldSignal('Chờ setup swing trading hoàn chỉnh');
  }

  private checkHigherTimeframeConfirmation(
    price: number,
    ema34: number,
    ema89: number,
    ema200: number,
  ): boolean {
    // Check if higher timeframe trend is aligned
    return (price > ema34 && ema34 > ema89) || (price < ema34 && ema34 < ema89);
  }

  private calculateAverageVolume(current: MarketData): number {
    // This would typically use historical volume data
    // For now, return a reasonable default
    return current.volume * 0.8;
  }

  private createSwingBuySignal(
    price: number,
    rsi: number,
    adx: number,
  ): TradingSignal {
    const stopLoss = this.calculateSwingStopLoss(price, 'BUY');
    const takeProfit = this.calculateSwingTakeProfit(price, 'BUY');

    return {
      action: 'BUY',
      confidence: this.calculateSwingConfidence(rsi, adx, 'BUY'),
      reason: `Swing Buy: RSI ${rsi.toFixed(1)}, ADX ${adx.toFixed(
        1,
      )}, Direction: ${this.swingDirection}`,
      entryPrice: price,
      stopLoss,
      takeProfit,
      timestamp: Date.now(),
    };
  }

  private createSwingSellSignal(
    price: number,
    rsi: number,
    adx: number,
  ): TradingSignal {
    const stopLoss = this.calculateSwingStopLoss(price, 'SELL');
    const takeProfit = this.calculateSwingTakeProfit(price, 'SELL');

    return {
      action: 'SELL',
      confidence: this.calculateSwingConfidence(rsi, adx, 'SELL'),
      reason: `Swing Sell: RSI ${rsi.toFixed(1)}, ADX ${adx.toFixed(
        1,
      )}, Direction: ${this.swingDirection}`,
      entryPrice: price,
      stopLoss,
      takeProfit,
      timestamp: Date.now(),
    };
  }

  private calculateSwingStopLoss(price: number, side: 'BUY' | 'SELL'): number {
    if (side === 'BUY') {
      // Use recent swing low as stop loss
      if (this.swingLows.length > 0) {
        const recentSwingLow = this.swingLows[this.swingLows.length - 1];
        return Math.min(recentSwingLow * 0.98, price * 0.95);
      }
      return price * 0.95; // 5% stop loss
    } else {
      // Use recent swing high as stop loss
      if (this.swingHighs.length > 0) {
        const recentSwingHigh = this.swingHighs[this.swingHighs.length - 1];
        return Math.max(recentSwingHigh * 1.02, price * 1.05);
      }
      return price * 1.05; // 5% stop loss
    }
  }

  private calculateSwingTakeProfit(
    price: number,
    side: 'BUY' | 'SELL',
  ): number[] {
    if (side === 'BUY') {
      return [
        price * 1.03, // 3% profit
        price * 1.06, // 6% profit
        price * 1.1, // 10% profit
      ];
    } else {
      return [
        price * 0.97, // 3% profit
        price * 0.94, // 6% profit
        price * 0.9, // 10% profit
      ];
    }
  }

  private calculateSwingConfidence(
    rsi: number,
    adx: number,
    side: 'BUY' | 'SELL',
  ): number {
    let confidence = 60; // Base confidence for swing trading

    // ADX strength bonus
    if (adx > 30) confidence += 20;
    else if (adx > 25) confidence += 10;

    // RSI position bonus
    if (side === 'BUY') {
      if (rsi < 30) confidence += 20; // Strong oversold
      else if (rsi < 40) confidence += 15;
      else if (rsi < 50) confidence += 10;
    } else {
      if (rsi > 70) confidence += 20; // Strong overbought
      else if (rsi > 60) confidence += 15;
      else if (rsi > 50) confidence += 10;
    }

    // Swing direction alignment bonus
    if (
      (side === 'BUY' && this.swingDirection === 'UP') ||
      (side === 'SELL' && this.swingDirection === 'DOWN')
    ) {
      confidence += 10;
    }

    return Math.min(confidence, 90);
  }

  private analyzeTrend(
    ema34: number,
    ema89: number,
    ema200: number,
    price: number,
  ): 'UP' | 'DOWN' | 'SIDEWAYS' {
    if (ema34 > ema89 && ema89 > ema200 && price > ema34) return 'UP';
    if (ema34 < ema89 && ema89 < ema200 && price < ema34) return 'DOWN';
    return 'SIDEWAYS';
  }

  private analyzeVolume(marketData: MarketData[]): string {
    const recentVolumes = marketData.slice(-10).map(d => d.volume);
    const avgVolume =
      recentVolumes.reduce((sum, v) => sum + v, 0) / recentVolumes.length;
    const latestVolume = marketData[marketData.length - 1].volume;

    if (latestVolume > avgVolume * 1.5) return 'High volume breakout';
    if (latestVolume > avgVolume * 1.2) return 'Above average volume';
    return 'Normal volume';
  }

  private createHoldSignal(reason: string): TradingSignal {
    return {
      action: 'HOLD',
      confidence: 0,
      reason,
      timestamp: Date.now(),
    };
  }

  // Public methods for swing analysis
  public getSwingHighs(): number[] {
    return [...this.swingHighs];
  }

  public getSwingLows(): number[] {
    return [...this.swingLows];
  }

  public getSwingDirection(): 'UP' | 'DOWN' | 'NEUTRAL' {
    return this.swingDirection;
  }

  public getLastSwingHigh(): number {
    return this.lastSwingHigh;
  }

  public getLastSwingLow(): number {
    return this.lastSwingLow;
  }

  public resetSwingAnalysis(): void {
    this.swingHighs = [];
    this.swingLows = [];
    this.lastSwingHigh = 0;
    this.lastSwingLow = 0;
    this.swingDirection = 'NEUTRAL';
  }
}
