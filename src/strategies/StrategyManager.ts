import {
  BaseStrategy,
  StrategyConfig,
  StrategyResult,
  MarketData,
  TradingSignal,
} from './BaseStrategy';
import {TrendFollowingStrategy} from './TrendFollowingStrategy';
import {DCAStrategy, DCAConfig} from './DCAStrategy';
import {GridTradingStrategy, GridConfig} from './GridTradingStrategy';
import {ScalpingStrategy} from './ScalpingStrategy';
import {SwingTradingStrategy} from './SwingTradingStrategy';

export interface StrategyManagerConfig {
  defaultStrategy: string;
  strategies: {
    [key: string]: StrategyConfig | DCAConfig | GridConfig;
  };
}

export class StrategyManager {
  private strategies: Map<string, BaseStrategy> = new Map();
  private currentStrategy: string;
  private config: StrategyManagerConfig;

  constructor(config: StrategyManagerConfig) {
    this.config = config;
    this.currentStrategy = config.defaultStrategy;
    this.initializeStrategies();
  }

  private initializeStrategies(): void {
    // Initialize all strategies
    Object.entries(this.config.strategies).forEach(([name, strategyConfig]) => {
      const strategy = this.createStrategy(name, strategyConfig);
      if (strategy) {
        this.strategies.set(name, strategy);
      }
    });
  }

  private createStrategy(
    name: string,
    config: StrategyConfig | DCAConfig | GridConfig,
  ): BaseStrategy | null {
    switch (name.toLowerCase()) {
      case 'trend':
      case 'trendfollowing':
        return new TrendFollowingStrategy(config);

      case 'dca':
        return new DCAStrategy(config as DCAConfig);

      case 'grid':
      case 'gridtrading':
        return new GridTradingStrategy(config as GridConfig);

      case 'scalping':
        return new ScalpingStrategy(config);

      case 'swing':
      case 'swingtrading':
        return new SwingTradingStrategy(config);

      default:
        console.warn(`Unknown strategy: ${name}`);
        return null;
    }
  }

  public setStrategy(strategyName: string): boolean {
    if (this.strategies.has(strategyName)) {
      this.currentStrategy = strategyName;
      return true;
    }
    return false;
  }

  public getCurrentStrategy(): string {
    return this.currentStrategy;
  }

  public getAvailableStrategies(): string[] {
    return Array.from(this.strategies.keys());
  }

  public analyze(marketData: MarketData[]): StrategyResult {
    const strategy = this.strategies.get(this.currentStrategy);
    if (!strategy) {
      throw new Error(`Strategy ${this.currentStrategy} not found`);
    }

    return strategy.analyze(marketData);
  }

  public analyzeWithStrategy(
    strategyName: string,
    marketData: MarketData[],
  ): StrategyResult {
    const strategy = this.strategies.get(strategyName);
    if (!strategy) {
      throw new Error(`Strategy ${strategyName} not found`);
    }

    return strategy.analyze(marketData);
  }

  public getStrategyDescription(strategyName?: string): string {
    const name = strategyName || this.currentStrategy;
    const strategy = this.strategies.get(name);
    if (!strategy) {
      return `Strategy ${name} not found`;
    }
    return strategy.getDescription();
  }

  public getStrategyRequiredIndicators(strategyName?: string): string[] {
    const name = strategyName || this.currentStrategy;
    const strategy = this.strategies.get(name);
    if (!strategy) {
      return [];
    }
    return strategy.getRequiredIndicators();
  }

  public updateStrategyConfig(
    strategyName: string,
    newConfig: StrategyConfig | DCAConfig | GridConfig,
  ): boolean {
    const strategy = this.createStrategy(strategyName, newConfig);
    if (strategy) {
      this.strategies.set(strategyName, strategy);
      this.config.strategies[strategyName] = newConfig;
      return true;
    }
    return false;
  }

  public getStrategyConfig(
    strategyName?: string,
  ): StrategyConfig | DCAConfig | GridConfig | null {
    const name = strategyName || this.currentStrategy;
    return this.config.strategies[name] || null;
  }

  // Multi-strategy analysis
  public analyzeAllStrategies(marketData: MarketData[]): {
    [strategyName: string]: StrategyResult;
  } {
    const results: {[strategyName: string]: StrategyResult} = {};

    this.strategies.forEach((strategy, name) => {
      try {
        results[name] = strategy.analyze(marketData);
      } catch (error) {
        console.error(`Error analyzing strategy ${name}:`, error);
        results[name] = {
          signal: {
            action: 'HOLD',
            confidence: 0,
            reason: `Error in ${name} strategy`,
            timestamp: Date.now(),
          },
          analysis: {
            trend: 'SIDEWAYS',
            strength: 0,
            volumeAnalysis: 'Error',
            supportResistance: {support: [], resistance: []},
          },
        };
      }
    });

    return results;
  }

  // Consensus analysis
  public getConsensusSignal(marketData: MarketData[]): TradingSignal {
    const allResults = this.analyzeAllStrategies(marketData);
    const signals = Object.values(allResults).map(result => result.signal);

    // Count signals by action
    const signalCounts = signals.reduce((counts, signal) => {
      counts[signal.action] = (counts[signal.action] || 0) + 1;
      return counts;
    }, {} as {[key: string]: number});

    // Calculate average confidence for each action
    const confidenceByAction = signals.reduce((confidences, signal) => {
      if (!confidences[signal.action]) {
        confidences[signal.action] = [];
      }
      confidences[signal.action].push(signal.confidence);
      return confidences;
    }, {} as {[key: string]: number[]});

    // Find the action with highest count and confidence
    let bestAction = 'HOLD';
    let bestScore = 0;

    Object.entries(signalCounts).forEach(([action, count]) => {
      const avgConfidence =
        confidenceByAction[action].reduce((sum, conf) => sum + conf, 0) /
        confidenceByAction[action].length;
      const score = count * avgConfidence; // Weight by both count and confidence

      if (score > bestScore) {
        bestScore = score;
        bestAction = action;
      }
    });

    // Find the signal with highest confidence for the best action
    const bestSignals = signals.filter(s => s.action === bestAction);
    const bestSignal = bestSignals.reduce((best, current) =>
      current.confidence > best.confidence ? current : best,
    );

    return {
      ...bestSignal,
      reason: `Consensus: ${bestAction} (${
        signalCounts[bestAction]
      } strategies, avg confidence: ${(
        bestScore / signalCounts[bestAction]
      ).toFixed(1)}%)`,
    };
  }

  // Strategy performance tracking
  public trackStrategyPerformance(
    strategyName: string,
    signal: TradingSignal,
    actualResult: 'PROFIT' | 'LOSS' | 'BREAKEVEN',
  ): void {
    // This would typically store performance data in a database
    console.log(`Strategy ${strategyName} performance:`, {
      signal: signal.action,
      confidence: signal.confidence,
      result: actualResult,
      timestamp: signal.timestamp,
    });
  }

  // Strategy comparison
  public compareStrategies(marketData: MarketData[]): {
    strategy: string;
    signal: TradingSignal;
    analysis: any;
  }[] {
    const results = this.analyzeAllStrategies(marketData);

    return Object.entries(results)
      .map(([strategy, result]) => ({
        strategy,
        signal: result.signal,
        analysis: result.analysis,
      }))
      .sort((a, b) => b.signal.confidence - a.signal.confidence);
  }

  // Export/Import configuration
  public exportConfig(): StrategyManagerConfig {
    return {...this.config};
  }

  public importConfig(config: StrategyManagerConfig): void {
    this.config = config;
    this.currentStrategy = config.defaultStrategy;
    this.initializeStrategies();
  }

  // Reset strategies
  public resetStrategy(strategyName: string): boolean {
    const strategy = this.strategies.get(strategyName);
    if (strategy && 'resetDCA' in strategy) {
      (strategy as any).resetDCA();
      return true;
    }
    if (strategy && 'resetGrid' in strategy) {
      (strategy as any).resetGrid();
      return true;
    }
    if (strategy && 'resetSwingAnalysis' in strategy) {
      (strategy as any).resetSwingAnalysis();
      return true;
    }
    return false;
  }

  public resetAllStrategies(): void {
    this.strategies.forEach((strategy, name) => {
      this.resetStrategy(name);
    });
  }
}

// Factory function to create StrategyManager
export function createStrategyManager(
  config: StrategyManagerConfig,
): StrategyManager {
  return new StrategyManager(config);
}

// Default configuration
export const defaultStrategyConfig: StrategyManagerConfig = {
  defaultStrategy: 'Trend',
  strategies: {
    Trend: {
      strategyType: 'Trend',
      mainTimeframe: '1h',
      emaSettings: [21, 50, 89, 200],
      rsiPeriod: 14,
      rsiOverbought: 70,
      rsiOversold: 30,
      adxPeriod: 14,
      adxThreshold: 25,
      volumeBreakout: true,
      avoidSideway: true,
      multiTimeframe: false,
      supplyLevels: [],
      demandLevels: [],
      supplyStrength: 50,
      demandStrength: 50,
    },
    DCA: {
      strategyType: 'DCA',
      mainTimeframe: '1h',
      emaSettings: [34, 89, 200],
      rsiPeriod: 14,
      rsiOverbought: 70,
      rsiOversold: 30,
      adxPeriod: 14,
      adxThreshold: 25,
      volumeBreakout: true,
      avoidSideway: true,
      multiTimeframe: false,
      supplyLevels: [],
      demandLevels: [],
      supplyStrength: 50,
      demandStrength: 50,
      dcaLevels: 5,
      dcaStepPercent: 2.0,
      dcaMaxLevels: 10,
    },
    Grid: {
      strategyType: 'Grid',
      mainTimeframe: '1h',
      emaSettings: [34, 89, 200],
      rsiPeriod: 14,
      rsiOverbought: 70,
      rsiOversold: 30,
      adxPeriod: 14,
      adxThreshold: 25,
      volumeBreakout: true,
      avoidSideway: true,
      multiTimeframe: false,
      supplyLevels: [],
      demandLevels: [],
      supplyStrength: 50,
      demandStrength: 50,
      gridSpacing: 1.0,
      gridLevels: 10,
      gridRebalancePercent: 5.0,
    },
    Scalping: {
      strategyType: 'Scalping',
      mainTimeframe: '15m',
      emaSettings: [34, 89, 200],
      rsiPeriod: 14,
      rsiOverbought: 70,
      rsiOversold: 30,
      adxPeriod: 14,
      adxThreshold: 25,
      volumeBreakout: true,
      avoidSideway: true,
      multiTimeframe: false,
      supplyLevels: [],
      demandLevels: [],
      supplyStrength: 50,
      demandStrength: 50,
    },
    Swing: {
      strategyType: 'Swing',
      mainTimeframe: '4h',
      emaSettings: [34, 89, 200],
      rsiPeriod: 14,
      rsiOverbought: 70,
      rsiOversold: 30,
      adxPeriod: 14,
      adxThreshold: 25,
      volumeBreakout: true,
      avoidSideway: true,
      multiTimeframe: false,
      supplyLevels: [],
      demandLevels: [],
      supplyStrength: 50,
      demandStrength: 50,
    },
  },
};
