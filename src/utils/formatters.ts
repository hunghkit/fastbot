// Format utilities for cryptocurrency data
export const formatPrice = (price?: number): string => {
  if (!price) {
    return '-';
  }

  if (price >= 1) {
    return price.toFixed(2);
  } else if (price >= 0.01) {
    return price.toFixed(4);
  }

  return price.toFixed(6);
};

export const formatVolume = (volume: number): string => {
  if (volume >= 1000000) {
    return `${(volume / 1000000).toFixed(1)}M`;
  } else if (volume >= 1000) {
    return `${(volume / 1000).toFixed(1)}K`;
  }
  return volume.toFixed(0);
};

export const formatPercentage = (percentage: number): string => {
  return `${percentage >= 0 ? '+' : ''}${percentage.toFixed(2)}%`;
};

export const formatChange = (change: number): string => {
  return `${change >= 0 ? '+' : ''}${formatPrice(Math.abs(change))}`;
};

export const formatNumber = (num: number, decimals: number = 2): string => {
  return num?.toFixed(decimals);
};

export const formatLargeNumber = (num: number): string => {
  if (num >= 1000000000) {
    return `${(num / 1000000000).toFixed(1)}B`;
  } else if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toFixed(0);
};

export const formatCurrency = (
  amount: number,
  currency: string = 'USDT',
): string => {
  return `${formatPrice(amount)} ${currency}`;
};

export const formatSymbol = (
  symbol: string,
  removeQuote: boolean = true,
): string => {
  if (removeQuote) {
    return symbol.replace('/USDT', '').replace('/BTC', '').replace('/ETH', '');
  }
  return symbol;
};

export const formatBaseSymbol = (symbol: string): string => {
  return symbol.split('/')[0] || symbol;
};

export const formatQuoteSymbol = (symbol: string): string => {
  return symbol.split('/')[1] || '';
};
