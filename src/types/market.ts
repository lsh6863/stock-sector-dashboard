export type MarketCode = 'J' | 'Q';

export type StockQuote = {
  code: string;
  name: string;
  sectorId: string;
  market: MarketCode;
  price: number;
  change: number;
  changeRate: number;
  tradingValue: number;
};

export type SectorDefinition = {
  id: string;
  name: string;
  stocks: Array<{
    code: string;
    name: string;
    market: MarketCode;
  }>;
};

export type SectorRank = {
  id: string;
  name: string;
  totalTradingValue: number;
  weightedChangeRate: number;
  topStocks: StockQuote[];
};

export type MarketIndex = {
  name: 'KOSPI' | 'KOSDAQ';
  value: number;
  change: number;
  changeRate: number;
};
