// Custom hook for CCXT Updater
import {useEffect, useRef, useCallback, useState} from 'react';
import {useCCXT, useCCXTTickers, useCCXTMarkets} from '../store/ccxt/hooks';

interface UseCCXTUpdaterOptions {
  // Exchange to use
  exchangeId?: string;

  // Auto refresh settings
  enableAutoRefresh?: boolean;
  tickersInterval?: number;
  marketsInterval?: number;

  // Callbacks
  onTickersUpdate?: (tickers: any[]) => void;
  onMarketsUpdate?: (markets: any[]) => void;
  onError?: (error: string) => void;
}

export const useCCXTUpdater = (options: UseCCXTUpdaterOptions = {}) => {
  const {
    exchangeId,
    enableAutoRefresh = true,
    tickersInterval = 30000,
    marketsInterval = 300000,
    onTickersUpdate,
    onMarketsUpdate,
    onError,
  } = options;

  const tickersIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const marketsIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isUpdatingRef = useRef(false);
  const [isActive, setIsActive] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [updateCount, setUpdateCount] = useState(0);

  // CCXT hooks
  const {selectedExchange, selectExchange} = useCCXT();
  const {tickers, tickersLoading, tickersError, loadTickers} = useCCXTTickers();
  const {markets, marketsLoading, marketsError, loadMarkets} = useCCXTMarkets();

  const targetExchange = exchangeId || selectedExchange;

  // Set selected exchange if provided
  useEffect(() => {
    if (exchangeId && exchangeId !== selectedExchange) {
      selectExchange(exchangeId);
    }
  }, [exchangeId, selectedExchange, selectExchange]);

  // Error handling
  useEffect(() => {
    if (tickersError && onError) {
      onError(`Tickers error: ${tickersError}`);
    }
  }, [tickersError, onError]);

  useEffect(() => {
    if (marketsError && onError) {
      onError(`Markets error: ${marketsError}`);
    }
  }, [marketsError, onError]);

  // Update callbacks
  useEffect(() => {
    if (tickers.length > 0 && onTickersUpdate) {
      onTickersUpdate(tickers);
      setLastUpdate(new Date());
      setUpdateCount(prev => prev + 1);
    }
  }, [tickers, onTickersUpdate]);

  useEffect(() => {
    if (markets.length > 0 && onMarketsUpdate) {
      onMarketsUpdate(markets);
      setLastUpdate(new Date());
      setUpdateCount(prev => prev + 1);
    }
  }, [markets, onMarketsUpdate]);

  // Update functions
  const updateTickers = useCallback(async () => {
    if (!targetExchange || tickersLoading || isUpdatingRef.current) {
      return;
    }

    try {
      isUpdatingRef.current = true;
      await loadTickers(targetExchange);
    } catch (error) {
      console.error('Failed to update tickers:', error);
      if (onError) {
        onError(`Failed to update tickers: ${error.message}`);
      }
    } finally {
      isUpdatingRef.current = false;
    }
  }, [targetExchange, tickersLoading, loadTickers, onError]);

  const updateMarkets = useCallback(async () => {
    if (!targetExchange || marketsLoading || isUpdatingRef.current) {
      return;
    }

    try {
      isUpdatingRef.current = true;
      await loadMarkets(targetExchange);
    } catch (error) {
      console.error('Failed to update markets:', error);
      if (onError) {
        onError(`Failed to update markets: ${error.message}`);
      }
    } finally {
      isUpdatingRef.current = false;
    }
  }, [targetExchange, marketsLoading, loadMarkets, onError]);

  // Start intervals
  const start = useCallback(() => {
    if (tickersIntervalRef.current) {
      clearInterval(tickersIntervalRef.current);
    }
    if (marketsIntervalRef.current) {
      clearInterval(marketsIntervalRef.current);
    }

    if (enableAutoRefresh && targetExchange) {
      // Tickers interval
      tickersIntervalRef.current = setInterval(() => {
        updateTickers();
      }, tickersInterval);

      // Markets interval
      marketsIntervalRef.current = setInterval(() => {
        updateMarkets();
      }, marketsInterval);

      setIsActive(true);
    }
  }, [
    enableAutoRefresh,
    targetExchange,
    tickersInterval,
    marketsInterval,
    updateTickers,
    updateMarkets,
  ]);

  // Stop intervals
  const stop = useCallback(() => {
    if (tickersIntervalRef.current) {
      clearInterval(tickersIntervalRef.current);
      tickersIntervalRef.current = null;
    }
    if (marketsIntervalRef.current) {
      clearInterval(marketsIntervalRef.current);
      marketsIntervalRef.current = null;
    }
    setIsActive(false);
  }, []);

  // Manual refresh
  const refresh = useCallback(async () => {
    const promises = [updateTickers(), updateMarkets()];
    await Promise.all(promises);
  }, [updateTickers, updateMarkets]);

  // Auto start/stop based on options
  useEffect(() => {
    if (enableAutoRefresh && targetExchange) {
      // Initial load
      updateTickers();
      updateMarkets();

      // Start intervals
      start();
    } else {
      stop();
    }

    return () => {
      stop();
    };
  }, [
    enableAutoRefresh,
    targetExchange,
    start,
    stop,
    updateTickers,
    updateMarkets,
  ]);

  // Restart when exchange changes
  useEffect(() => {
    if (targetExchange && enableAutoRefresh) {
      stop();
      start();
    }
  }, [targetExchange, enableAutoRefresh, start, stop]);

  return {
    // State
    isActive,
    lastUpdate,
    updateCount,
    targetExchange,

    // Data
    tickers,
    markets,
    tickersLoading,
    marketsLoading,

    // Controls
    start,
    stop,
    refresh,
    updateTickers,
    updateMarkets,
  };
};
