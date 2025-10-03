// Custom Exchange class with Precise defined internally
export class Precise {
  decimals: number;
  integer: bigint;
  base: any;

  constructor(number: bigint | string, decimals?: number) {
    this.decimals = decimals || 0;
    this.integer = typeof number === 'string' ? BigInt(number) : number;
    this.base = Math.pow(10, this.decimals);
  }

  toString(): string {
    return String(this.integer);
  }

  add(other: Precise): Precise {
    return new Precise(this.integer + other.integer, this.decimals);
  }

  sub(other: Precise): Precise {
    return new Precise(this.integer - other.integer, this.decimals);
  }

  mul(other: Precise): Precise {
    return new Precise(
      this.integer * other.integer,
      this.decimals + other.decimals,
    );
  }

  div(other: Precise, precision?: number): Precise {
    const result = Number(this.integer) / Number(other.integer);
    return new Precise(
      BigInt(Math.floor(result * Math.pow(10, precision || 8))),
      precision || 8,
    );
  }

  mod(other: Precise): Precise {
    return new Precise(this.integer % other.integer, this.decimals);
  }

  equals(other: any): boolean {
    return this.integer === other.integer;
  }

  gt(other: Precise): boolean {
    return this.integer > other.integer;
  }

  ge(other: Precise): boolean {
    return this.integer >= other.integer;
  }

  lt(other: Precise): boolean {
    return this.integer < other.integer;
  }

  le(other: Precise): boolean {
    return this.integer <= other.integer;
  }

  abs(): Precise {
    return new Precise(
      this.integer < 0n ? -this.integer : this.integer,
      this.decimals,
    );
  }

  neg(): Precise {
    return new Precise(-this.integer, this.decimals);
  }

  or(other: Precise): Precise {
    return new Precise(this.integer | other.integer, this.decimals);
  }

  min(other: Precise): Precise {
    return this.lt(other) ? this : other;
  }

  max(other: Precise): Precise {
    return this.gt(other) ? this : other;
  }

  reduce(): this {
    return this;
  }

  // Static methods
  static stringMul(string1: string, string2: string): string {
    return String(BigInt(string1) * BigInt(string2));
  }

  static stringDiv(
    string1: string,
    string2: string,
    precision?: number,
  ): string {
    const result = Number(BigInt(string1)) / Number(BigInt(string2));
    return String(Math.floor(result * Math.pow(10, precision || 8)));
  }

  static stringAdd(string1: string, string2: string): string {
    return String(BigInt(string1) + BigInt(string2));
  }

  static stringSub(string1: string, string2: string): string {
    return String(BigInt(string1) - BigInt(string2));
  }

  static stringAbs(string: string): string {
    const num = BigInt(string);
    return String(num < 0n ? -num : num);
  }

  static stringNeg(string: string): string {
    return String(-BigInt(string));
  }

  static stringMod(string1: string, string2: string): string {
    return String(BigInt(string1) % BigInt(string2));
  }

  static stringOr(string1: string, string2: string): string {
    return String(BigInt(string1) | BigInt(string2));
  }

  static stringEquals(string1: string, string2: string): boolean {
    return BigInt(string1) === BigInt(string2);
  }

  static stringEq(string1: string, string2: string): boolean {
    return BigInt(string1) === BigInt(string2);
  }

  static stringMin(string1: string, string2: string): string {
    return BigInt(string1) < BigInt(string2) ? string1 : string2;
  }

  static stringMax(string1: string, string2: string): string {
    return BigInt(string1) > BigInt(string2) ? string1 : string2;
  }

  static stringGt(string1: string, string2: string): boolean {
    return BigInt(string1) > BigInt(string2);
  }

  static stringGe(string1: string, string2: string): boolean {
    return BigInt(string1) >= BigInt(string2);
  }

  static stringLt(string1: string, string2: string): boolean {
    return BigInt(string1) < BigInt(string2);
  }

  static stringLe(string1: string, string2: string): boolean {
    return BigInt(string1) <= BigInt(string2);
  }
}

export class CustomExchange {
  id: string;
  name: string;
  Precise: typeof Precise;

  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
    this.Precise = Precise; // Define Precise internally
  }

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

  // Test Precise functionality
  testPrecise() {
    const a = new this.Precise('100', 2);
    const b = new this.Precise('50', 2);
    const result = a.add(b);
    console.log('Precise test:', result.toString());
    return result;
  }
}

// Create exchange instances
export const binance = new CustomExchange('binance', 'Binance');
export const bitget = new CustomExchange('bitget', 'Bitget');
export const okx = new CustomExchange('okx', 'OKX');
export const bybit = new CustomExchange('bybit', 'Bybit');

// Export as CCXT-like object
export const customCCXT = {
  exchanges: {
    binance: 'binance',
    bitget: 'bitget',
    okx: 'okx',
    bybit: 'bybit',
  },
  binance,
  bitget,
  okx,
  bybit,
  Precise, // Export Precise class
};

export default customCCXT;
