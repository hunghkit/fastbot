// CoinGecko API service for getting coin information and logos
export interface CoinGeckoCoin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  price_change_percentage_24h: number;
}

export interface CoinGeckoResponse {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  price_change_percentage_24h: number;
}

class CoinGeckoService {
  private baseUrl = 'https://api.coingecko.com/api/v3';
  private cache = new Map<string, CoinGeckoCoin>();

  // Get coin data by symbol (e.g., 'btc', 'eth')
  async getCoinBySymbol(symbol: string): Promise<CoinGeckoCoin | null> {
    try {
      // Check cache first
      const cached = this.cache.get(symbol.toLowerCase());
      if (cached) {
        return cached;
      }

      const response = await fetch(
        `${this.baseUrl}/coins/markets?vs_currency=usd&ids=${symbol}&order=market_cap_desc&per_page=1&page=1&sparkline=false`,
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: CoinGeckoResponse[] = await response.json();

      if (data.length === 0) {
        return null;
      }

      const coin: CoinGeckoCoin = {
        id: data[0].id,
        symbol: data[0].symbol,
        name: data[0].name,
        image: data[0].image,
        current_price: data[0].current_price,
        market_cap: data[0].market_cap,
        market_cap_rank: data[0].market_cap_rank,
        total_volume: data[0].total_volume,
        price_change_percentage_24h: data[0].price_change_percentage_24h,
      };

      // Cache the result
      this.cache.set(symbol.toLowerCase(), coin);
      return coin;
    } catch (error) {
      console.error(`Error fetching coin data for ${symbol}:`, error);
      return null;
    }
  }

  // Get multiple coins by symbols
  async getCoinsBySymbols(symbols: string[]): Promise<CoinGeckoCoin[]> {
    try {
      const ids = symbols.join(',');
      const response = await fetch(
        `${this.baseUrl}/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc&per_page=100&page=1&sparkline=false`,
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: CoinGeckoResponse[] = await response.json();

      return data.map(coin => ({
        id: coin.id,
        symbol: coin.symbol,
        name: coin.name,
        image: coin.image,
        current_price: coin.current_price,
        market_cap: coin.market_cap,
        market_cap_rank: coin.market_cap_rank,
        total_volume: coin.total_volume,
        price_change_percentage_24h: coin.price_change_percentage_24h,
      }));
    } catch (error) {
      console.error('Error fetching multiple coins:', error);
      return [];
    }
  }

  // Get coin logo URL by symbol
  async getCoinLogo(symbol: string): Promise<string | null> {
    const coin = await this.getCoinBySymbol(symbol);
    return coin?.image || null;
  }

  // Clear cache
  clearCache(): void {
    this.cache.clear();
  }
}

export const coinGeckoService = new CoinGeckoService();
export default coinGeckoService;
