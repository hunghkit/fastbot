// Simple CoinGecko logo mapping service
export interface CoinLogo {
  symbol: string;
  name: string;
  logoUrl: string;
}

class SimpleCoinLogoService {
  // Direct mapping of coin symbols to CoinGecko logo URLs
  private coinLogos: {[key: string]: CoinLogo} = {
    btc: {
      symbol: 'BTC',
      name: 'Bitcoin',
      logoUrl: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
    },
    eth: {
      symbol: 'ETH',
      name: 'Ethereum',
      logoUrl:
        'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
    },
    bnb: {
      symbol: 'BNB',
      name: 'BNB',
      logoUrl:
        'https://assets.coingecko.com/coins/images/825/large/bnb-icon2_2x.png',
    },
    ada: {
      symbol: 'ADA',
      name: 'Cardano',
      logoUrl:
        'https://assets.coingecko.com/coins/images/975/large/cardano.png',
    },
    sol: {
      symbol: 'SOL',
      name: 'Solana',
      logoUrl:
        'https://assets.coingecko.com/coins/images/4128/large/solana.png',
    },
    dot: {
      symbol: 'DOT',
      name: 'Polkadot',
      logoUrl:
        'https://assets.coingecko.com/coins/images/12171/large/polkadot.png',
    },
    matic: {
      symbol: 'MATIC',
      name: 'Polygon',
      logoUrl:
        'https://assets.coingecko.com/coins/images/4713/large/matic-token-icon.png',
    },
    avax: {
      symbol: 'AVAX',
      name: 'Avalanche',
      logoUrl:
        'https://assets.coingecko.com/coins/images/12559/large/Avalanche_Circle_RedWhite_Trans.png',
    },
    link: {
      symbol: 'LINK',
      name: 'Chainlink',
      logoUrl:
        'https://assets.coingecko.com/coins/images/877/large/chainlink-new-logo.png',
    },
    uni: {
      symbol: 'UNI',
      name: 'Uniswap',
      logoUrl:
        'https://assets.coingecko.com/coins/images/12504/large/uniswap-uni.png',
    },
    atom: {
      symbol: 'ATOM',
      name: 'Cosmos Hub',
      logoUrl:
        'https://assets.coingecko.com/coins/images/1481/large/cosmos_hub.png',
    },
    near: {
      symbol: 'NEAR',
      name: 'NEAR Protocol',
      logoUrl: 'https://assets.coingecko.com/coins/images/10365/large/near.jpg',
    },
    ftm: {
      symbol: 'FTM',
      name: 'Fantom',
      logoUrl:
        'https://assets.coingecko.com/coins/images/4001/large/Fantom_round.png',
    },
    algo: {
      symbol: 'ALGO',
      name: 'Algorand',
      logoUrl:
        'https://assets.coingecko.com/coins/images/4380/large/download.png',
    },
    vet: {
      symbol: 'VET',
      name: 'VeChain',
      logoUrl:
        'https://assets.coingecko.com/coins/images/307/large/VeChain-Logo-768x725.png',
    },
    icp: {
      symbol: 'ICP',
      name: 'Internet Computer',
      logoUrl:
        'https://assets.coingecko.com/coins/images/14495/large/Internet_Computer_logo.png',
    },
    fil: {
      symbol: 'FIL',
      name: 'Filecoin',
      logoUrl:
        'https://assets.coingecko.com/coins/images/12817/large/filecoin.png',
    },
    trx: {
      symbol: 'TRX',
      name: 'TRON',
      logoUrl:
        'https://assets.coingecko.com/coins/images/1094/large/tron-logo.png',
    },
    xrp: {
      symbol: 'XRP',
      name: 'XRP',
      logoUrl:
        'https://assets.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png',
    },
    ltc: {
      symbol: 'LTC',
      name: 'Litecoin',
      logoUrl: 'https://assets.coingecko.com/coins/images/2/large/litecoin.png',
    },
    doge: {
      symbol: 'DOGE',
      name: 'Dogecoin',
      logoUrl: 'https://assets.coingecko.com/coins/images/5/large/dogecoin.png',
    },
    shib: {
      symbol: 'SHIB',
      name: 'Shiba Inu',
      logoUrl:
        'https://assets.coingecko.com/coins/images/11939/large/shiba.png',
    },
    // Add more coins as needed
    usdt: {
      symbol: 'USDT',
      name: 'Tether',
      logoUrl: 'https://assets.coingecko.com/coins/images/325/large/Tether.png',
    },
    usdc: {
      symbol: 'USDC',
      name: 'USD Coin',
      logoUrl:
        'https://assets.coingecko.com/coins/images/6319/large/USD_Coin_icon.png',
    },
    busd: {
      symbol: 'BUSD',
      name: 'Binance USD',
      logoUrl: 'https://assets.coingecko.com/coins/images/9576/large/BUSD.png',
    },
  };

  // Get coin logo by symbol
  getCoinLogo(symbol: string): CoinLogo | null {
    const normalizedSymbol = symbol.toLowerCase();
    return this.coinLogos[normalizedSymbol] || null;
  }

  // Get logo URL by symbol
  getLogoUrl(symbol: string): string | null {
    const coin = this.getCoinLogo(symbol);
    return coin?.logoUrl || null;
  }

  // Get all supported coins
  getAllCoins(): CoinLogo[] {
    return Object.values(this.coinLogos);
  }

  // Add new coin
  addCoin(symbol: string, name: string, logoUrl: string): void {
    this.coinLogos[symbol.toLowerCase()] = {
      symbol: symbol.toUpperCase(),
      name,
      logoUrl,
    };
  }
}

export const simpleCoinLogoService = new SimpleCoinLogoService();
export default simpleCoinLogoService;
