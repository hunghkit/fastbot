import {createSelector} from '@reduxjs/toolkit';
import {RootState} from '../index';

// Base selectors
export const selectCCXTState = (state: RootState) => state.ccxt;

export const selectExchanges = createSelector(
  [selectCCXTState],
  ccxt => ccxt.exchanges,
);

export const selectSelectedExchange = createSelector(
  [selectCCXTState],
  ccxt => ccxt.selectedExchange,
);

export const selectMarkets = createSelector(
  [selectCCXTState],
  ccxt => ccxt.markets,
);

export const selectTickers = createSelector(
  [selectCCXTState],
  ccxt => ccxt.tickers,
);

export const selectBalance = createSelector(
  [selectCCXTState],
  ccxt => ccxt.balance,
);

export const selectLoading = createSelector(
  [selectCCXTState],
  ccxt => ccxt.loading,
);

export const selectError = createSelector(
  [selectCCXTState],
  ccxt => ccxt.error,
);

// Derived selectors
export const selectMarketsByExchange = createSelector(
  [selectMarkets, selectSelectedExchange],
  (markets, selectedExchange) => {
    if (!selectedExchange) return [];
    return markets[selectedExchange] || [];
  },
);

export const selectTickersByExchange = createSelector(
  [selectTickers, selectSelectedExchange],
  (tickers, selectedExchange) => {
    if (!selectedExchange) return [];
    return tickers[selectedExchange] || [];
  },
);

export const selectBalanceByExchange = createSelector(
  [selectBalance, selectSelectedExchange],
  (balance, selectedExchange) => {
    if (!selectedExchange) return {};
    return balance[selectedExchange] || {};
  },
);

export const selectUSDTTickers = createSelector(
  [selectTickersByExchange],
  tickers => {
    return tickers.filter(ticker => ticker.symbol.includes('/USDT'));
  },
);

export const selectTopTickers = createSelector([selectUSDTTickers], tickers => {
  return tickers
    .sort((a, b) => Math.abs(b.percentage) - Math.abs(a.percentage))
    .slice(0, 20);
});

export const selectTickersByVolume = createSelector(
  [selectUSDTTickers],
  tickers => {
    return tickers.sort((a, b) => b.quoteVolume - a.quoteVolume).slice(0, 20);
  },
);

export const selectExchangeInfo = createSelector(
  [selectExchanges, selectSelectedExchange],
  (exchanges, selectedExchange) => {
    if (!selectedExchange) return null;
    return exchanges.find(exchange => exchange.id === selectedExchange) || null;
  },
);

export const selectMarketsLoading = createSelector(
  [selectCCXTState],
  ccxt => ccxt.marketsLoading,
);

export const selectTickersLoading = createSelector(
  [selectCCXTState],
  ccxt => ccxt.tickersLoading,
);

export const selectBalanceLoading = createSelector(
  [selectCCXTState],
  ccxt => ccxt.balanceLoading,
);

export const selectMarketsError = createSelector(
  [selectCCXTState],
  ccxt => ccxt.marketsError,
);

export const selectTickersError = createSelector(
  [selectCCXTState],
  ccxt => ccxt.tickersError,
);

export const selectBalanceError = createSelector(
  [selectCCXTState],
  ccxt => ccxt.balanceError,
);

// Search selectors
export const selectTickersBySymbol = createSelector(
  [selectTickersByExchange, (state: RootState, symbol: string) => symbol],
  (tickers, symbol) => {
    return tickers.filter(ticker =>
      ticker.symbol.toLowerCase().includes(symbol.toLowerCase()),
    );
  },
);

export const selectMarketsBySymbol = createSelector(
  [selectMarketsByExchange, (state: RootState, symbol: string) => symbol],
  (markets, symbol) => {
    return markets.filter(market =>
      market.symbol.toLowerCase().includes(symbol.toLowerCase()),
    );
  },
);

// Statistics selectors
export const selectTickerStats = createSelector(
  [selectTickersByExchange],
  tickers => {
    if (tickers.length === 0) return null;

    const totalVolume = tickers.reduce(
      (sum, ticker) => sum + ticker.quoteVolume,
      0,
    );
    const avgPercentage =
      tickers.reduce((sum, ticker) => sum + ticker.percentage, 0) /
      tickers.length;
    const positiveCount = tickers.filter(
      ticker => ticker.percentage > 0,
    ).length;
    const negativeCount = tickers.filter(
      ticker => ticker.percentage < 0,
    ).length;

    return {
      totalTickers: tickers.length,
      totalVolume,
      avgPercentage,
      positiveCount,
      negativeCount,
      positiveRatio: positiveCount / tickers.length,
    };
  },
);

export const selectBalanceStats = createSelector(
  [selectBalanceByExchange],
  balance => {
    const currencies = Object.keys(balance);
    const totalValue = currencies.reduce((sum, currency) => {
      return sum + balance[currency].total;
    }, 0);

    return {
      currencies: currencies.length,
      totalValue,
      currenciesList: currencies,
    };
  },
);
