import {
  BaseStrategy,
  StrategyConfig,
  StrategyResult,
  MarketData,
  TradingSignal,
} from './BaseStrategy';

export interface DCAConfig extends StrategyConfig {
  dcaLevels: number;
  dcaStepPercent: number;
  dcaMaxLevels: number;
}

export class DCAStrategy extends BaseStrategy {
  private dcaConfig: DCAConfig;
  private dcaLevels: number[] = [];
  private currentLevel = 0;

  constructor(config: DCAConfig) {
    super(config, 'DCA (Dollar Cost Averaging)');
    this.dcaConfig = config;
    this.initializeDCALevels();
  }

  getDescription(): string {
    return 'Chiến lược DCA mua định kỳ với giá trung bình, giảm thiểu rủi ro bằng cách phân tán đầu tư theo thời gian và giá.';
  }

  getRequiredIndicators(): string[] {
    return ['EMA', 'RSI'];
  }

  private initializeDCALevels(): void {
    // Initialize DCA levels based on current price
    // This would typically be set when starting the strategy
    this.dcaLevels = [];
    this.currentLevel = 0;
  }

  analyze(marketData: MarketData[]): StrategyResult {
    if (marketData.length < Math.max(...this.config.emaSettings)) {
      return this.createHoldSignal('Không đủ dữ liệu để phân tích');
    }

    const latest = marketData[marketData.length - 1];
    const closes = marketData.map(d => d.close);
    const ema34 = this.calculateEMA(closes, 34);
    const ema89 = this.calculateEMA(closes, 89);
    const rsi = this.calculateRSI(closes, this.config.rsiPeriod);

    const currentRSI = rsi[rsi.length - 1];
    const currentEMA34 = ema34[ema34.length - 1];
    const currentEMA89 = ema89[ema89.length - 1];

    // DCA Logic
    const dcaSignal = this.calculateDCASignal(
      latest.close,
      currentRSI,
      currentEMA34,
      currentEMA89,
    );

    // Support/Resistance for risk management
    const supportResistance = this.findSupportResistance(closes);

    return {
      signal: dcaSignal,
      analysis: {
        trend: this.analyzeTrend(currentEMA34, currentEMA89, latest.close),
        strength: 0, // DCA doesn't rely on trend strength
        volumeAnalysis: 'DCA strategy focuses on price levels, not volume',
        supportResistance,
      },
    };
  }

  private calculateDCASignal(
    price: number,
    rsi: number,
    ema34: number,
    ema89: number,
  ): TradingSignal {
    // Initialize DCA levels if not set
    if (this.dcaLevels.length === 0) {
      this.initializeDCALevelsFromPrice(price);
    }

    // Check if we should buy at current level
    const shouldBuy = this.shouldBuyAtCurrentLevel(price, rsi);

    if (shouldBuy && this.currentLevel < this.dcaConfig.dcaMaxLevels) {
      return this.createDCABuySignal(price);
    }

    // Check if we should take profit
    if (this.currentLevel > 0 && this.shouldTakeProfit(price, rsi)) {
      return this.createTakeProfitSignal(price);
    }

    return this.createHoldSignal('Chờ tín hiệu DCA tiếp theo');
  }

  private initializeDCALevelsFromPrice(basePrice: number): void {
    this.dcaLevels = [];
    for (let i = 0; i < this.dcaConfig.dcaLevels; i++) {
      const levelPrice =
        basePrice * (1 - (i * this.dcaConfig.dcaStepPercent) / 100);
      this.dcaLevels.push(levelPrice);
    }
  }

  private shouldBuyAtCurrentLevel(price: number, rsi: number): boolean {
    // Only buy if price is at or below current DCA level
    if (this.currentLevel >= this.dcaLevels.length) return false;

    const currentDCALevel = this.dcaLevels[this.currentLevel];

    // Price should be at or below DCA level
    if (price > currentDCALevel) return false;

    // Additional RSI filter for better entries
    if (rsi > 50) return false; // Don't buy when RSI is above 50

    return true;
  }

  private shouldTakeProfit(price: number, rsi: number): boolean {
    // Take profit when RSI is overbought and we have positions
    if (this.currentLevel === 0) return false;

    // Calculate average entry price
    const avgEntryPrice = this.calculateAverageEntryPrice();

    // Take profit if price is significantly above average entry
    const profitPercent = ((price - avgEntryPrice) / avgEntryPrice) * 100;

    if (profitPercent > 5 && this.isOverbought(rsi)) {
      return true;
    }

    return false;
  }

  private calculateAverageEntryPrice(): number {
    if (this.currentLevel === 0) return 0;

    let totalCost = 0;
    let totalQuantity = 0;

    for (let i = 0; i < this.currentLevel; i++) {
      const levelPrice = this.dcaLevels[i];
      const quantity = 1; // Assuming equal quantity for each level
      totalCost += levelPrice * quantity;
      totalQuantity += quantity;
    }

    return totalCost / totalQuantity;
  }

  private createDCABuySignal(price: number): TradingSignal {
    const stopLoss = price * 0.9; // 10% stop loss
    const takeProfit = [
      price * 1.05, // 5% profit
      price * 1.1, // 10% profit
      price * 1.15, // 15% profit
    ];

    // Move to next DCA level
    this.currentLevel++;

    return {
      action: 'BUY',
      confidence: this.calculateDCAConfidence(price),
      reason: `DCA Level ${this.currentLevel}: Mua tại mức ${price.toFixed(2)}`,
      entryPrice: price,
      stopLoss,
      takeProfit,
      timestamp: Date.now(),
    };
  }

  private createTakeProfitSignal(price: number): TradingSignal {
    const avgEntryPrice = this.calculateAverageEntryPrice();
    const profitPercent = ((price - avgEntryPrice) / avgEntryPrice) * 100;

    return {
      action: 'SELL',
      confidence: 80,
      reason: `DCA Take Profit: Lãi ${profitPercent.toFixed(
        2,
      )}% từ giá trung bình ${avgEntryPrice.toFixed(2)}`,
      entryPrice: price,
      timestamp: Date.now(),
    };
  }

  private calculateDCAConfidence(price: number): number {
    let confidence = 60; // Base confidence for DCA

    // Higher confidence for lower prices (better DCA levels)
    const currentLevel = this.dcaLevels.findIndex(level => level >= price);
    if (currentLevel >= 0) {
      confidence += (currentLevel + 1) * 5; // More confidence for deeper levels
    }

    // Reduce confidence if we're at max levels
    if (this.currentLevel >= this.dcaConfig.dcaMaxLevels) {
      confidence -= 20;
    }

    return Math.min(confidence, 90);
  }

  private analyzeTrend(
    ema34: number,
    ema89: number,
    price: number,
  ): 'UP' | 'DOWN' | 'SIDEWAYS' {
    if (ema34 > ema89 && price > ema34) return 'UP';
    if (ema34 < ema89 && price < ema34) return 'DOWN';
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

  // Public methods for external management
  public resetDCA(): void {
    this.currentLevel = 0;
    this.dcaLevels = [];
  }

  public getCurrentLevel(): number {
    return this.currentLevel;
  }

  public getDCALevels(): number[] {
    return [...this.dcaLevels];
  }

  public getAverageEntryPrice(): number {
    return this.calculateAverageEntryPrice();
  }
}
