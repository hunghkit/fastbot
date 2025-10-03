declare module 'ccxt' {
  interface Ticker {
    symbol?: string;
    last?: number;
    percentage?: number;
    change?: number;
    high?: number;
    low?: number;
    volume?: number;
    baseVolume?: number;
    quoteVolume?: number;
    [key: string]: any;
  }

  interface Market {
    id: string;
    symbol: string;
    base: string;
    quote: string;
    active: boolean;
    [key: string]: any;
  }

  class Exchange {
    constructor(config?: any);
    loadMarkets(): Promise<{[symbol: string]: Market}>;
    fetchTickers(symbols?: string[]): Promise<{[symbol: string]: Ticker}>;
    fetchTicker(symbol: string): Promise<Ticker>;
    [key: string]: any;
  }

  class bitget extends Exchange {}

  export = {
    bitget,
    Exchange,
  };
}
