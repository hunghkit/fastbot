// Simple Bitget API service without ccxt dependency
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
}

interface BitgetApiResponse {
  code: string;
  msg: string;
  data: Array<{
    symbol: string;
    lastPr: string;
    changeRate: string;
    changeRate24h: string;
    high24h: string;
    low24h: string;
    baseVolume: string;
    quoteVolume: string;
  }>;
}

class SimpleBitgetService {
  private baseUrl = 'https://api.bitget.com';

  async getAllTickers(): Promise<TickerData[]> {
    try {
      console.log('Fetching tickers from Bitget API...');

      const response = await fetch(
        `${this.baseUrl}/api/spot/v1/market/tickers`,
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: BitgetApiResponse = await response.json();

      if (data.code !== '00000') {
        throw new Error(`API error: ${data.msg}`);
      }

      // Convert to our format and filter USDT pairs
      const tickerArray: TickerData[] = data.data
        .filter(ticker => ticker.symbol.includes('USDT'))
        .map(ticker => ({
          symbol: ticker.symbol,
          last: parseFloat(ticker.lastPr) || 0,
          percentage: parseFloat(ticker.changeRate24h) || 0,
          change: parseFloat(ticker.changeRate) || 0,
          high: parseFloat(ticker.high24h) || 0,
          low: parseFloat(ticker.low24h) || 0,
          volume: parseFloat(ticker.baseVolume) || 0,
          baseVolume: parseFloat(ticker.baseVolume) || 0,
          quoteVolume: parseFloat(ticker.quoteVolume) || 0,
        }))
        .sort((a, b) => b.quoteVolume - a.quoteVolume); // Sort by volume

      console.log(`Fetched ${tickerArray.length} tickers from Bitget API`);
      return tickerArray;
    } catch (error) {
      console.error('Error fetching Bitget tickers:', error);
      throw error;
    }
  }

  async getTopTickers(limit: number = 20): Promise<TickerData[]> {
    try {
      const allTickers = await this.getAllTickers();
      return allTickers.slice(0, limit);
    } catch (error) {
      console.error('Error fetching top tickers:', error);
      throw error;
    }
  }

  async getTicker(symbol: string): Promise<TickerData | null> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/spot/v1/market/ticker?symbol=${symbol}`,
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.code !== '00000') {
        throw new Error(`API error: ${data.msg}`);
      }

      const ticker = data.data;
      return {
        symbol: symbol,
        last: parseFloat(ticker.lastPr) || 0,
        percentage: parseFloat(ticker.changeRate24h) || 0,
        change: parseFloat(ticker.changeRate) || 0,
        high: parseFloat(ticker.high24h) || 0,
        low: parseFloat(ticker.low24h) || 0,
        volume: parseFloat(ticker.baseVolume) || 0,
        baseVolume: parseFloat(ticker.baseVolume) || 0,
        quoteVolume: parseFloat(ticker.quoteVolume) || 0,
      };
    } catch (error) {
      console.error(`Error fetching ticker for ${symbol}:`, error);
      return null;
    }
  }

  // Get market status
  async getMarketStatus(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/spot/v1/public/time`);
      return response.ok;
    } catch (error) {
      console.error('Market connection error:', error);
      return false;
    }
  }
}

export const bitgetService = new SimpleBitgetService();
export default bitgetService;
