// Background Service for Exchange Data Management
// Runs in background and stores data in Redux store

import {store} from '../store';
import {exchangeDataCache} from '../utils/exchangeDataCache';
import {calculateTechnicalIndicators} from '../utils/technicalIndicators';

interface ExchangeDataServiceConfig {
  updateInterval: number; // milliseconds
  maxRetries: number;
  retryDelay: number; // milliseconds
}

interface SymbolData {
  symbol: string;
  exchangeId: string;
  ticker: any;
  ohlcv: any[];
  technicalIndicators: any;
  lastUpdated: number;
  error?: string;
}

class ExchangeDataService {
  private config: ExchangeDataServiceConfig = {
    updateInterval: 30000, // 30 seconds
    maxRetries: 3,
    retryDelay: 5000, // 5 seconds
  };

  private activeSymbols = new Set<string>();
  private updateIntervals = new Map<string, NodeJS.Timeout>();
  private retryCounters = new Map<string, number>();
  private isRunning = false;

  // Start the background service
  start(): void {
    if (this.isRunning) {
      console.log('🔄 Exchange Data Service is already running');
      return;
    }

    this.isRunning = true;
    console.log('🚀 Starting Exchange Data Service...');

    // Start monitoring active symbols
    this.startMonitoring();
  }

  // Stop the background service
  stop(): void {
    if (!this.isRunning) {
      console.log('⏹️ Exchange Data Service is not running');
      return;
    }

    this.isRunning = false;
    console.log('🛑 Stopping Exchange Data Service...');

    // Clear all intervals
    this.updateIntervals.forEach(interval => {
      clearInterval(interval);
    });
    this.updateIntervals.clear();

    // Clear retry counters
    this.retryCounters.clear();
  }

  // Add a symbol to monitor
  addSymbol(exchangeId: string, symbol: string): void {
    const key = `${exchangeId}_${symbol}`;

    if (this.activeSymbols.has(key)) {
      console.log(
        `📊 Symbol ${symbol} on ${exchangeId} is already being monitored`,
      );
      return;
    }

    this.activeSymbols.add(key);
    this.retryCounters.set(key, 0);

    console.log(`➕ Added ${symbol} on ${exchangeId} to monitoring`);

    // Start immediate update
    this.updateSymbolData(exchangeId, symbol);

    // Set up interval for this symbol
    const interval = setInterval(() => {
      this.updateSymbolData(exchangeId, symbol);
    }, this.config.updateInterval);

    this.updateIntervals.set(key, interval);
  }

  // Remove a symbol from monitoring
  removeSymbol(exchangeId: string, symbol: string): void {
    const key = `${exchangeId}_${symbol}`;

    if (!this.activeSymbols.has(key)) {
      console.log(
        `📊 Symbol ${symbol} on ${exchangeId} is not being monitored`,
      );
      return;
    }

    this.activeSymbols.delete(key);

    // Clear interval
    const interval = this.updateIntervals.get(key);
    if (interval) {
      clearInterval(interval);
      this.updateIntervals.delete(key);
    }

    // Clear retry counter
    this.retryCounters.delete(key);

    // Remove from Redux store
    this.removeSymbolFromStore(exchangeId, symbol);

    console.log(`➖ Removed ${symbol} on ${exchangeId} from monitoring`);
  }

  // Update data for a specific symbol
  private async updateSymbolData(
    exchangeId: string,
    symbol: string,
  ): Promise<void> {
    const key = `${exchangeId}_${symbol}`;

    try {
      console.log(`🔄 Updating data for ${symbol} on ${exchangeId}...`);

      // Fetch ticker data
      const {fetchTickerWithCache} = await import('../utils/exchangeDataCache');
      const {fetchOhlcvWithCache} = await import('../utils/exchangeDataCache');

      const [tickerResult, ohlcvResult] = await Promise.all([
        fetchTickerWithCache({exchangeId, symbol}),
        fetchOhlcvWithCache({exchangeId, symbol, interval: '1h', limit: 200}),
      ]);

      // Calculate technical indicators
      let technicalIndicators = null;
      if (ohlcvResult.ohlcv && ohlcvResult.ohlcv.length > 0) {
        try {
          technicalIndicators = calculateTechnicalIndicators(ohlcvResult.ohlcv);
        } catch (error) {
          console.warn(
            `⚠️ Failed to calculate technical indicators for ${symbol}:`,
            error,
          );
        }
      }

      // Create symbol data
      const symbolData: SymbolData = {
        symbol,
        exchangeId,
        ticker: tickerResult.ticker,
        ohlcv: ohlcvResult.ohlcv,
        technicalIndicators,
        lastUpdated: Date.now(),
      };

      // Update Redux store
      this.updateSymbolInStore(symbolData);

      // Reset retry counter on success
      this.retryCounters.set(key, 0);

      console.log(`✅ Successfully updated ${symbol} on ${exchangeId}`);
    } catch (error: any) {
      console.error(`❌ Failed to update ${symbol} on ${exchangeId}:`, error);

      // Handle retry logic
      const retryCount = this.retryCounters.get(key) || 0;

      if (retryCount < this.config.maxRetries) {
        this.retryCounters.set(key, retryCount + 1);

        console.log(
          `🔄 Retrying ${symbol} on ${exchangeId} (attempt ${retryCount + 1}/${
            this.config.maxRetries
          })`,
        );

        setTimeout(() => {
          this.updateSymbolData(exchangeId, symbol);
        }, this.config.retryDelay);
      } else {
        console.error(`💥 Max retries reached for ${symbol} on ${exchangeId}`);

        // Update store with error
        this.updateSymbolInStore({
          symbol,
          exchangeId,
          ticker: null,
          ohlcv: [],
          technicalIndicators: null,
          lastUpdated: Date.now(),
          error: error.message,
        });

        // Reset retry counter
        this.retryCounters.set(key, 0);
      }
    }
  }

  // Update symbol data in Redux store
  private updateSymbolInStore(symbolData: SymbolData): void {
    store.dispatch({
      type: 'exchangeData/updateSymbolData',
      payload: symbolData,
    });
  }

  // Remove symbol data from Redux store
  private removeSymbolFromStore(exchangeId: string, symbol: string): void {
    store.dispatch({
      type: 'exchangeData/removeSymbolData',
      payload: {exchangeId, symbol},
    });
  }

  // Start monitoring (placeholder for future features)
  private startMonitoring(): void {
    console.log('👁️ Started monitoring active symbols');
  }

  // Get service status
  getStatus(): {
    isRunning: boolean;
    activeSymbols: string[];
    config: ExchangeDataServiceConfig;
  } {
    return {
      isRunning: this.isRunning,
      activeSymbols: Array.from(this.activeSymbols),
      config: this.config,
    };
  }

  // Update configuration
  updateConfig(newConfig: Partial<ExchangeDataServiceConfig>): void {
    this.config = {...this.config, ...newConfig};
    console.log('⚙️ Updated Exchange Data Service config:', this.config);
  }

  // Get cached data for a symbol
  getSymbolData(exchangeId: string, symbol: string): SymbolData | null {
    const state = store.getState() as any;
    const key = `${exchangeId}_${symbol}`;
    return state.exchangeData?.symbols?.[key] || null;
  }

  // Force update for a specific symbol
  async forceUpdate(exchangeId: string, symbol: string): Promise<void> {
    console.log(`🔄 Force updating ${symbol} on ${exchangeId}...`);
    await this.updateSymbolData(exchangeId, symbol);
  }
}

// Create singleton instance
export const exchangeDataService = new ExchangeDataService();

// Auto-start service when module loads
if (typeof window !== 'undefined') {
  // Only start in browser environment
  exchangeDataService.start();
}

// Export for manual control
export {ExchangeDataService};
export type {SymbolData, ExchangeDataServiceConfig};
