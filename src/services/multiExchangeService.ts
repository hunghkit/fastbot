// Multi-exchange service using ccxt with rn-nodeify
import '../polyfills';
const ccxt = require('ccxt');

export interface TickerData {
  symbol: string;
  last: number;
  percentage: number;
  change: number;
  high: number;
  low: number;
  volume: number;
  baseVolume: number;
  quoteVolume: number;
  exchange: string;
}

export interface ExchangeConfig {
  name: string;
  enabled: boolean;
  sandbox: boolean;
  apiKey?: string;
  secret?: string;
  password?: string;
}

export interface ExchangeTickerData extends TickerData {
  exchange: string;
  timestamp: number;
}

class MultiExchangeService {
  private exchanges: {[key: string]: any} = {};
  private config: {[key: string]: ExchangeConfig} = {};

  constructor() {
    this.initializeExchanges();
  }

  private initializeExchanges() {
    // Initialize supported exchanges
    const exchangeConfigs: {[key: string]: ExchangeConfig} = {
      bitget: {
        name: 'Bitget',
        enabled: true,
        sandbox: false,
      },
      binance: {
        name: 'Binance',
        enabled: true,
        sandbox: false,
      },
      okx: {
        name: 'OKX',
        enabled: true,
        sandbox: false,
      },
      bybit: {
        name: 'Bybit',
        enabled: true,
        sandbox: false,
      },
      kucoin: {
        name: 'KuCoin',
        enabled: true,
        sandbox: false,
      },
      gate: {
        name: 'Gate.io',
        enabled: true,
        sandbox: false,
      },
      huobi: {
        name: 'Huobi',
        enabled: true,
        sandbox: false,
      },
      mexc: {
        name: 'MEXC',
        enabled: true,
        sandbox: false,
      },
    };

    this.config = exchangeConfigs;

    // Initialize exchange instances
    Object.keys(exchangeConfigs).forEach(exchangeId => {
      const config = exchangeConfigs[exchangeId];
      if (config.enabled) {
        try {
          const ExchangeClass = ccxt[exchangeId];
          if (ExchangeClass) {
            this.exchanges[exchangeId] = new ExchangeClass({
              sandbox: config.sandbox,
              enableRateLimit: true,
              options: {
                defaultType: 'spot',
              },
            });
            console.log(`✅ Initialized ${config.name} exchange`);
          }
        } catch (error) {
          console.error(`❌ Failed to initialize ${config.name}:`, error);
        }
      }
    });
  }

  // Get all available exchanges
  getAvailableExchanges(): string[] {
    return Object.keys(this.exchanges);
  }

  // Get exchange config
  getExchangeConfig(exchangeId: string): ExchangeConfig | null {
    return this.config[exchangeId] || null;
  }

  // Enable/disable exchange
  setExchangeEnabled(exchangeId: string, enabled: boolean): void {
    if (this.config[exchangeId]) {
      this.config[exchangeId].enabled = enabled;
      if (enabled && !this.exchanges[exchangeId]) {
        this.initializeExchange(exchangeId);
      } else if (!enabled && this.exchanges[exchangeId]) {
        delete this.exchanges[exchangeId];
      }
    }
  }

  private initializeExchange(exchangeId: string): void {
    const config = this.config[exchangeId];
    if (config) {
      try {
        const ExchangeClass = ccxt[exchangeId];
        if (ExchangeClass) {
          this.exchanges[exchangeId] = new ExchangeClass({
            sandbox: config.sandbox,
            enableRateLimit: true,
            options: {
              defaultType: 'spot',
            },
          });
          console.log(`✅ Initialized ${config.name} exchange`);
        }
      } catch (error) {
        console.error(`❌ Failed to initialize ${config.name}:`, error);
      }
    }
  }

  // Get tickers from a specific exchange
  async getTickersFromExchange(exchangeId: string): Promise<TickerData[]> {
    try {
      const exchange = this.exchanges[exchangeId];
      if (!exchange) {
        throw new Error(`Exchange ${exchangeId} not available`);
      }

      console.log(`Fetching tickers from ${this.config[exchangeId].name}...`);

      // Load markets first
      await exchange.loadMarkets();

      // Fetch all tickers
      const tickers = await exchange.fetchTickers();

      // Convert to our format and filter USDT pairs
      const tickerArray: TickerData[] = Object.entries(tickers)
        .filter(([symbol]) => symbol.includes('/USDT'))
        .map(([symbol, ticker]) => {
          const t = ticker as any;
          return {
            symbol: symbol,
            last: t.last || 0,
            percentage: t.percentage || 0,
            change: t.change || 0,
            high: t.high || 0,
            low: t.low || 0,
            volume: t.baseVolume || 0,
            baseVolume: t.baseVolume || 0,
            quoteVolume: t.quoteVolume || 0,
            exchange: exchangeId,
          };
        })
        .sort((a, b) => (b.quoteVolume || 0) - (a.quoteVolume || 0));

      console.log(
        `Fetched ${tickerArray.length} tickers from ${this.config[exchangeId].name}`,
      );
      return tickerArray;
    } catch (error) {
      console.error(`Error fetching tickers from ${exchangeId}:`, error);
      throw error;
    }
  }

  // Get tickers from all enabled exchanges
  async getAllTickers(): Promise<ExchangeTickerData[]> {
    const allTickers: ExchangeTickerData[] = [];
    const exchangeIds = Object.keys(this.exchanges);

    for (const exchangeId of exchangeIds) {
      try {
        const tickers = await this.getTickersFromExchange(exchangeId);
        const exchangeTickers = tickers.map(ticker => ({
          ...ticker,
          timestamp: Date.now(),
        }));
        allTickers.push(...exchangeTickers);
      } catch (error) {
        console.error(`Failed to fetch from ${exchangeId}:`, error);
        // Continue with other exchanges
      }
    }

    return allTickers;
  }

  // Get top tickers from all exchanges
  async getTopTickers(limit: number = 20): Promise<ExchangeTickerData[]> {
    const allTickers = await this.getAllTickers();
    return allTickers.slice(0, limit);
  }

  // Get ticker for specific symbol from specific exchange
  async getTickerFromExchange(
    exchangeId: string,
    symbol: string,
  ): Promise<TickerData | null> {
    try {
      const exchange = this.exchanges[exchangeId];
      if (!exchange) {
        throw new Error(`Exchange ${exchangeId} not available`);
      }

      await exchange.loadMarkets();
      const ticker = await exchange.fetchTicker(symbol);

      return {
        symbol: symbol,
        last: ticker.last || 0,
        percentage: ticker.percentage || 0,
        change: ticker.change || 0,
        high: ticker.high || 0,
        low: ticker.low || 0,
        volume: ticker.baseVolume || 0,
        baseVolume: ticker.baseVolume || 0,
        quoteVolume: ticker.quoteVolume || 0,
        exchange: exchangeId,
      };
    } catch (error) {
      console.error(
        `Error fetching ticker for ${symbol} from ${exchangeId}:`,
        error,
      );
      return null;
    }
  }

  // Get market status for specific exchange
  async getExchangeStatus(exchangeId: string): Promise<boolean> {
    try {
      const exchange = this.exchanges[exchangeId];
      if (!exchange) {
        return false;
      }

      await exchange.loadMarkets();
      return true;
    } catch (error) {
      console.error(`Market connection error for ${exchangeId}:`, error);
      return false;
    }
  }

  // Get all exchange statuses
  async getAllExchangeStatuses(): Promise<{[key: string]: boolean}> {
    const statuses: {[key: string]: boolean} = {};
    const exchangeIds = Object.keys(this.exchanges);

    for (const exchangeId of exchangeIds) {
      statuses[exchangeId] = await this.getExchangeStatus(exchangeId);
    }

    return statuses;
  }
}

export const multiExchangeService = new MultiExchangeService();
export default multiExchangeService;
