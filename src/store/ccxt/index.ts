// CCXT Redux Store
import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import ccxt from 'ccxt';

// Types
export interface Ticker {
  symbol: string;
  last: number;
  percentage: number;
  quoteVolume: number;
  baseVolume?: number;
  high?: number;
  low?: number;
  bid?: number;
  ask?: number;
  timestamp?: number;
}

export interface Balance {
  free: number;
  used: number;
  total: number;
}

export interface Market {
  id: string;
  symbol: string;
  base: string;
  quote: string;
  active: boolean;
  precision: {
    amount: number;
    price: number;
  };
  limits: {
    amount: {
      min: number;
      max: number;
    };
    price: {
      min: number;
      max: number;
    };
  };
}

export interface ExchangeInfo {
  id: string;
  name: string;
  countries: string[];
  version: string;
  certified: boolean;
  pro: boolean;
  has: {
    [key: string]: boolean;
  };
}

export interface Position {
  id: string;
  symbol: string;
  side: 'long' | 'short';
  size: number;
  notional: number;
  marginMode: 'cross' | 'isolated';
  leverage: number;
  unrealizedPnl: number;
  unrealizedPnlPercentage: number;
  entryPrice: number;
  markPrice: number;
  liquidationPrice: number;
  margin: number;
  marginRatio: number;
  timestamp: number;
  contracts?: number;
  contractSize?: number;
  initialMargin?: number;
  maintenanceMargin?: number;
  info?: any;
}

export interface Order {
  id: string;
  symbol: string;
  type: 'market' | 'limit' | 'stop' | 'stop_limit';
  side: 'buy' | 'sell' | 'long' | 'short';
  amount: number;
  price?: number;
  triggerPrice?: number;
  executePrice?: string | number;
  status: 'open' | 'closed' | 'canceled' | 'expired' | 'rejected';
  filled: number;
  remaining: number;
  cost: number;
  average?: number;
  marginMode: 'cross' | 'isolated';
  leverage: number;
  reduceOnly: boolean;
  triggerType?: string;
  timestamp: number;
  datetime: string;
  info?: any;
}

export interface CurrencyDetail {
  symbol: string;
  type: 'perpetual' | 'futures' | 'spot';
  price: number;
  change24h: number;
  change24hPercentage: number;
  volume24h: number;
  fundingRate: number;
  fundingCountdown: string;
  high24h: number;
  low24h: number;
  openInterest?: number;
  timestamp: number;
  info?: any;
}

export interface CCXTState {
  // Exchange info
  exchanges: ExchangeInfo[];
  selectedExchange: string | null;

  // Markets
  markets: {[exchangeId: string]: Market[]};
  marketsLoading: boolean;
  marketsError: string | null;

  // Tickers
  tickers: {[exchangeId: string]: Ticker[]};
  tickersLoading: boolean;
  tickersError: string | null;

  // Balance
  balance: {[exchangeId: string]: {[currency: string]: Balance}};
  balanceLoading: boolean;
  balanceError: string | null;

  // Positions
  positions: {[exchangeId: string]: Position[]};
  positionsLoading: boolean;
  positionsError: string | null;

  // Orders
  orders: {[exchangeId: string]: Order[]};
  ordersLoading: boolean;
  ordersError: string | null;

  // Currency Detail
  currencyDetail: {[exchangeId: string]: CurrencyDetail};
  currencyDetailLoading: boolean;
  currencyDetailError: string | null;

  // Order Submission
  orderSubmissionLoading: boolean;
  orderSubmissionError: string | null;
  lastOrderSubmission: any | null;

  // General
  loading: boolean;
  error: string | null;
}

const initialState: CCXTState = {
  exchanges: [],
  selectedExchange: null,
  markets: {},
  marketsLoading: false,
  marketsError: null,
  tickers: {},
  tickersLoading: false,
  tickersError: null,
  balance: {},
  balanceLoading: false,
  balanceError: null,
  positions: {},
  positionsLoading: false,
  positionsError: null,
  orders: {},
  ordersLoading: false,
  ordersError: null,
  currencyDetail: {},
  currencyDetailLoading: false,
  currencyDetailError: null,
  orderSubmissionLoading: false,
  orderSubmissionError: null,
  lastOrderSubmission: null,
  loading: false,
  error: null,
};

const defaultOptions = {
  market: 'swap',
  defaultType: 'swap',
};

// Async Thunks
export const fetchExchanges = createAsyncThunk(
  'ccxt/fetchExchanges',
  async () => {
    try {
      const exchangeIds = Object.keys(ccxt.exchanges);
      const exchanges: ExchangeInfo[] = exchangeIds.map(id => {
        const ExchangeClass = (ccxt as any)[id];
        if (ExchangeClass) {
          const exchange = new ExchangeClass({
            options: defaultOptions,
          });
          return {
            id,
            name: exchange.name || id,
            countries: exchange.countries || [],
            version: exchange.version || '1.0',
            certified: exchange.certified || false,
            pro: exchange.pro || false,
            has: exchange.has || {},
          };
        }
        return {
          id,
          name: id,
          countries: [],
          version: '1.0',
          certified: false,
          pro: false,
          has: {},
        };
      });
      return exchanges;
    } catch (error: any) {
      throw new Error(`Failed to fetch exchanges: ${error.message}`);
    }
  },
);

export const fetchMarkets = createAsyncThunk(
  'ccxt/fetchMarkets',
  async (exchangeId: string) => {
    try {
      const ExchangeClass = (ccxt as any)[exchangeId];
      if (!ExchangeClass) {
        throw new Error(`Exchange ${exchangeId} not found`);
      }

      const exchange = new ExchangeClass({
        options: defaultOptions,
      });

      const marketsData = await exchange.loadMarkets();

      const markets: Market[] = Object.values(marketsData).map(
        (market: any) => ({
          id: market.id,
          symbol: market.symbol,
          base: market.base,
          quote: market.quote,
          active: market.active,
          precision: {
            amount: market.precision?.amount || 8,
            price: market.precision?.price || 8,
          },
          limits: {
            amount: {
              min: market.limits?.amount?.min || 0,
              max: market.limits?.amount?.max || Number.MAX_SAFE_INTEGER,
            },
            price: {
              min: market.limits?.price?.min || 0,
              max: market.limits?.price?.max || Number.MAX_SAFE_INTEGER,
            },
          },
        }),
      );

      return {exchangeId, markets};
    } catch (error: any) {
      throw new Error(
        `Failed to fetch markets for ${exchangeId}: ${error.message}`,
      );
    }
  },
);

export const fetchOhlcvExchange = async (args: {
  exchangeId: string;
  symbol: string;
  interval: string;
  limit: number;
}) => {
  try {
    const ExchangeClass = (ccxt as any)[args.exchangeId] || ccxt.bitget;

    if (!ExchangeClass) {
      throw new Error(`Exchange ${args.exchangeId} not found`);
    }

    const exchange = new ExchangeClass({
      options: defaultOptions,
    });
    // Fetch the OHLCV array: [ timestamp, open, high, low, close, volume ]
    const ohlcvData: [number, number, number, number, number, number][] =
      await exchange.fetchOHLCV(
        args.symbol,
        args.interval,
        undefined,
        args.limit,
      );

    if (!ohlcvData.length) {
      throw new Error('No OHLCV data returned from exchange');
    }

    const ohlcv = ohlcvData.map(candle => ({
      timestamp: candle[0],
      open: candle[1],
      high: candle[2],
      low: candle[3],
      close: candle[4],
      volume: candle[5],
    }));

    return {exchangeId: args.exchangeId, ohlcv};
  } catch (error: any) {
    throw new Error(
      `Failed to fetch ohlcv for ${args.exchangeId}: ${error.message}`,
    );
  }
};

export const fetchTickerExchange = async (args: {
  exchangeId: string;
  symbol: string;
}) => {
  try {
    const ExchangeClass = (ccxt as any)[args.exchangeId] || ccxt.bitget;

    if (!ExchangeClass) {
      throw new Error(`Exchange ${args.exchangeId} not found`);
    }

    const exchange = new ExchangeClass({
      options: defaultOptions,
    });
    const tickersData = await exchange.fetchTicker(args.symbol);

    const ticker: Ticker = {
      symbol: tickersData?.info?.symbol,
      last: tickersData.last || 0,
      percentage: tickersData.percentage || 0,
      quoteVolume: tickersData.quoteVolume || 0,
      baseVolume: tickersData.baseVolume || 0,
      high: tickersData.high || 0,
      low: tickersData.low || 0,
      bid: tickersData.bid || 0,
      ask: tickersData.ask || 0,
      timestamp: tickersData.timestamp || Date.now(),
    };

    return {exchangeId: args.exchangeId, ticker};
  } catch (error: any) {
    throw new Error(
      `Failed to fetch tickers for ${args.exchangeId}: ${error.message}`,
    );
  }
};

export const fetchTicker = createAsyncThunk(
  'ccxt/fetchTicker',
  fetchTickerExchange,
);

export const fetchTickers = createAsyncThunk(
  'ccxt/fetchTickers',
  async (exchangeId: string) => {
    try {
      const ExchangeClass = (ccxt as any)[exchangeId || 'bitget'];
      if (!ExchangeClass) {
        throw new Error(`Exchange ${exchangeId} not found`);
      }

      const exchange = new ExchangeClass({
        options: defaultOptions,
      });
      const tickersData = await exchange.fetchTickers();

      const tickers: Ticker[] = Object.entries(tickersData)
        .filter(([symbol, ticker]: [string, any]) => symbol.includes('USDT'))
        .map(([symbol, ticker]: [string, any]) => ({
          symbol: ticker?.info?.symbol,
          last: ticker.last || 0,
          percentage: ticker.percentage || 0,
          quoteVolume: ticker.quoteVolume || 0,
          baseVolume: ticker.baseVolume || 0,
          high: ticker.high || 0,
          low: ticker.low || 0,
          bid: ticker.bid || 0,
          ask: ticker.ask || 0,
          timestamp: ticker.timestamp || Date.now(),
        }));

      return {exchangeId, tickers};
    } catch (error: any) {
      throw new Error(
        `Failed to fetch tickers for ${exchangeId}: ${error.message}`,
      );
    }
  },
);

export const fetchBalance = createAsyncThunk(
  'ccxt/fetchBalance',
  async ({
    exchangeKey,
    apiKey,
    secret,
    password,
    ...extractParams
  }: {
    exchangeKey: keyof typeof ccxt;
    apiKey?: string;
    secret?: string;
    password?: string;
  }) => {
    try {
      const ExchangeClass = ccxt[exchangeKey] as any;

      if (!ExchangeClass) {
        throw new Error(`Exchange ${exchangeKey} not found`);
      }

      const exchange = new ExchangeClass({
        apiKey: apiKey || '',
        secret: secret || '',
        password: password || '',
        options: defaultOptions,
        ...extractParams,
      });

      const balanceData = await exchange.fetchBalance();

      const balance: {[currency: string]: Balance} = {};
      Object.entries(balanceData).forEach(([currency, bal]: [string, any]) => {
        if (typeof bal === 'object' && bal.free !== undefined) {
          balance[currency] = {
            free: bal.free || 0,
            used: bal.used || 0,
            total: bal.total || 0,
          };
        }
      });

      return {exchangeKey, balance};
    } catch (error: any) {
      console.log(
        `Failed to fetch balance for ${exchangeKey}: ${error.message}`,
      );
    }
  },
);

export const fetchPositions = createAsyncThunk(
  'ccxt/fetchPositions',
  async ({
    exchangeKey,
    apiKey,
    secret,
    password,
    ...extractParams
  }: {
    exchangeKey: keyof typeof ccxt;
    apiKey?: string;
    secret?: string;
    password?: string;
  }) => {
    try {
      const ExchangeClass = ccxt[exchangeKey] as any;

      console.log('ExchangeClass');

      if (!ExchangeClass) {
        throw new Error(`Exchange ${exchangeKey} not found`);
      }

      const exchange = new ExchangeClass({
        apiKey: apiKey || '',
        secret: secret || '',
        password: password || '',
        options: defaultOptions,
        ...extractParams,
      });

      const positionsData = await exchange.fetchPositions();

      const positions: Position[] = positionsData.map((pos: any) => ({
        id: pos.id || `${pos.symbol}_${pos.side}`,
        symbol: pos?.info?.symbol,
        side: pos.side === 'long' ? 'long' : 'short',
        size: pos.contracts,
        notional: pos.notional || 0,
        marginMode: pos.marginMode || 'cross',
        leverage: pos.leverage || 1,
        unrealizedPnl: pos.unrealizedPnl || 0,
        unrealizedPnlPercentage: pos.percentage || 0,
        entryPrice: pos.entryPrice || 0,
        markPrice: pos.markPrice || 0,
        liquidationPrice: pos.liquidationPrice || 0,
        margin: pos?.initialMargin || 0,
        marginRatio: pos.marginRatio || 0,
        timestamp: pos.timestamp || Date.now(),
        contracts: pos.contracts,
        contractSize: pos.contractSize,
        initialMargin: pos.initialMargin,
        maintenanceMargin: pos.maintenanceMargin,
        info: pos.info,
      }));

      return {exchangeKey, positions};
    } catch (error: any) {
      throw new Error(
        `Failed to fetch positions for ${exchangeKey}: ${error.message}`,
      );
    }
  },
);

export const fetchOrders = createAsyncThunk(
  'ccxt/fetchOrders',
  async ({
    exchangeKey,
    apiKey,
    secret,
    password,
    symbol,
    ...extractParams
  }: {
    exchangeKey: keyof typeof ccxt;
    apiKey?: string;
    secret?: string;
    password?: string;
    symbol?: string;
  }) => {
    try {
      const ExchangeClass = ccxt[exchangeKey] as any;

      if (!ExchangeClass) {
        throw new Error(`Exchange ${exchangeKey} not found`);
      }

      const exchange = new ExchangeClass({
        apiKey: apiKey || '',
        secret: secret || '',
        password: password || '',
        options: defaultOptions,
        ...extractParams,
      });

      const ordersData = await exchange.fetchOpenOrders(
        undefined,
        undefined,
        100,
        {
          planType: 'profit_loss',
        },
      );

      const orders: Order[] = ordersData.map((order: any) => ({
        id: order.id,
        symbol: order.info?.symbol,
        type: order.type || 'limit',
        side: order.side,
        amount: order.amount || 0,
        price: order.price,
        triggerPrice: order.triggerPrice,
        executePrice: order.executePrice || 'Market price',
        status: order.status || 'open',
        filled: order.filled || 0,
        remaining: order.remaining || order.amount,
        cost: order.cost || 0,
        average: order.average,
        marginMode: order.marginMode || 'cross',
        leverage: order.leverage || 1,
        reduceOnly: order.reduceOnly || false,
        triggerType: order.triggerType || 'Market price',
        timestamp: order.timestamp || Date.now(),
        datetime: order.datetime || new Date().toISOString(),
        info: order.info,
      }));

      return {exchangeKey, orders};
    } catch (error: any) {
      throw new Error(
        `Failed to fetch orders for ${exchangeKey}: ${error.message}`,
      );
    }
  },
);

export const fetchCurrencyDetail = createAsyncThunk(
  'ccxt/fetchCurrencyDetail',
  async ({
    exchangeKey,
    apiKey,
    secret,
    password,
    symbol,
    ...extractParams
  }: {
    exchangeKey: keyof typeof ccxt;
    apiKey?: string;
    secret?: string;
    password?: string;
    symbol?: string;
  }) => {
    try {
      const ExchangeClass = ccxt[exchangeKey] as any;

      if (!ExchangeClass) {
        throw new Error(`Exchange ${exchangeKey} not found`);
      }

      const exchange = new ExchangeClass({
        options: defaultOptions,
        ...extractParams,
      });

      // Fetch ticker data for the symbol
      const tickerData = await exchange.fetchTicker(symbol || 'BTCUSDT');

      // Fetch funding rate if available (for perpetual contracts)
      let fundingRate = 0;
      let fundingCountdown = '00:00:00';

      const currencyDetail: CurrencyDetail = {
        symbol: tickerData.symbol,
        type: 'perpetual', // Default to perpetual for futures trading
        price: tickerData.last || tickerData.close || 0,
        change24h: tickerData.change || 0,
        change24hPercentage: tickerData.percentage || 0,
        volume24h: tickerData.quoteVolume || 0,
        fundingRate: fundingRate,
        fundingCountdown: fundingCountdown,
        high24h: tickerData.high || 0,
        low24h: tickerData.low || 0,
        openInterest: tickerData.openInterest,
        timestamp: tickerData.timestamp || Date.now(),
        info: tickerData.info,
      };

      return {exchangeKey, currencyDetail};
    } catch (error: any) {
      throw new Error(
        `Failed to fetch currency detail for ${exchangeKey}: ${error.message}`,
      );
    }
  },
);

export const submitLeverage = createAsyncThunk(
  'ccxt/submitLeverage',
  async ({
    exchangeKey,
    apiKey,
    secret,
    password,
    symbol,
    leverage,
    ...extractParams
  }: {
    exchangeKey: keyof typeof ccxt;
    apiKey?: string;
    secret?: string;
    password?: string;
    symbol: string;
    leverage: number;
  }) => {
    try {
      const ExchangeClass = ccxt[exchangeKey] as any;

      if (!ExchangeClass) {
        throw new Error(`Exchange ${exchangeKey} not found`);
      }

      const exchange = new ExchangeClass({
        apiKey: apiKey || '',
        secret: secret || '',
        password: password || '',
        options: defaultOptions,
        ...extractParams,
      });

      await exchange.setLeverage(leverage, symbol);

      return {exchangeKey, leverage};
    } catch (error: any) {
      throw new Error(
        `Failed to submit leverage for ${exchangeKey}: ${error.message}`,
      );
    }
  },
);

export const submitOrder = createAsyncThunk(
  'ccxt/submitOrder',
  async ({
    exchangeKey,
    apiKey,
    secret,
    password,
    symbol,
    type,
    side,
    amount: quote,
    price,
    takeProfitPrice,
    stopLossPrice,
    marginMode = 'cross',
    leverage = 1,
    ...extractParams
  }: {
    exchangeKey: keyof typeof ccxt;
    apiKey?: string;
    secret?: string;
    password?: string;
    symbol: string;
    type: 'market' | 'limit';
    side: 'buy' | 'sell' | 'long' | 'short';
    amount: number;
    price?: number;
    takeProfitPrice?: number;
    stopLossPrice?: number;
    marginMode?: 'cross' | 'isolated';
    leverage?: number;
  }) => {
    try {
      const ExchangeClass = ccxt[exchangeKey] as any;

      if (!ExchangeClass) {
        throw new Error(`Exchange ${exchangeKey} not found`);
      }

      const exchange = new ExchangeClass({
        apiKey: apiKey || '',
        secret: secret || '',
        password: password || '',
        options: defaultOptions,
        ...extractParams,
      });

      // Submit main order
      let orderParams = {
        tradeSide: 'open',
        timeInForce: 'GTC',
        ...(takeProfitPrice && {
          takeProfit: {
            triggerPrice: takeProfitPrice,
            price: takeProfitPrice,
            type: 'limit',
            orderType: 'limit',
          },
        }),
        ...(stopLossPrice && {
          stopLoss: {
            triggerPrice: stopLossPrice,
            price: stopLossPrice,
            type: 'limit',
            orderType: 'limit',
          },
        }),
      };

      const quoteWithLeverage = quote ? quote * (leverage || 10) : 0;
      const amount = quoteWithLeverage / (price || 1);

      console.log(
        symbol,
        leverage,
        type || 'market',
        ['long', 'buy'].includes(side) ? 'buy' : 'sell',
        amount,
        type === 'market' ? undefined : price,
        orderParams,
      );

      const order = await exchange.createOrder(
        symbol,
        type || 'market',
        ['long', 'buy'].includes(side) ? 'buy' : 'sell',
        amount,
        type === 'market' ? undefined : price,
        orderParams,
      );

      return {
        order,
        exchangeKey,
      };
    } catch (error: any) {
      throw new Error(
        `Failed to submit order for ${exchangeKey}: ${error.message}`,
      );
    }
  },
);

// Slice
const ccxtSlice = createSlice({
  name: 'ccxt',
  initialState,
  reducers: {
    resetOrderSubmission: state => {
      state.orderSubmissionLoading = false;
    },
    setSelectedExchange: (state, action: PayloadAction<string>) => {
      state.selectedExchange = action.payload;
    },
    clearError: state => {
      state.error = null;
      state.marketsError = null;
      state.tickersError = null;
      state.balanceError = null;
      state.positionsError = null;
      state.ordersError = null;
      state.currencyDetailError = null;
    },
    clearMarkets: state => {
      state.markets = {};
      state.marketsError = null;
    },
    clearTickers: state => {
      state.tickers = {};
      state.tickersError = null;
    },
    clearBalance: state => {
      state.balance = {};
      state.balanceError = null;
    },
    clearPositions: state => {
      state.positions = {};
      state.positionsError = null;
    },
    clearOrders: state => {
      state.orders = {};
      state.ordersError = null;
    },
    clearCurrencyDetail: state => {
      state.currencyDetail = {};
      state.currencyDetailError = null;
    },
    clearOrderSubmission: state => {
      state.orderSubmissionLoading = false;
      state.orderSubmissionError = null;
      state.lastOrderSubmission = null;
    },
  },
  extraReducers: builder => {
    // Fetch Exchanges
    builder
      .addCase(fetchExchanges.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchExchanges.fulfilled, (state, action) => {
        state.loading = false;
        state.exchanges = action.payload;
      })
      .addCase(fetchExchanges.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch exchanges';
      });

    // Fetch Markets
    builder
      .addCase(fetchMarkets.pending, state => {
        state.marketsLoading = true;
        state.marketsError = null;
      })
      .addCase(fetchMarkets.fulfilled, (state, action) => {
        state.marketsLoading = false;
        state.markets[action.payload.exchangeId] = action.payload.markets;
      })
      .addCase(fetchMarkets.rejected, (state, action) => {
        state.marketsLoading = false;
        state.marketsError = action.error.message || 'Failed to fetch markets';
      });

    // Fetch Tickers
    builder
      .addCase(fetchTickers.pending, state => {
        state.tickersLoading = true;
        state.tickersError = null;
      })
      .addCase(fetchTickers.fulfilled, (state, action) => {
        state.tickersLoading = false;
        state.tickers[action.payload.exchangeId] = action.payload.tickers;
      })
      .addCase(fetchTickers.rejected, (state, action) => {
        state.tickersLoading = false;
        state.tickersError = action.error.message || 'Failed to fetch tickers';
      });

    // Fetch Balance
    builder
      .addCase(fetchBalance.pending, state => {
        state.balanceLoading = true;
        state.balanceError = null;
      })
      .addCase(fetchBalance.fulfilled, (state, action) => {
        state.balanceLoading = false;
        if (action.payload) {
          state.balance[action.payload.exchangeKey] = action.payload.balance;
        }
      })
      .addCase(fetchBalance.rejected, (state, action) => {
        state.balanceLoading = false;
        state.balanceError = action.error.message || 'Failed to fetch balance';
      });

    // Fetch Positions
    builder
      .addCase(fetchPositions.pending, state => {
        state.positionsLoading = true;
        state.positionsError = null;
      })
      .addCase(fetchPositions.fulfilled, (state, action) => {
        state.positionsLoading = false;
        state.positions[action.payload.exchangeKey] = action.payload.positions;
      })
      .addCase(fetchPositions.rejected, (state, action) => {
        state.positionsLoading = false;
        state.positionsError =
          action.error.message || 'Failed to fetch positions';
      });

    // Fetch Orders
    builder
      .addCase(fetchOrders.pending, state => {
        state.ordersLoading = true;
        state.ordersError = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.ordersLoading = false;
        state.orders[action.payload.exchangeKey] = action.payload.orders;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.ordersLoading = false;
        state.ordersError = action.error.message || 'Failed to fetch orders';
      });

    builder
      .addCase(fetchCurrencyDetail.pending, (state, action: any) => {
        state.currencyDetailLoading = true;
        state.currencyDetailError = null;
        const ticker = action.meta.arg.ticker;
        const exchangeKey = action.meta.arg.exchangeKey;
        state.currencyDetail[exchangeKey] = {
          ...(state.currencyDetail[exchangeKey] || {}),
          symbol: ticker?.symbol,
          price: ticker?.last || ticker?.price,
        };
      })
      .addCase(fetchCurrencyDetail.fulfilled, (state, action) => {
        state.currencyDetailLoading = false;
        state.currencyDetail[action.payload.exchangeKey] =
          action.payload.currencyDetail;
      })
      .addCase(fetchCurrencyDetail.rejected, (state, action) => {
        state.currencyDetailLoading = false;
        state.currencyDetailError =
          action.error.message || 'Failed to fetch currency detail';
      });

    // Submit Order
    builder
      .addCase(submitOrder.pending, state => {
        state.orderSubmissionLoading = true;
        state.orderSubmissionError = null;
      })
      .addCase(submitOrder.fulfilled, (state, action) => {
        state.orderSubmissionLoading = false;
        state.lastOrderSubmission = action.payload;
      })
      .addCase(submitOrder.rejected, (state, action) => {
        state.orderSubmissionLoading = false;
        state.orderSubmissionError =
          action.error.message || 'Failed to submit order';
      });
  },
});

export const {
  setSelectedExchange,
  clearError,
  clearMarkets,
  clearTickers,
  clearBalance,
  clearPositions,
  clearOrders,
  clearCurrencyDetail,
  clearOrderSubmission,
  resetOrderSubmission,
} = ccxtSlice.actions;

export default ccxtSlice.reducer;
