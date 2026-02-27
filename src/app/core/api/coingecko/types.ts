export type CoinGeckoMarketCoinDto = {
  id: string;
  symbol: string;
  name: string;
  image?: string;
  current_price: number;
  market_cap?: number;
  market_cap_rank?: number;
  total_volume?: number;
  high_24h?: number;
  low_24h?: number;
  ath?: number;
  atl?: number;
  price_change_percentage_1h_in_currency?: number;
  price_change_percentage_24h_in_currency?: number;
  price_change_percentage_7d_in_currency?: number;
};

export type CoinGeckoSearchCoinDto = {
  id: string;
  name: string;
  symbol: string;
  thumb?: string;
  market_cap_rank?: number;
};

export type CoinGeckoTrendingCoinItemDto = {
  id: string;
  name: string;
  symbol: string;
  thumb?: string;
  market_cap_rank?: number;
  price_btc?: number;
};

export type CoinGeckoCategoryDto = {
  id: string;
  name: string;
};

export type CoinGeckoCategoryListItemDto = {
  category_id: string;
  name: string;
};
