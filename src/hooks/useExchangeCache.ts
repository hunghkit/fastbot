// Hook for managing exchange data cache
import {useState, useEffect, useCallback} from 'react';
import {exchangeDataCache, getCacheStats} from '../utils/exchangeDataCache';

interface CacheStats {
  tickerCacheSize: number;
  ohlcvCacheSize: number;
  tickerKeys: string[];
  ohlcvKeys: string[];
}

interface UseExchangeCacheReturn {
  cacheStats: CacheStats;
  refreshCacheStats: () => void;
  clearCache: () => void;
  isRateLimited: (
    exchangeId: string,
    symbol: string,
    type: 'ticker' | 'ohlcv',
    interval?: string,
  ) => boolean;
}

export const useExchangeCache = (): UseExchangeCacheReturn => {
  const [cacheStats, setCacheStats] = useState<CacheStats>({
    tickerCacheSize: 0,
    ohlcvCacheSize: 0,
    tickerKeys: [],
    ohlcvKeys: [],
  });

  const refreshCacheStats = useCallback(() => {
    const stats = getCacheStats();
    setCacheStats(stats);
  }, []);

  const clearCache = useCallback(() => {
    exchangeDataCache.clearAllCache();
    refreshCacheStats();
  }, [refreshCacheStats]);

  const isRateLimited = useCallback(
    (
      exchangeId: string,
      symbol: string,
      type: 'ticker' | 'ohlcv',
      interval?: string,
    ): boolean => {
      if (type === 'ticker') {
        return !exchangeDataCache.canRequestTicker(exchangeId, symbol);
      } else if (type === 'ohlcv' && interval) {
        return !exchangeDataCache.canRequestOhlcv(exchangeId, symbol, interval);
      }
      return false;
    },
    [],
  );

  // Update cache stats every 30 seconds
  useEffect(() => {
    refreshCacheStats();

    const interval = setInterval(() => {
      refreshCacheStats();
    }, 30000);

    return () => clearInterval(interval);
  }, [refreshCacheStats]);

  return {
    cacheStats,
    refreshCacheStats,
    clearCache,
    isRateLimited,
  };
};
