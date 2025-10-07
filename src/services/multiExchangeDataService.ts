import {createAsyncThunk} from '@reduxjs/toolkit';
import ccxt from 'ccxt';
import {RootState} from '../index';

// Types for multi-exchange data
export interface MultiExchangeBalance {
  [exchangeKey: string]: {
    [currency: string]: {
      free: number;
      used: number;
      total: number;
    };
  };
}

export interface MultiExchangePosition {
  [exchangeKey: string]: Array<{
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
  }>;
}

export interface MultiExchangeOrder {
  [exchangeKey: string]: Array<{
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
    datetime?: string;
    info?: any;
  }>;
}

// Async thunk to fetch balance from specific exchange
export const fetchBalanceByExchangeKey = createAsyncThunk(
  'multiExchange/fetchBalanceByExchangeKey',
  async (
    {
      exchangeKey,
      exchangeId,
    }: {
      exchangeKey: string;
      exchangeId: string;
    },
    {getState, rejectWithValue},
  ) => {
    try {
      const state = getState() as RootState;
      const exchange = state.exchange.exchanges.find(
        ex => ex.id === exchangeId,
      );

      if (!exchange) {
        throw new Error(`Exchange with ID ${exchangeId} not found`);
      }

      const ExchangeClass = (ccxt as any)[exchangeKey.toLowerCase()];

      if (!ExchangeClass) {
        throw new Error(`Exchange ${exchangeKey} not supported`);
      }

      const exchangeInstance = new ExchangeClass({
        apiKey: exchange.apiKey,
        secret: exchange.apiSecretKey,
        password: exchange.password,
        sandbox: false,
        enableRateLimit: true,
        options: {
          defaultType: 'swap',
        },
      });

      const balanceData = await exchangeInstance.fetchBalance();

      const balance: {[currency: string]: any} = {};
      Object.entries(balanceData).forEach(([currency, bal]: [string, any]) => {
        if (typeof bal === 'object' && bal.free !== undefined) {
          balance[currency] = {
            free: bal.free || 0,
            used: bal.used || 0,
            total: bal.total || 0,
          };
        }
      });

      return {
        apiKey: exchange.apiKey,
        exchangeKey: exchangeKey.toLowerCase(),
        exchangeId,
        exchangeName: exchange.exchangeName,
        balance,
        timestamp: Date.now(),
      };
    } catch (error: any) {
      console.error(`Failed to fetch balance for ${exchangeKey}:`, error);
      return rejectWithValue({
        exchangeKey: exchangeKey.toLowerCase(),
        exchangeId,
        error: error.message,
      });
    }
  },
);

// Async thunk to fetch positions from specific exchange
export const fetchPositionsByExchangeKey = createAsyncThunk(
  'multiExchange/fetchPositionsByExchangeKey',
  async (
    {
      exchangeKey,
      exchangeId,
    }: {
      exchangeKey: string;
      exchangeId: string;
    },
    {getState, rejectWithValue},
  ) => {
    try {
      const state = getState() as RootState;
      const exchange = state.exchange.exchanges.find(
        ex => ex.id === exchangeId,
      );

      if (!exchange) {
        throw new Error(`Exchange with ID ${exchangeId} not found`);
      }

      const ExchangeClass = (ccxt as any)[exchangeKey.toLowerCase()];

      if (!ExchangeClass) {
        throw new Error(`Exchange ${exchangeKey} not supported`);
      }

      const exchangeInstance = new ExchangeClass({
        apiKey: exchange.apiKey,
        secret: exchange.apiSecretKey,
        password: exchange.password,
        sandbox: false,
        enableRateLimit: true,
        options: {
          defaultType: 'swap',
        },
      });

      const positionsData = await exchangeInstance.fetchPositions();

      const positions = positionsData.map((pos: any) => ({
        id: pos.id || `${pos.symbol}_${pos.side}`,
        symbol: pos.info?.symbol || pos.symbol,
        side: pos.side === 'long' ? 'long' : 'short',
        size: pos.contracts || pos.size || 0,
        notional: pos.notional || 0,
        marginMode: pos.marginMode || 'cross',
        leverage: pos.leverage || 1,
        unrealizedPnl: pos.unrealizedPnl || 0,
        unrealizedPnlPercentage: pos.percentage || 0,
        entryPrice: pos.entryPrice || 0,
        markPrice: pos.markPrice || 0,
        liquidationPrice: pos.liquidationPrice || 0,
        margin: pos.initialMargin || 0,
        marginRatio: pos.marginRatio || 0,
        timestamp: pos.timestamp || Date.now(),
        contracts: pos.contracts,
        contractSize: pos.contractSize,
        initialMargin: pos.initialMargin,
        maintenanceMargin: pos.maintenanceMargin,
        info: pos.info,
      }));

      return {
        apiKey: exchange.apiKey,
        exchangeKey: exchangeKey.toLowerCase(),
        exchangeId,
        exchangeName: exchange.exchangeName,
        positions,
        timestamp: Date.now(),
      };
    } catch (error: any) {
      console.error(`Failed to fetch positions for ${exchangeKey}:`, error);
      return rejectWithValue({
        exchangeKey: exchangeKey.toLowerCase(),
        exchangeId,
        error: error.message,
      });
    }
  },
);

// Async thunk to fetch orders from specific exchange
export const fetchOrdersByExchangeKey = createAsyncThunk(
  'multiExchange/fetchOrdersByExchangeKey',
  async (
    {
      exchangeKey,
      exchangeId,
      symbol,
    }: {
      exchangeKey: string;
      exchangeId: string;
      symbol?: string;
    },
    {getState, rejectWithValue},
  ) => {
    try {
      const state = getState() as RootState;
      const exchange = state.exchange.exchanges.find(
        ex => ex.id === exchangeId,
      );

      if (!exchange) {
        throw new Error(`Exchange with ID ${exchangeId} not found`);
      }

      const ExchangeClass = (ccxt as any)[exchangeKey.toLowerCase()];

      if (!ExchangeClass) {
        throw new Error(`Exchange ${exchangeKey} not supported`);
      }

      const exchangeInstance = new ExchangeClass({
        apiKey: exchange.apiKey,
        secret: exchange.apiSecretKey,
        password: exchange.password,
        sandbox: false,
        enableRateLimit: true,
        options: {
          defaultType: 'swap',
        },
      });

      const ordersData = await exchangeInstance.fetchOpenOrders(
        symbol,
        undefined,
        100,
        {
          planType: 'profit_loss',
        },
      );

      const orders = ordersData.map((order: any) => ({
        id: order.id,
        symbol: order.info?.symbol || order.symbol,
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

      return {
        apiKey: exchange.apiKey,
        exchangeKey: exchangeKey.toLowerCase(),
        exchangeId,
        exchangeName: exchange.exchangeName,
        orders,
        timestamp: Date.now(),
      };
    } catch (error: any) {
      console.error(`Failed to fetch orders for ${exchangeKey}:`, error);
      return rejectWithValue({
        exchangeKey: exchangeKey.toLowerCase(),
        exchangeId,
        error: error.message,
      });
    }
  },
);

// Async thunk to fetch all data from all active exchanges
export const fetchAllExchangeData = createAsyncThunk(
  'multiExchange/fetchAllExchangeData',
  async (_, {getState, dispatch, rejectWithValue}) => {
    try {
      const state = getState() as RootState;
      const activeExchanges = state.exchange.exchanges.filter(
        ex => ex.isActive,
      );

      const results = {
        balances: {} as MultiExchangeBalance,
        positions: {} as MultiExchangePosition,
        orders: {} as MultiExchangeOrder,
        errors: {} as {[exchangeKey: string]: string},
      };

      // Fetch data from all active exchanges in parallel
      const promises = activeExchanges.map(async exchange => {
        const exchangeKey = exchange.exchangeKey.toLowerCase();

        try {
          // Fetch balance
          const balanceResult = await dispatch(
            fetchBalanceByExchangeKey({
              exchangeKey,
              exchangeId: exchange.id,
            }),
          ).unwrap();

          if (balanceResult) {
            results.balances[balanceResult.apiKey] = balanceResult.balance;
          }

          // Fetch positions
          const positionsResult = await dispatch(
            fetchPositionsByExchangeKey({
              exchangeKey,
              exchangeId: exchange.id,
            }),
          ).unwrap();

          if (positionsResult) {
            results.positions[positionsResult.apiKey] =
              positionsResult.positions;
          }

          // Fetch orders
          const ordersResult = await dispatch(
            fetchOrdersByExchangeKey({
              exchangeKey,
              exchangeId: exchange.id,
            }),
          ).unwrap();

          if (ordersResult) {
            results.orders[ordersResult.apiKey] = ordersResult.orders;
          }
        } catch (error: any) {
          results.errors[exchangeKey] = error.message;
        }
      });

      await Promise.allSettled(promises);

      return {
        ...results,
        timestamp: Date.now(),
        totalExchanges: activeExchanges.length,
        successfulExchanges: Object.keys(results.balances).length,
      };
    } catch (error: any) {
      console.error('Failed to fetch all exchange data:', error);
      return rejectWithValue(error.message);
    }
  },
);
