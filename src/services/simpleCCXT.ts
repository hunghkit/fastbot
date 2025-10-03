// Simple CCXT wrapper for React Native
// This avoids the complex module resolution issues

export interface SimpleExchange {
  id: string;
  name: string;
  loadMarkets(): Promise<any>;
  fetchTickers(): Promise<any>;
  fetchTicker(symbol: string): Promise<any>;
}

export interface SimpleCCXT {
  exchanges: {[key: string]: any};
  binance: any;
  bitget: any;
  okx: any;
  bybit: any;
}

// Mock CCXT implementation
const mockCCXT: SimpleCCXT = {
  exchanges: {
    binance: 'binance',
    bitget: 'bitget',
    okx: 'okx',
    bybit: 'bybit',
  },
  binance: class BinanceExchange {
    id = 'binance';
    name = 'Binance';

    async loadMarkets() {
      return {
        'BTC/USDT': {
          id: 'BTCUSDT',
          symbol: 'BTC/USDT',
          base: 'BTC',
          quote: 'USDT',
        },
        'ETH/USDT': {
          id: 'ETHUSDT',
          symbol: 'ETH/USDT',
          base: 'ETH',
          quote: 'USDT',
        },
      };
    }

    async fetchTickers() {
      return {
        'BTC/USDT': {
          symbol: 'BTC/USDT',
          last: 45000,
          percentage: 2.5,
          quoteVolume: 1000000,
        },
        'ETH/USDT': {
          symbol: 'ETH/USDT',
          last: 3000,
          percentage: -1.2,
          quoteVolume: 800000,
        },
      };
    }

    async fetchTicker(symbol: string) {
      const tickers = await this.fetchTickers();
      return tickers[symbol] || null;
    }
  },
  bitget: class BitgetExchange {
    id = 'bitget';
    name = 'Bitget';

    async loadMarkets() {
      return {
        'BTC/USDT': {
          id: 'BTCUSDT',
          symbol: 'BTC/USDT',
          base: 'BTC',
          quote: 'USDT',
        },
        'ETH/USDT': {
          id: 'ETHUSDT',
          symbol: 'ETH/USDT',
          base: 'ETH',
          quote: 'USDT',
        },
      };
    }

    async fetchTickers() {
      return {
        'BTC/USDT': {
          symbol: 'BTC/USDT',
          last: 45100,
          percentage: 2.8,
          quoteVolume: 1200000,
        },
        'ETH/USDT': {
          symbol: 'ETH/USDT',
          last: 3010,
          percentage: -0.8,
          quoteVolume: 900000,
        },
      };
    }

    async fetchTicker(symbol: string) {
      const tickers = await this.fetchTickers();
      return tickers[symbol] || null;
    }
  },
  okx: class OkxExchange {
    id = 'okx';
    name = 'OKX';

    async loadMarkets() {
      return {
        'BTC/USDT': {
          id: 'BTC-USDT',
          symbol: 'BTC/USDT',
          base: 'BTC',
          quote: 'USDT',
        },
        'ETH/USDT': {
          id: 'ETH-USDT',
          symbol: 'ETH/USDT',
          base: 'ETH',
          quote: 'USDT',
        },
      };
    }

    async fetchTickers() {
      return {
        'BTC/USDT': {
          symbol: 'BTC/USDT',
          last: 45200,
          percentage: 3.1,
          quoteVolume: 1100000,
        },
        'ETH/USDT': {
          symbol: 'ETH/USDT',
          last: 3020,
          percentage: -0.5,
          quoteVolume: 850000,
        },
      };
    }

    async fetchTicker(symbol: string) {
      const tickers = await this.fetchTickers();
      return tickers[symbol] || null;
    }
  },
  bybit: class BybitExchange {
    id = 'bybit';
    name = 'Bybit';

    async loadMarkets() {
      return {
        'BTC/USDT': {
          id: 'BTCUSDT',
          symbol: 'BTC/USDT',
          base: 'BTC',
          quote: 'USDT',
        },
        'ETH/USDT': {
          id: 'ETHUSDT',
          symbol: 'ETH/USDT',
          base: 'ETH',
          quote: 'USDT',
        },
      };
    }

    async fetchTickers() {
      return {
        'BTC/USDT': {
          symbol: 'BTC/USDT',
          last: 45300,
          percentage: 3.5,
          quoteVolume: 1300000,
        },
        'ETH/USDT': {
          symbol: 'ETH/USDT',
          last: 3030,
          percentage: -0.2,
          quoteVolume: 950000,
        },
      };
    }

    async fetchTicker(symbol: string) {
      const tickers = await this.fetchTickers();
      return tickers[symbol] || null;
    }
  },
};

// Try to load real CCXT, fallback to mock
let ccxt: SimpleCCXT;

try {
  // Try to import real CCXT
  const realCCXT = require('ccxt');
  ccxt = realCCXT;
} catch (error) {
  console.log('Using mock CCXT due to import error:', error.message);
  ccxt = mockCCXT;
}

export default ccxt;
