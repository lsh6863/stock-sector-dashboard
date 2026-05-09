import { SECTORS } from '../data/sectors';
import { SectorRank, StockQuote } from '../types/market';

export function buildSectorRanks(quotes: StockQuote[]): SectorRank[] {
  return SECTORS.map((sector) => {
    const sectorQuotes = quotes.filter((quote) => quote.sectorId === sector.id);
    const totalTradingValue = sectorQuotes.reduce((sum, quote) => sum + quote.tradingValue, 0);
    const weightedChangeRate =
      totalTradingValue === 0
        ? 0
        : sectorQuotes.reduce(
            (sum, quote) => sum + quote.changeRate * (quote.tradingValue / totalTradingValue),
            0,
          );

    return {
      id: sector.id,
      name: sector.name,
      totalTradingValue,
      weightedChangeRate,
      topStocks: [...sectorQuotes]
        .sort((a, b) => b.tradingValue - a.tradingValue)
        .slice(0, 4),
    };
  }).sort((a, b) => b.totalTradingValue - a.totalTradingValue);
}
