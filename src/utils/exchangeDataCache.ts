// Cache system for exchange data to prevent excessive API requests
// Minimum 10 seconds between requests for the same symbol

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  exchangeId: string;
  symbol: string;
}

interface CacheConfig {
  tickerTTL: number; // Time to live for ticker data (in milliseconds)
  ohlcvTTL: number; // Time to live for OHLCV data (in milliseconds)
  minRequestInterval: number; // Minimum interval between requests (in milliseconds)
}

class ExchangeDataCache {
  private tickerCache = new Map<string, CacheEntry<any>>();
  private ohlcvCache = new Map<string, CacheEntry<any>>();
  private lastRequestTime = new Map<string, number>();

  private config: CacheConfig = {
    tickerTTL: 30000, // 30 seconds for ticker data
    ohlcvTTL: 60000, // 60 seconds for OHLCV data
    minRequestInterval: 10000, // 10 seconds minimum between requests
  };

  // Generate cache key for ticker data
  private getTickerKey(exchangeId: string, symbol: string): string {
    return `ticker_${exchangeId}_${symbol}`;
  }

  // Generate cache key for OHLCV data
  private getOhlcvKey(
    exchangeId: string,
    symbol: string,
    interval: string,
  ): string {
    return `ohlcv_${exchangeId}_${symbol}_${interval}`;
  }

  // Check if enough time has passed since last request
  private canMakeRequest(key: string): boolean {
    const lastTime = this.lastRequestTime.get(key);
    if (!lastTime) return true;

    const now = Date.now();
    return now - lastTime >= this.config.minRequestInterval;
  }

  // Update last request time
  private updateRequestTime(key: string): void {
    this.lastRequestTime.set(key, Date.now());
  }

  // Check if cache entry is still valid
  private isCacheValid<T>(entry: CacheEntry<T>, ttl: number): boolean {
    const now = Date.now();
    return now - entry.timestamp < ttl;
  }

  // Get ticker data from cache
  getTicker(exchangeId: string, symbol: string): any | null {
    const key = this.getTickerKey(exchangeId, symbol);
    const entry = this.tickerCache.get(key);

    if (entry && this.isCacheValid(entry, this.config.tickerTTL)) {
      console.log(`📦 Cache HIT for ticker ${symbol} on ${exchangeId}`);
      return entry.data;
    }

    if (entry) {
      console.log(`⏰ Cache EXPIRED for ticker ${symbol} on ${exchangeId}`);
      this.tickerCache.delete(key);
    }

    return null;
  }

  // Set ticker data in cache
  setTicker(exchangeId: string, symbol: string, data: any): void {
    const key = this.getTickerKey(exchangeId, symbol);
    this.tickerCache.set(key, {
      data,
      timestamp: Date.now(),
      exchangeId,
      symbol,
    });
    console.log(`💾 Cached ticker data for ${symbol} on ${exchangeId}`);
  }

  // Get OHLCV data from cache
  getOhlcv(exchangeId: string, symbol: string, interval: string): any | null {
    const key = this.getOhlcvKey(exchangeId, symbol, interval);
    const entry = this.ohlcvCache.get(key);

    if (entry && this.isCacheValid(entry, this.config.ohlcvTTL)) {
      console.log(
        `📦 Cache HIT for OHLCV ${symbol} ${interval} on ${exchangeId}`,
      );
      return entry.data;
    }

    if (entry) {
      console.log(
        `⏰ Cache EXPIRED for OHLCV ${symbol} ${interval} on ${exchangeId}`,
      );
      this.ohlcvCache.delete(key);
    }

    return null;
  }

  // Set OHLCV data in cache
  setOhlcv(
    exchangeId: string,
    symbol: string,
    interval: string,
    data: any,
  ): void {
    const key = this.getOhlcvKey(exchangeId, symbol, interval);
    this.ohlcvCache.set(key, {
      data,
      timestamp: Date.now(),
      exchangeId,
      symbol,
    });
    console.log(
      `💾 Cached OHLCV data for ${symbol} ${interval} on ${exchangeId}`,
    );
  }

  // Check if we can make a request (rate limiting)
  canRequestTicker(exchangeId: string, symbol: string): boolean {
    const key = this.getTickerKey(exchangeId, symbol);
    return this.canMakeRequest(key);
  }

  canRequestOhlcv(
    exchangeId: string,
    symbol: string,
    interval: string,
  ): boolean {
    const key = this.getOhlcvKey(exchangeId, symbol, interval);
    return this.canMakeRequest(key);
  }

  // Update request time after making a request
  updateTickerRequestTime(exchangeId: string, symbol: string): void {
    const key = this.getTickerKey(exchangeId, symbol);
    this.updateRequestTime(key);
  }

  updateOhlcvRequestTime(
    exchangeId: string,
    symbol: string,
    interval: string,
  ): void {
    const key = this.getOhlcvKey(exchangeId, symbol, interval);
    this.updateRequestTime(key);
  }

  // Get cache statistics
  getCacheStats(): {
    tickerCacheSize: number;
    ohlcvCacheSize: number;
    tickerKeys: string[];
    ohlcvKeys: string[];
  } {
    return {
      tickerCacheSize: this.tickerCache.size,
      ohlcvCacheSize: this.ohlcvCache.size,
      tickerKeys: Array.from(this.tickerCache.keys()),
      ohlcvKeys: Array.from(this.ohlcvCache.keys()),
    };
  }

  // Clear expired cache entries
  clearExpiredEntries(): void {
    const now = Date.now();

    // Clear expired ticker entries
    for (const [key, entry] of this.tickerCache.entries()) {
      if (!this.isCacheValid(entry, this.config.tickerTTL)) {
        this.tickerCache.delete(key);
        console.log(`🗑️ Cleared expired ticker cache: ${key}`);
      }
    }

    // Clear expired OHLCV entries
    for (const [key, entry] of this.ohlcvCache.entries()) {
      if (!this.isCacheValid(entry, this.config.ohlcvTTL)) {
        this.ohlcvCache.delete(key);
        console.log(`🗑️ Cleared expired OHLCV cache: ${key}`);
      }
    }
  }

  // Clear all cache
  clearAllCache(): void {
    this.tickerCache.clear();
    this.ohlcvCache.clear();
    this.lastRequestTime.clear();
    console.log(`🧹 Cleared all cache`);
  }

  // Update configuration
  updateConfig(newConfig: Partial<CacheConfig>): void {
    this.config = {...this.config, ...newConfig};
    console.log(`⚙️ Updated cache config:`, this.config);
  }
}

// Create singleton instance
export const exchangeDataCache = new ExchangeDataCache();

// Auto-cleanup expired entries every 5 minutes
setInterval(() => {
  exchangeDataCache.clearExpiredEntries();
}, 5 * 60 * 1000);

// Enhanced fetch functions with caching
export const fetchTickerWithCache = async (args: {
  exchangeId: string;
  symbol: string;
}): Promise<{exchangeId: string; ticker: any}> => {
  const {exchangeId, symbol} = args;

  // Check cache first
  const cachedData = exchangeDataCache.getTicker(exchangeId, symbol);
  if (cachedData) {
    return {exchangeId, ticker: cachedData};
  }

  // Check rate limiting
  if (!exchangeDataCache.canRequestTicker(exchangeId, symbol)) {
    console.log(
      `⏳ Rate limited: ${symbol} on ${exchangeId}, using stale data if available`,
    );
    // Return stale data if available
    const staleData = exchangeDataCache.getTicker(exchangeId, symbol);
    if (staleData) {
      return {exchangeId, ticker: staleData};
    }
    throw new Error(`Rate limited for ${symbol} on ${exchangeId}`);
  }

  // Import fetchTickerExchange dynamically to avoid circular dependency
  const {fetchTickerExchange} = await import('../store/ccxt');

  try {
    const result = await fetchTickerExchange(args);

    // Cache the result
    exchangeDataCache.setTicker(exchangeId, symbol, result.ticker);
    exchangeDataCache.updateTickerRequestTime(exchangeId, symbol);

    return result;
  } catch (error) {
    console.error(
      `Failed to fetch ticker for ${symbol} on ${exchangeId}:`,
      error,
    );
    throw error;
  }
};

export const fetchOhlcvWithCache = async (args: {
  exchangeId: string;
  symbol: string;
  interval: string;
  limit: number;
}): Promise<{exchangeId: string; ohlcv: any[]}> => {
  const {exchangeId, symbol, interval} = args;

  // Check cache first
  const cachedData = exchangeDataCache.getOhlcv(exchangeId, symbol, interval);
  if (cachedData) {
    return {exchangeId, ohlcv: cachedData};
  }

  // Check rate limiting
  if (!exchangeDataCache.canRequestOhlcv(exchangeId, symbol, interval)) {
    console.log(
      `⏳ Rate limited: ${symbol} ${interval} on ${exchangeId}, using stale data if available`,
    );
    // Return stale data if available
    const staleData = exchangeDataCache.getOhlcv(exchangeId, symbol, interval);
    if (staleData) {
      return {exchangeId, ohlcv: staleData};
    }
    throw new Error(`Rate limited for ${symbol} ${interval} on ${exchangeId}`);
  }

  // Import fetchOhlcvExchange dynamically to avoid circular dependency
  const {fetchOhlcvExchange} = await import('../store/ccxt');

  try {
    const result = await fetchOhlcvExchange(args);

    // Cache the result
    exchangeDataCache.setOhlcv(exchangeId, symbol, interval, result.ohlcv);
    exchangeDataCache.updateOhlcvRequestTime(exchangeId, symbol, interval);

    return result;
  } catch (error) {
    console.error(
      `Failed to fetch OHLCV for ${symbol} ${interval} on ${exchangeId}:`,
      error,
    );
    throw error;
  }
};

// Utility function to get cache statistics
export const getCacheStats = () => {
  return exchangeDataCache.getCacheStats();
};

// Utility function to clear cache
export const clearCache = () => {
  exchangeDataCache.clearAllCache();
};
