import { SECTORS } from '../data/sectors';
import { MarketIndex, StockQuote } from '../types/market';

const baseByCode: Record<string, number> = {
  '005930': 78500,
  '000660': 184500,
  '042700': 62800,
  '108320': 70600,
  '373220': 412000,
  '051910': 382000,
  '006400': 385000,
  '247540': 82000,
  '352820': 195000,
  '041510': 89000,
  '035900': 112000,
  '122870': 66500,
  '005380': 251000,
  '000270': 119000,
  '012330': 238500,
  '161390': 43200,
};

export async function fetchMockStockQuotes(): Promise<StockQuote[]> {
  const now = Date.now();

  return SECTORS.flatMap((sector, sectorIndex) =>
    sector.stocks.map((stock, stockIndex) => {
      const pulse = Math.sin(now / 180000 + sectorIndex * 0.9 + stockIndex * 0.45);
      const tradingValue = Math.round((320_000_000_000 + Math.abs(pulse) * 950_000_000_000) / (stockIndex + 1));
      const changeRate = Number((pulse * 4.5).toFixed(2));
      const price = Math.round((baseByCode[stock.code] ?? 50000) * (1 + changeRate / 100));

      return {
        ...stock,
        sectorId: sector.id,
        price,
        change: Math.round(price * (changeRate / 100)),
        changeRate,
        tradingValue,
      };
    }),
  );
}

export async function fetchMockIndexes(): Promise<MarketIndex[]> {
  const wave = Math.sin(Date.now() / 240000);

  return [
    {
      name: 'KOSPI',
      value: Number((2790 + wave * 18).toFixed(2)),
      change: Number((wave * 11.2).toFixed(2)),
      changeRate: Number((wave * 0.64).toFixed(2)),
    },
    {
      name: 'KOSDAQ',
      value: Number((875 + wave * 9).toFixed(2)),
      change: Number((wave * 6.8).toFixed(2)),
      changeRate: Number((wave * 0.78).toFixed(2)),
    },
  ];
}
