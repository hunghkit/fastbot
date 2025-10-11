import {
  BaseStrategy,
  StrategyConfig,
  StrategyResult,
  MarketData,
  TradingSignal,
} from './BaseStrategy';

export class TrendFollowingStrategy extends BaseStrategy {
  constructor(config: StrategyConfig) {
    super(config, 'Trend Following');
  }

  getDescription(): string {
    return 'Chiến lược theo dõi xu hướng sử dụng EMA, RSI và ADX để xác định điểm vào lệnh theo xu hướng chính của thị trường.';
  }

  getRequiredIndicators(): string[] {
    return ['EMA', 'RSI', 'ADX'];
  }

  analyze(marketData: MarketData[]): StrategyResult {
    if (marketData.length < Math.max(...this.config.emaSettings)) {
      return this.createHoldSignal('Không đủ dữ liệu để phân tích');
    }

    const latest = marketData[marketData.length - 1];
    const previous = marketData[marketData.length - 2];

    // Calculate indicators
    const closes = marketData.map(d => d.close);
    const ema34 = this.calculateEMA(closes, 34);
    const ema89 = this.calculateEMA(closes, 89);
    const ema200 = this.calculateEMA(closes, 200);
    const rsi = this.calculateRSI(closes, this.config.rsiPeriod);
    const highs = marketData.map(d => d.high);
    const lows = marketData.map(d => d.low);
    const adx = this.calculateADX(highs, lows, closes, this.config.adxPeriod);

    const currentRSI = rsi[rsi.length - 1];
    const currentADX = adx[adx.length - 1];
    const currentEMA34 = ema34[ema34.length - 1];
    const currentEMA89 = ema89[ema89.length - 1];
    const currentEMA200 = ema200[ema200.length - 1];

    // Trend Analysis
    const trend = this.analyzeTrend(
      currentEMA34,
      currentEMA89,
      currentEMA200,
      latest.close,
    );

    // Volume Analysis
    const avgVolume =
      marketData.slice(-20).reduce((sum, d) => sum + d.volume, 0) / 20;
    const volumeBreakout = this.isVolumeBreakout(latest.volume, avgVolume);

    // Support/Resistance
    const supportResistance = this.findSupportResistance(closes);

    // Generate Signal
    let signal: TradingSignal;
    let confidence = 0;

    if (trend === 'UP' && this.isTrending(currentADX)) {
      // Uptrend confirmed
      if (this.isOversold(currentRSI) && volumeBreakout) {
        signal = this.createBuySignal(latest.close, supportResistance.support);
        confidence = this.calculateConfidence(currentRSI, currentADX, 'UP');
      } else if (this.isOverbought(currentRSI)) {
        signal = this.createSellSignal(
          latest.close,
          supportResistance.resistance,
        );
        confidence = this.calculateConfidence(currentRSI, currentADX, 'UP');
      } else {
        signal = this.createHoldSignal('Chờ tín hiệu rõ ràng hơn');
      }
    } else if (trend === 'DOWN' && this.isTrending(currentADX)) {
      // Downtrend confirmed
      if (this.isOverbought(currentRSI) && volumeBreakout) {
        signal = this.createSellSignal(
          latest.close,
          supportResistance.resistance,
        );
        confidence = this.calculateConfidence(currentRSI, currentADX, 'DOWN');
      } else if (this.isOversold(currentRSI)) {
        signal = this.createBuySignal(latest.close, supportResistance.support);
        confidence = this.calculateConfidence(currentRSI, currentADX, 'DOWN');
      } else {
        signal = this.createHoldSignal('Chờ tín hiệu rõ ràng hơn');
      }
    } else {
      // Sideways or weak trend
      if (this.config.avoidSideway) {
        signal = this.createHoldSignal('Thị trường sideway, tránh giao dịch');
      } else {
        // Range trading
        if (this.isOversold(currentRSI) && latest.close < currentEMA34) {
          signal = this.createBuySignal(
            latest.close,
            supportResistance.support,
          );
          confidence = 40; // Lower confidence for range trading
        } else if (
          this.isOverbought(currentRSI) &&
          latest.close > currentEMA34
        ) {
          signal = this.createSellSignal(
            latest.close,
            supportResistance.resistance,
          );
          confidence = 40;
        } else {
          signal = this.createHoldSignal('Không có tín hiệu rõ ràng');
        }
      }
    }

    return {
      signal: {...signal, confidence},
      analysis: {
        trend,
        strength: currentADX,
        volumeAnalysis: volumeBreakout
          ? 'Volume breakout detected'
          : 'Normal volume',
        supportResistance,
      },
    };
  }

  private analyzeTrend(
    ema34: number,
    ema89: number,
    ema200: number,
    price: number,
  ): 'UP' | 'DOWN' | 'SIDEWAYS' {
    // Strong uptrend: EMA34 > EMA89 > EMA200 and price > EMA34
    if (ema34 > ema89 && ema89 > ema200 && price > ema34) {
      return 'UP';
    }

    // Strong downtrend: EMA34 < EMA89 < EMA200 and price < EMA34
    if (ema34 < ema89 && ema89 < ema200 && price < ema34) {
      return 'DOWN';
    }

    // Mixed signals = sideways
    return 'SIDEWAYS';
  }

  private calculateConfidence(
    rsi: number,
    adx: number,
    trend: 'UP' | 'DOWN',
  ): number {
    let confidence = 50; // Base confidence

    // ADX strength bonus
    if (adx > 30) confidence += 20;
    else if (adx > 25) confidence += 10;

    // RSI position bonus
    if (trend === 'UP') {
      if (rsi < 30) confidence += 20; // Oversold in uptrend
      else if (rsi < 40) confidence += 10;
    } else if (trend === 'DOWN') {
      if (rsi > 70) confidence += 20; // Overbought in downtrend
      else if (rsi > 60) confidence += 10;
    }

    return Math.min(confidence, 95); // Cap at 95%
  }

  private createBuySignal(price: number, support: number[]): TradingSignal {
    const stopLoss =
      support.length > 0 ? Math.min(...support) * 0.98 : price * 0.95;
    const takeProfit = [
      price * 1.02, // 2% profit
      price * 1.05, // 5% profit
      price * 1.08, // 8% profit
    ];

    return {
      action: 'BUY',
      confidence: 0, // Will be set by caller
      reason: 'Tín hiệu mua từ Trend Following Strategy',
      entryPrice: price,
      stopLoss,
      takeProfit,
      timestamp: Date.now(),
    };
  }

  private createSellSignal(price: number, resistance: number[]): TradingSignal {
    const stopLoss =
      resistance.length > 0 ? Math.max(...resistance) * 1.02 : price * 1.05;
    const takeProfit = [
      price * 0.98, // 2% profit
      price * 0.95, // 5% profit
      price * 0.92, // 8% profit
    ];

    return {
      action: 'SELL',
      confidence: 0, // Will be set by caller
      reason: 'Tín hiệu bán từ Trend Following Strategy',
      entryPrice: price,
      stopLoss,
      takeProfit,
      timestamp: Date.now(),
    };
  }

  private createHoldSignal(reason: string): TradingSignal {
    return {
      action: 'HOLD',
      confidence: 0,
      reason,
      timestamp: Date.now(),
    };
  }
}
