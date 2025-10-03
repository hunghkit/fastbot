// Minimal polyfills for React Native to support ccxt
import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';

// Import rn-nodeify polyfills
import '../shim.js';

// Import CCXT and make it available globally
try {
  const ccxtModule = require('ccxt');
  if (ccxtModule && ccxtModule.default) {
    global.ccxt = ccxtModule.default;
  } else {
    global.ccxt = ccxtModule;
  }

  // Ensure Precise class is available
  if (global.ccxt && !global.ccxt.Precise) {
    global.ccxt.Precise = global.Precise;
  }
} catch (error) {
  console.log('CCXT import failed, will use polyfills:', error.message);
}

// Global polyfills
if (typeof global === 'undefined') {
  global = {} as any;
}

// BigInt polyfill for React Native
// Note: BigInt is available in modern React Native, but CCXT might need additional support
if (typeof global.BigInt === 'undefined') {
  // Use native BigInt if available, otherwise fallback
  try {
    global.BigInt = BigInt;
  } catch (e) {
    // Fallback for older React Native versions
    global.BigInt = function (value: any) {
      if (typeof value === 'string') {
        return parseInt(value, 10);
      }
      return Number(value);
    } as any;
  }
}

// Mock Node.js modules that are not available in React Native
import {Buffer} from 'buffer';

// Global polyfills
if (typeof global.Buffer === 'undefined') {
  global.Buffer = Buffer as any;
}

// Mock crypto module
if (typeof global.crypto === 'undefined') {
  global.crypto = require('crypto-browserify') as any;
}

// Mock process
if (typeof global.process === 'undefined') {
  global.process = {
    env: {} as any,
    nextTick: (callback: Function) => setTimeout(callback, 0),
    version: '16.0.0',
    platform: 'react-native' as any,
    cwd: () => '/',
    chdir: () => {},
  } as any;
}

// Mock URL for older React Native versions
if (typeof global.URL === 'undefined') {
  global.URL = require('react-native-url-polyfill').URL as any;
}

// WebSocket mock for React Native
if (typeof global.WebSocket === 'undefined') {
  global.WebSocket = require('react-native').WebSocket;
}

// Additional Node.js mocks
if (typeof global.setImmediate === 'undefined') {
  global.setImmediate = (callback: Function, ...args: any[]) => {
    return setTimeout(callback, 0, ...args);
  };
}

if (typeof global.clearImmediate === 'undefined') {
  global.clearImmediate = (id: any) => {
    clearTimeout(id);
  };
}

// Mock console methods that might be used by ccxt
if (typeof console.debug === 'undefined') {
  console.debug = console.log;
}

// Mock fetch if not available (for older React Native versions)
if (typeof global.fetch === 'undefined') {
  global.fetch = require('react-native').fetch;
}

// Mock XMLHttpRequest for ccxt
if (typeof global.XMLHttpRequest === 'undefined') {
  global.XMLHttpRequest = require('react-native').XMLHttpRequest;
}

// Mock node:http for ccxt dynamic imports
if (typeof global['node:http'] === 'undefined') {
  global['node:http'] = {
    Agent: class Agent {},
    request: () => {},
    get: () => {},
    createServer: () => {},
    Server: class Server {},
  };
}

// Mock node:net for ccxt
if (typeof global['node:net'] === 'undefined') {
  global['node:net'] = {
    Socket: class Socket {},
    Server: class Server {},
    createConnection: () => {},
    createServer: () => {},
    connect: () => {},
    isIP: () => 0,
    isIPv4: () => false,
    isIPv6: () => false,
  };
}

// Mock net module globally
if (typeof global.net === 'undefined') {
  global.net = {
    Socket: class Socket {},
    Server: class Server {},
    createConnection: () => {},
    createServer: () => {},
    connect: () => {},
    isIP: () => 0,
    isIPv4: () => false,
    isIPv6: () => false,
  };
}

// Mock node:zlib for ccxt
if (typeof global['node:zlib'] === 'undefined') {
  global['node:zlib'] = {
    createGzip: () => {},
    createGunzip: () => {},
    createDeflate: () => {},
    createInflate: () => {},
    createDeflateRaw: () => {},
    createInflateRaw: () => {},
    createUnzip: () => {},
    gzip: () => {},
    gunzip: () => {},
    deflate: () => {},
    inflate: () => {},
    deflateRaw: () => {},
    inflateRaw: () => {},
    unzip: () => {},
  };
}

// Mock zlib module globally
if (typeof global.zlib === 'undefined') {
  global.zlib = {
    createGzip: () => {},
    createGunzip: () => {},
    createDeflate: () => {},
    createInflate: () => {},
    createDeflateRaw: () => {},
    createInflateRaw: () => {},
    createUnzip: () => {},
    gzip: () => {},
    gunzip: () => {},
    deflate: () => {},
    inflate: () => {},
    deflateRaw: () => {},
    inflateRaw: () => {},
    unzip: () => {},
  };
}

// Mock DOMException for React Native
if (typeof global.DOMException === 'undefined') {
  global.DOMException = class DOMException extends Error {
    constructor(message: string, name: string = 'Error') {
      super(message);
      this.name = name;
    }
  } as any;
}

// Mock DOMError for older compatibility
if (typeof global.DOMError === 'undefined') {
  global.DOMError = class DOMError extends Error {
    constructor(message: string, name: string = 'Error') {
      super(message);
      this.name = name;
    }
  } as any;
}

// Mock TextEncoder and TextDecoder for React Native
if (typeof global.TextEncoder === 'undefined') {
  global.TextEncoder = class TextEncoder {
    encode(input: string): Uint8Array {
      const utf8 = unescape(encodeURIComponent(input));
      const result = new Uint8Array(utf8.length);
      for (let i = 0; i < utf8.length; i++) {
        result[i] = utf8.charCodeAt(i);
      }
      return result;
    }
  } as any;
}

if (typeof global.TextDecoder === 'undefined') {
  global.TextDecoder = class TextDecoder {
    decode(input: Uint8Array): string {
      let result = '';
      for (let i = 0; i < input?.length; i++) {
        result += String.fromCharCode(input[i]);
      }
      return decodeURIComponent(escape(result));
    }
  } as any;
}

// Mock AbortController for React Native
if (typeof global.AbortController === 'undefined') {
  global.AbortController = class AbortController {
    signal = {aborted: false};
    abort() {
      this.signal.aborted = true;
    }
  } as any;
}

// Mock performance.now for React Native
if (typeof global.performance === 'undefined') {
  global.performance = {
    now: () => Date.now(),
  } as any;
}

// Mock CCXT modules for React Native
if (typeof global.ccxt === 'undefined') {
  global.ccxt = {};
}

// Mock CCXT Precise class for React Native
if (typeof global.Precise === 'undefined') {
  global.Precise = class Precise {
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
      return new global.Precise(this.integer + other.integer, this.decimals);
    }

    sub(other: Precise): Precise {
      return new global.Precise(this.integer - other.integer, this.decimals);
    }

    mul(other: Precise): Precise {
      return new global.Precise(
        this.integer * other.integer,
        this.decimals + other.decimals,
      );
    }

    div(other: Precise, precision?: number): Precise {
      const result = Number(this.integer) / Number(other.integer);
      return new global.Precise(
        BigInt(Math.floor(result * Math.pow(10, precision || 8))),
        precision || 8,
      );
    }

    mod(other: Precise): Precise {
      return new global.Precise(this.integer % other.integer, this.decimals);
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
      return new global.Precise(
        this.integer < 0n ? -this.integer : this.integer,
        this.decimals,
      );
    }

    neg(): Precise {
      return new global.Precise(-this.integer, this.decimals);
    }

    or(other: Precise): Precise {
      return new global.Precise(this.integer | other.integer, this.decimals);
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
  } as any;
}

// Mock additional CCXT dependencies
if (typeof global.Exchange === 'undefined') {
  global.Exchange = class Exchange {
    constructor() {}
    async loadMarkets() {
      return {};
    }
    async fetchTickers() {
      return {};
    }
    async fetchTicker(symbol: string) {
      return null;
    }
  } as any;
}

// Mock functions module
if (typeof global.functions === 'undefined') {
  global.functions = {
    stringToNumber: (str: string) => parseFloat(str),
    numberToString: (num: number) => String(num),
    precisionFromString: (str: string) => 8,
    decimalToPrecision: (num: number, precision: number) =>
      num.toFixed(precision),
  } as any;
}

// Mock errors module
if (typeof global.errors === 'undefined') {
  global.errors = {
    BaseError: class BaseError extends Error {},
    ExchangeError: class ExchangeError extends Error {},
    NetworkError: class NetworkError extends Error {},
    RequestTimeout: class RequestTimeout extends Error {},
  } as any;
}

// Mock CCXT browser build exports
if (typeof global.ccxt === 'undefined') {
  global.ccxt = {
    binance: class Binance {
      constructor() {}
      async loadMarkets() {
        return {};
      }
      async fetchTickers() {
        return {};
      }
      async fetchTicker(symbol: string) {
        return null;
      }
    },
    exchanges: {
      binance: 'binance',
      bitget: 'bitget',
      okx: 'okx',
      bybit: 'bybit',
    },
  } as any;
}

export {};
