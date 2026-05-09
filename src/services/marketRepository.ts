import { appConfig } from '../config/app';
import { fetchMockIndexes, fetchMockStockQuotes } from '../api/mockMarket';
import { buildSectorRanks } from './sectorAggregator';
import { MarketIndex, SectorRank } from '../types/market';

type DashboardApiResponse = {
  sectors: SectorRank[];
  indexes: MarketIndex[];
  source: 'kiwoom' | 'kis' | 'mock';
  refreshedAt: string;
};

export async function fetchDashboardSnapshot(): Promise<{
  sectors: SectorRank[];
  indexes: MarketIndex[];
  source: 'kiwoom' | 'kis' | 'mock' | 'fallback';
  refreshedAt: Date;
}> {
  try {
    const response = await fetch(`${appConfig.apiBaseUrl}/api/dashboard/sectors`);

    if (!response.ok) {
      throw new Error(`Dashboard API returned ${response.status}`);
    }

    const snapshot = (await response.json()) as DashboardApiResponse;

    return {
      sectors: snapshot.sectors,
      indexes: snapshot.indexes,
      source: snapshot.source,
      refreshedAt: new Date(snapshot.refreshedAt),
    };
  } catch {
    const [quotes, indexes] = await Promise.all([fetchMockStockQuotes(), fetchMockIndexes()]);

    return {
      sectors: buildSectorRanks(quotes),
      indexes,
      source: 'fallback',
      refreshedAt: new Date(),
    };
  }
}
