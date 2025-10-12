import React, {useEffect, useRef, useCallback} from 'react';
import {useCCXT, useCCXTTickers, useCCXTMarkets} from '../store/ccxt/hooks';

interface CCXTUpdaterProps {
  // Refresh intervals (in milliseconds)
  tickersInterval?: number;
  marketsInterval?: number;
  balanceInterval?: number;
  // Auto start on mount
  autoStart?: boolean;

  // Callbacks
  onTickersUpdate?: (tickers: any[]) => void;
  onMarketsUpdate?: (markets: any[]) => void;
  onBalanceUpdate?: () => void;
  onError?: (error: string) => void;

  // Exchange to update
  exchangeId?: string;

  // Enable/disable specific updates
  enableTickersUpdate?: boolean;
  enableMarketsUpdate?: boolean;
  enableBalanceUpdate?: boolean;
}

export interface CCXTUpdaterRef {
  start: () => void;
  stop: () => void;
  refresh: () => Promise<void>;
  updateTickers: () => Promise<void>;
  updateMarkets: () => Promise<void>;
  updateBalance: () => Promise<void>;
}

const CCXTUpdater = React.forwardRef<CCXTUpdaterRef, CCXTUpdaterProps>(
  (
    {
      tickersInterval = 30000, // 30 seconds default
      balanceInterval = 30000, // 30 seconds default
      marketsInterval = 300000, // 5 minutes default
      autoStart = true,
      onTickersUpdate,
      onMarketsUpdate,
      onBalanceUpdate,
      onError,
      exchangeId,
      enableTickersUpdate = true,
      enableMarketsUpdate = false,
      enableBalanceUpdate = false,
    },
    ref,
  ) => {
    const tickersIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const marketsIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const balanceIntervalRef = useRef<NodeJS.Timeout | null>(null);

    const isUpdatingRef = useRef(false);
    const isUpdatingBalanceRef = useRef(false);

    // CCXT hooks
    const {selectedExchange, selectExchange, loadBalance} = useCCXT();

    const {tickers, tickersLoading, tickersError, loadTickers} =
      useCCXTTickers();

    const {markets, marketsLoading, marketsError, loadMarkets} =
      useCCXTMarkets();

    // Get the exchange to use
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

    // Balance update callback
    useEffect(() => {
      if (onBalanceUpdate) {
        onBalanceUpdate();
      }
    }, [onBalanceUpdate]);

    // Tickers update callback
    useEffect(() => {
      if (tickers.length > 0 && onTickersUpdate) {
        onTickersUpdate(tickers);
      }
    }, [tickers, onTickersUpdate]);

    // Markets update callback
    useEffect(() => {
      if (markets.length > 0 && onMarketsUpdate) {
        onMarketsUpdate(markets);
      }
    }, [markets, onMarketsUpdate]);

    // Update tickers function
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

    // Update tickers function
    const updateBalance = useCallback(async () => {
      if (isUpdatingBalanceRef.current) {
        return;
      }

      try {
        isUpdatingBalanceRef.current = true;
        await loadBalance();
      } catch (error) {
        console.error('Failed to update balance:', error);
        if (onError) {
          onError(`Failed to update balance: ${error.message}`);
        }
      } finally {
        isUpdatingBalanceRef.current = false;
      }
    }, [loadBalance, onError]);

    // Update markets function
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

    // Start tickers interval
    const startTickersInterval = useCallback(() => {
      if (tickersIntervalRef.current) {
        clearInterval(tickersIntervalRef.current);
      }

      if (enableTickersUpdate && targetExchange) {
        tickersIntervalRef.current = setInterval(() => {
          updateTickers();
        }, tickersInterval);
      }
    }, [enableTickersUpdate, targetExchange, tickersInterval, updateTickers]);

    // Start balance interval
    const startBalanceInterval = useCallback(() => {
      if (balanceIntervalRef.current) {
        clearInterval(balanceIntervalRef.current);
      }

      if (enableBalanceUpdate && targetExchange) {
        balanceIntervalRef.current = setInterval(() => {
          updateBalance();
        }, marketsInterval);
      }
    }, [enableBalanceUpdate, targetExchange, balanceInterval, updateBalance]);

    // Start markets interval
    const startMarketsInterval = useCallback(() => {
      if (marketsIntervalRef.current) {
        clearInterval(marketsIntervalRef.current);
      }

      if (enableMarketsUpdate && targetExchange) {
        marketsIntervalRef.current = setInterval(() => {
          updateMarkets();
        }, marketsInterval);
      }
    }, [enableMarketsUpdate, targetExchange, marketsInterval, updateMarkets]);

    // Start all intervals
    const start = useCallback(() => {
      startTickersInterval();
      startMarketsInterval();
      startBalanceInterval();
    }, [startTickersInterval, startMarketsInterval, startBalanceInterval]);

    // Stop all intervals
    const stop = useCallback(() => {
      if (tickersIntervalRef.current) {
        clearInterval(tickersIntervalRef.current);
        tickersIntervalRef.current = null;
      }
      if (marketsIntervalRef.current) {
        clearInterval(marketsIntervalRef.current);
        marketsIntervalRef.current = null;
      }
      if (balanceIntervalRef.current) {
        clearInterval(balanceIntervalRef.current);
        balanceIntervalRef.current = null;
      }
    }, []);

    // Manual refresh function
    const refresh = useCallback(async () => {
      const promises = [];

      if (enableTickersUpdate) {
        promises.push(updateTickers());
      }

      if (enableMarketsUpdate) {
        promises.push(updateMarkets());
      }

      if (enableBalanceUpdate) {
        promises.push(updateBalance());
      }

      await Promise.all(promises);
    }, [
      enableTickersUpdate,
      enableMarketsUpdate,
      enableBalanceUpdate,
      updateTickers,
      updateMarkets,
      updateBalance,
    ]);

    // Auto start on mount
    useEffect(() => {
      console.log({
        autoStart,
        targetExchange,
      });
      if (autoStart && targetExchange) {
        // Initial load
        if (enableTickersUpdate) {
          updateTickers();
        }
        if (enableMarketsUpdate) {
          updateMarkets();
        }

        if (enableBalanceUpdate) {
          updateBalance();
        }

        // Start intervals
        start();
      }

      return () => {
        stop();
      };
    }, [
      autoStart,
      targetExchange,
      enableTickersUpdate,
      enableMarketsUpdate,
      enableBalanceUpdate,
      updateTickers,
      updateMarkets,
      updateBalance,
      start,
      stop,
    ]);

    // Restart intervals when exchange changes
    useEffect(() => {
      if (targetExchange && autoStart) {
        stop();
        start();
      }
    }, [targetExchange, autoStart, start, stop]);

    // Expose methods for external control
    React.useImperativeHandle(ref, () => ({
      start,
      stop,
      refresh,
      updateTickers,
      updateMarkets,
      updateBalance,
    }));

    // This component doesn't render anything
    return null;
  },
);

CCXTUpdater.displayName = 'CCXTUpdater';

// Hook version for easier usage
export const useCCXTUpdater = (props: CCXTUpdaterProps) => {
  const updaterRef = useRef<CCXTUpdaterRef>(null);

  const start = useCallback(() => {
    if (updaterRef.current) {
      updaterRef.current.start();
    }
  }, []);

  const stop = useCallback(() => {
    if (updaterRef.current) {
      updaterRef.current.stop();
    }
  }, []);

  const refresh = useCallback(() => {
    if (updaterRef.current) {
      updaterRef.current.refresh();
    }
  }, []);

  const updateTickers = useCallback(() => {
    if (updaterRef.current) {
      updaterRef.current.updateTickers();
    }
  }, []);

  const updateMarkets = useCallback(() => {
    if (updaterRef.current) {
      updaterRef.current.updateMarkets();
    }
  }, []);

  const updateBalance = useCallback(() => {
    if (updaterRef.current) {
      updaterRef.current.updateBalance();
    }
  }, []);

  return {
    updaterRef,
    start,
    stop,
    refresh,
    updateTickers,
    updateMarkets,
    updateBalance,
  };
};

export default CCXTUpdater;
