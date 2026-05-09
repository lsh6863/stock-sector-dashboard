import { useCallback, useEffect, useRef, useState } from 'react';

import { appConfig } from '../config/app';
import { fetchDashboardSnapshot } from '../services/marketRepository';
import { MarketIndex, SectorRank } from '../types/market';

export function useSectorDashboard() {
  const [sectors, setSectors] = useState<SectorRank[]>([]);
  const [indexes, setIndexes] = useState<MarketIndex[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshedAt, setRefreshedAt] = useState<Date | null>(null);
  const [source, setSource] = useState<'kiwoom' | 'kis' | 'mock' | 'fallback'>('mock');
  const inFlight = useRef(false);

  const refresh = useCallback(async () => {
    if (inFlight.current) {
      return;
    }

    inFlight.current = true;
    setLoading(true);

    try {
      const snapshot = await fetchDashboardSnapshot();
      setSectors(snapshot.sectors);
      setIndexes(snapshot.indexes);
      setRefreshedAt(snapshot.refreshedAt);
      setSource(snapshot.source);
      setError(
        snapshot.source === 'fallback'
          ? '백엔드 API에 연결할 수 없어 앱 내부 샘플 데이터로 표시 중입니다. npm run server 실행 상태를 확인하세요.'
          : snapshot.source === 'mock'
            ? '백엔드가 실행 중이지만 증권사 API 키가 없어 샘플 데이터로 표시 중입니다. 키움은 .env에 KIWOOM_APP_KEY와 KIWOOM_SECRET_KEY를 설정하세요.'
          : null,
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '시세 갱신 중 알 수 없는 오류가 발생했습니다.');
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, appConfig.pollIntervalMs);

    return () => clearInterval(timer);
  }, [refresh]);

  return {
    sectors,
    indexes,
    loading,
    error,
    refreshedAt,
    source,
    refresh,
  };
}
