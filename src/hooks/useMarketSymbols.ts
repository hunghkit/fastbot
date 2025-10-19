import {useSelector, useDispatch} from 'react-redux';
import {useEffect, useCallback} from 'react';
import {
  selectTickersByExchange,
  selectTickersLoading,
  selectSelectedExchange,
  selectExchanges,
} from '../store/ccxt/selectors';
import {fetchTickers} from '../store/ccxt';
import {Ticker} from '../store/ccxt';

export const useMarketSymbols = (
  filter?: {
    minVolume?: number;
    whitelist?: string[];
    blacklist?: string[];
  } = {
    minVolume: 10000000,
    whitelist: [],
    blacklist: [],
  },
) => {
  const dispatch = useDispatch();
  const tickers = useSelector(selectTickersByExchange);
  const loading = useSelector(selectTickersLoading);
  const selectedExchange = useSelector(selectSelectedExchange);
  const exchanges = useSelector(selectExchanges);

  // Auto-load tickers when needed
  const loadTickers = useCallback(
    (exchangeId: string) => {
      dispatch(fetchTickers(exchangeId) as any);
    },
    [dispatch],
  );

  // Auto-load tickers on mount or when no tickers available
  useEffect(() => {
    if (!loading && tickers.length === 0 && selectedExchange) {
      console.log(`🔄 Auto-loading tickers for ${selectedExchange}`);
      loadTickers(selectedExchange);
    }
  }, [loading, tickers.length, selectedExchange, loadTickers]);

  // Convert tickers to our format and remove duplicates by symbol
  const marketSymbols = tickers.reduce((acc: Ticker[], ticker) => {
    if (
      (filter?.minVolume && ticker.quoteVolume < filter?.minVolume) ||
      (filter?.blacklist && filter?.blacklist.includes(ticker.symbol))
    ) {
      return acc;
    }

    const symbol = ticker.symbol.replace('/', ''); // Convert BTC/USDT to BTCUSDT

    // Check if we already have this symbol
    const existingIndex = acc.findIndex(t => t.symbol === symbol);

    if (existingIndex === -1) {
      // Add new symbol
      acc.push({
        ...ticker,
        symbol: symbol,
      });
    } else {
      // Keep the one with higher volume
      const existing = acc[existingIndex];
      if ((ticker.quoteVolume || 0) > (existing.quoteVolume || 0)) {
        acc[existingIndex] = {
          ...ticker,
          symbol: symbol,
        };
      }
    }

    return acc;
  }, []);

  // Sort by volume
  const sortedSymbols = marketSymbols.sort(
    (a, b) => (b.quoteVolume || 0) - (a.quoteVolume || 0),
  );

  return {
    marketSymbols: sortedSymbols,
    loading,
    error: null,
    refetch: loadTickers,
    loadTickers,
  };
};
