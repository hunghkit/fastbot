import {
  BaseStrategy,
  StrategyConfig,
  StrategyResult,
  MarketData,
  TradingSignal,
} from './BaseStrategy';

export interface GridConfig extends StrategyConfig {
  gridSpacing: number;
  gridLevels: number;
  gridRebalancePercent: number;
}

export class GridTradingStrategy extends BaseStrategy {
  private gridConfig: GridConfig;
  private gridLevels: {price: number; side: 'BUY' | 'SELL'; filled: boolean}[] =
    [];
  private centerPrice: number = 0;
  private totalBuys = 0;
  private totalSells = 0;

  constructor(config: GridConfig) {
    super(config, 'Grid Trading');
    this.gridConfig = config;
  }

  getDescription(): string {
    return 'Chiến lược Grid Trading tạo lưới các lệnh mua/bán tại các mức giá cách đều nhau để tận dụng biến động giá.';
  }

  getRequiredIndicators(): string[] {
    return ['EMA', 'RSI'];
  }

  analyze(marketData: MarketData[]): StrategyResult {
    if (marketData.length < Math.max(...this.config.emaSettings)) {
      return this.createHoldSignal('Không đủ dữ liệu để phân tích');
    }

    const latest = marketData[marketData.length - 1];
    const closes = marketData.map(d => d.close);
    const ema34 = this.calculateEMA(closes, 34);
    const rsi = this.calculateRSI(closes, this.config.rsiPeriod);

    const currentRSI = rsi[rsi.length - 1];
    const currentEMA34 = ema34[ema34.length - 1];

    // Initialize grid if not set
    if (this.gridLevels.length === 0) {
      this.initializeGrid(latest.close);
    }

    // Check for grid rebalancing
    if (this.shouldRebalance(latest.close)) {
      this.rebalanceGrid(latest.close);
    }

    // Find grid signal
    const gridSignal = this.findGridSignal(latest.close, currentRSI);

    // Support/Resistance
    const supportResistance = this.findSupportResistance(closes);

    return {
      signal: gridSignal,
      analysis: {
        trend: this.analyzeTrend(currentEMA34, latest.close),
        strength: 0, // Grid doesn't rely on trend strength
        volumeAnalysis: 'Grid strategy focuses on price levels',
        supportResistance,
      },
    };
  }

  private initializeGrid(centerPrice: number): void {
    this.centerPrice = centerPrice;
    this.gridLevels = [];
    this.totalBuys = 0;
    this.totalSells = 0;

    // Create buy levels below center price
    for (let i = 1; i <= Math.floor(this.gridConfig.gridLevels / 2); i++) {
      const price = centerPrice * (1 - (i * this.gridConfig.gridSpacing) / 100);
      this.gridLevels.push({
        price,
        side: 'BUY',
        filled: false,
      });
    }

    // Create sell levels above center price
    for (let i = 1; i <= Math.floor(this.gridConfig.gridLevels / 2); i++) {
      const price = centerPrice * (1 + (i * this.gridConfig.gridSpacing) / 100);
      this.gridLevels.push({
        price,
        side: 'SELL',
        filled: false,
      });
    }

    // Sort by price
    this.gridLevels.sort((a, b) => a.price - b.price);
  }

  private shouldRebalance(currentPrice: number): boolean {
    const priceChangePercent =
      Math.abs((currentPrice - this.centerPrice) / this.centerPrice) * 100;
    return priceChangePercent > this.gridConfig.gridRebalancePercent;
  }

  private rebalanceGrid(currentPrice: number): void {
    // Mark all levels as unfilled
    this.gridLevels.forEach(level => (level.filled = false));

    // Reinitialize grid with new center price
    this.initializeGrid(currentPrice);
  }

  private findGridSignal(currentPrice: number, rsi: number): TradingSignal {
    // Find the closest unfilled grid level
    const closestLevel = this.findClosestGridLevel(currentPrice);

    if (!closestLevel) {
      return this.createHoldSignal('Không có grid level phù hợp');
    }

    const priceDiff = Math.abs(currentPrice - closestLevel.price);
    const priceDiffPercent = (priceDiff / closestLevel.price) * 100;

    // Only trigger if price is close enough to grid level (within 0.5%)
    if (priceDiffPercent > 0.5) {
      return this.createHoldSignal(
        `Chờ giá đến grid level ${closestLevel.price.toFixed(2)}`,
      );
    }

    // Additional RSI filter
    if (closestLevel.side === 'BUY' && rsi > 70) {
      return this.createHoldSignal('RSI quá cao, tránh mua');
    }

    if (closestLevel.side === 'SELL' && rsi < 30) {
      return this.createHoldSignal('RSI quá thấp, tránh bán');
    }

    // Create signal based on grid level
    if (closestLevel.side === 'BUY') {
      return this.createGridBuySignal(currentPrice, closestLevel.price);
    } else {
      return this.createGridSellSignal(currentPrice, closestLevel.price);
    }
  }

  private findClosestGridLevel(currentPrice: number) {
    let closestLevel = null;
    let minDistance = Infinity;

    for (const level of this.gridLevels) {
      if (level.filled) continue;

      const distance = Math.abs(currentPrice - level.price);
      if (distance < minDistance) {
        minDistance = distance;
        closestLevel = level;
      }
    }

    return closestLevel;
  }

  private createGridBuySignal(price: number, gridPrice: number): TradingSignal {
    // Mark grid level as filled
    const level = this.gridLevels.find(l => l.price === gridPrice);
    if (level) level.filled = true;

    this.totalBuys++;

    const stopLoss = price * 0.95; // 5% stop loss
    const takeProfit = [
      price * 1.02, // 2% profit
      price * 1.05, // 5% profit
    ];

    return {
      action: 'BUY',
      confidence: this.calculateGridConfidence(price, 'BUY'),
      reason: `Grid Buy Level: ${gridPrice.toFixed(2)} (Total Buys: ${
        this.totalBuys
      })`,
      entryPrice: price,
      stopLoss,
      takeProfit,
      timestamp: Date.now(),
    };
  }

  private createGridSellSignal(
    price: number,
    gridPrice: number,
  ): TradingSignal {
    // Mark grid level as filled
    const level = this.gridLevels.find(l => l.price === gridPrice);
    if (level) level.filled = true;

    this.totalSells++;

    const stopLoss = price * 1.05; // 5% stop loss
    const takeProfit = [
      price * 0.98, // 2% profit
      price * 0.95, // 5% profit
    ];

    return {
      action: 'SELL',
      confidence: this.calculateGridConfidence(price, 'SELL'),
      reason: `Grid Sell Level: ${gridPrice.toFixed(2)} (Total Sells: ${
        this.totalSells
      })`,
      entryPrice: price,
      stopLoss,
      takeProfit,
      timestamp: Date.now(),
    };
  }

  private calculateGridConfidence(price: number, side: 'BUY' | 'SELL'): number {
    let confidence = 70; // Base confidence for grid trading

    // Higher confidence for levels closer to center
    const distanceFromCenter = Math.abs(price - this.centerPrice);
    const distancePercent = (distanceFromCenter / this.centerPrice) * 100;

    if (distancePercent < 2) confidence += 15;
    else if (distancePercent < 5) confidence += 10;

    // Balance check
    const imbalance = Math.abs(this.totalBuys - this.totalSells);
    if (imbalance > 3) confidence -= 10; // Reduce confidence if too imbalanced

    return Math.min(confidence, 85);
  }

  private analyzeTrend(
    ema34: number,
    price: number,
  ): 'UP' | 'DOWN' | 'SIDEWAYS' {
    if (price > ema34 * 1.02) return 'UP';
    if (price < ema34 * 0.98) return 'DOWN';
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
  public getGridLevels(): {
    price: number;
    side: 'BUY' | 'SELL';
    filled: boolean;
  }[] {
    return [...this.gridLevels];
  }

  public getCenterPrice(): number {
    return this.centerPrice;
  }

  public getGridStats(): {
    totalBuys: number;
    totalSells: number;
    imbalance: number;
  } {
    return {
      totalBuys: this.totalBuys,
      totalSells: this.totalSells,
      imbalance: this.totalBuys - this.totalSells,
    };
  }

  public resetGrid(): void {
    this.gridLevels = [];
    this.centerPrice = 0;
    this.totalBuys = 0;
    this.totalSells = 0;
  }
}
