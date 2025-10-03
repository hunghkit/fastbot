// Multi-exchange service using direct API calls (without ccxt)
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
  baseUrl: string;
  apiKey?: string;
  secret?: string;
}

export interface ExchangeTickerData extends TickerData {
  exchange: string;
  timestamp: number;
}

class SimpleMultiExchangeService {
  private config: {[key: string]: ExchangeConfig} = {};

  constructor() {
    this.initializeExchanges();
  }

  private initializeExchanges() {
    // Initialize supported exchanges with their API endpoints
    this.config = {
      bitget: {
        name: 'Bitget',
        enabled: true,
        baseUrl: 'https://api.bitget.com',
      },
      binance: {
        name: 'Binance',
        enabled: true,
        baseUrl: 'https://api.binance.com',
      },
      okx: {
        name: 'OKX',
        enabled: true,
        baseUrl: 'https://www.okx.com',
      },
      bybit: {
        name: 'Bybit',
        enabled: true,
        baseUrl: 'https://api.bybit.com',
      },
      kucoin: {
        name: 'KuCoin',
        enabled: true,
        baseUrl: 'https://api.kucoin.com',
      },
      gate: {
        name: 'Gate.io',
        enabled: true,
        baseUrl: 'https://api.gateio.ws',
      },
      huobi: {
        name: 'Huobi',
        enabled: true,
        baseUrl: 'https://api.huobi.pro',
      },
      mexc: {
        name: 'MEXC',
        enabled: true,
        baseUrl: 'https://api.mexc.com',
      },
    };
  }

  // Get all available exchanges
  getAvailableExchanges(): string[] {
    return Object.keys(this.config).filter(id => this.config[id].enabled);
  }

  // Get exchange config
  getExchangeConfig(exchangeId: string): ExchangeConfig | null {
    return this.config[exchangeId] || null;
  }

  // Enable/disable exchange
  setExchangeEnabled(exchangeId: string, enabled: boolean): void {
    if (this.config[exchangeId]) {
      this.config[exchangeId].enabled = enabled;
    }
  }

  // Get tickers from Bitget
  private async getBitgetTickers(): Promise<TickerData[]> {
    try {
      const response = await fetch(
        `${this.config.bitget.baseUrl}/api/spot/v1/market/tickers`,
      );
      const data = await response.json();

      if (data.code !== '00000') {
        throw new Error(`Bitget API error: ${data.msg}`);
      }

      return data.data
        .filter((ticker: any) => ticker.symbol.includes('USDT'))
        .map((ticker: any) => ({
          symbol: ticker.symbol,
          last: parseFloat(ticker.lastPr) || 0,
          percentage: parseFloat(ticker.changeRate24h) || 0,
          change: parseFloat(ticker.changeRate) || 0,
          high: parseFloat(ticker.high24h) || 0,
          low: parseFloat(ticker.low24h) || 0,
          volume: parseFloat(ticker.baseVolume) || 0,
          baseVolume: parseFloat(ticker.baseVolume) || 0,
          quoteVolume: parseFloat(ticker.quoteVolume) || 0,
          exchange: 'bitget',
        }))
        .sort((a: TickerData, b: TickerData) => b.quoteVolume - a.quoteVolume);
    } catch (error) {
      console.error('Error fetching Bitget tickers:', error);
      return [];
    }
  }

  // Get tickers from Binance
  private async getBinanceTickers(): Promise<TickerData[]> {
    try {
      const response = await fetch(
        `${this.config.binance.baseUrl}/api/v3/ticker/24hr`,
      );
      const data = await response.json();

      return data
        .filter((ticker: any) => ticker.symbol.includes('USDT'))
        .map((ticker: any) => ({
          symbol: ticker.symbol,
          last: parseFloat(ticker.lastPrice) || 0,
          percentage: parseFloat(ticker.priceChangePercent) || 0,
          change: parseFloat(ticker.priceChange) || 0,
          high: parseFloat(ticker.highPrice) || 0,
          low: parseFloat(ticker.lowPrice) || 0,
          volume: parseFloat(ticker.volume) || 0,
          baseVolume: parseFloat(ticker.volume) || 0,
          quoteVolume: parseFloat(ticker.quoteVolume) || 0,
          exchange: 'binance',
        }))
        .sort((a: TickerData, b: TickerData) => b.quoteVolume - a.quoteVolume);
    } catch (error) {
      console.error('Error fetching Binance tickers:', error);
      return [];
    }
  }

  // Get tickers from OKX
  private async getOKXTickers(): Promise<TickerData[]> {
    try {
      const response = await fetch(
        `${this.config.okx.baseUrl}/api/v5/market/tickers?instType=SPOT`,
      );
      const data = await response.json();

      if (data.code !== '0') {
        throw new Error(`OKX API error: ${data.msg}`);
      }

      return data.data
        .filter((ticker: any) => ticker.instId.includes('USDT'))
        .map((ticker: any) => ({
          symbol: ticker.instId,
          last: parseFloat(ticker.last) || 0,
          percentage: parseFloat(ticker.sodUtc8) || 0,
          change: parseFloat(ticker.last) - parseFloat(ticker.open24h) || 0,
          high: parseFloat(ticker.high24h) || 0,
          low: parseFloat(ticker.low24h) || 0,
          volume: parseFloat(ticker.vol24h) || 0,
          baseVolume: parseFloat(ticker.vol24h) || 0,
          quoteVolume: parseFloat(ticker.volCcy24h) || 0,
          exchange: 'okx',
        }))
        .sort((a: TickerData, b: TickerData) => b.quoteVolume - a.quoteVolume);
    } catch (error) {
      console.error('Error fetching OKX tickers:', error);
      return [];
    }
  }

  // Get tickers from Bybit
  private async getBybitTickers(): Promise<TickerData[]> {
    try {
      const response = await fetch(
        `${this.config.bybit.baseUrl}/v5/market/tickers?category=spot`,
      );
      const data = await response.json();

      if (data.retCode !== 0) {
        throw new Error(`Bybit API error: ${data.retMsg}`);
      }

      return data.result.list
        .filter((ticker: any) => ticker.symbol.includes('USDT'))
        .map((ticker: any) => ({
          symbol: ticker.symbol,
          last: parseFloat(ticker.lastPrice) || 0,
          percentage: parseFloat(ticker.price24hPcnt) * 100 || 0,
          change:
            parseFloat(ticker.price24hPcnt) * parseFloat(ticker.lastPrice) || 0,
          high: parseFloat(ticker.highPrice24h) || 0,
          low: parseFloat(ticker.lowPrice24h) || 0,
          volume: parseFloat(ticker.volume24h) || 0,
          baseVolume: parseFloat(ticker.volume24h) || 0,
          quoteVolume: parseFloat(ticker.turnover24h) || 0,
          exchange: 'bybit',
        }))
        .sort((a: TickerData, b: TickerData) => b.quoteVolume - a.quoteVolume);
    } catch (error) {
      console.error('Error fetching Bybit tickers:', error);
      return [];
    }
  }

  // Get tickers from a specific exchange
  async getTickersFromExchange(exchangeId: string): Promise<TickerData[]> {
    switch (exchangeId) {
      case 'bitget':
        return this.getBitgetTickers();
      case 'binance':
        return this.getBinanceTickers();
      case 'okx':
        return this.getOKXTickers();
      case 'bybit':
        return this.getBybitTickers();
      default:
        console.warn(`Exchange ${exchangeId} not implemented yet`);
        return [];
    }
  }

  // Get tickers from all enabled exchanges
  async getAllTickers(): Promise<ExchangeTickerData[]> {
    const allTickers: ExchangeTickerData[] = [];
    const exchangeIds = this.getAvailableExchanges();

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

  // Get exchange status
  async getExchangeStatus(exchangeId: string): Promise<boolean> {
    try {
      const config = this.config[exchangeId];
      if (!config) return false;

      // Test connection with a simple API call
      let testUrl = '';
      switch (exchangeId) {
        case 'bitget':
          testUrl = `${config.baseUrl}/api/spot/v1/public/time`;
          break;
        case 'binance':
          testUrl = `${config.baseUrl}/api/v3/time`;
          break;
        case 'okx':
          testUrl = `${config.baseUrl}/api/v5/public/time`;
          break;
        case 'bybit':
          testUrl = `${config.baseUrl}/v5/market/time`;
          break;
        default:
          return false;
      }

      const response = await fetch(testUrl);
      return response.ok;
    } catch (error) {
      console.error(`Market connection error for ${exchangeId}:`, error);
      return false;
    }
  }

  // Get all exchange statuses
  async getAllExchangeStatuses(): Promise<{[key: string]: boolean}> {
    const statuses: {[key: string]: boolean} = {};
    const exchangeIds = this.getAvailableExchanges();

    for (const exchangeId of exchangeIds) {
      statuses[exchangeId] = await this.getExchangeStatus(exchangeId);
    }

    return statuses;
  }
}

export const simpleMultiExchangeService = new SimpleMultiExchangeService();
export default simpleMultiExchangeService;
