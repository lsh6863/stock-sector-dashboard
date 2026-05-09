import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { DisclosureNotice } from './src/components/DisclosureNotice';
import { IndexSummary } from './src/components/IndexSummary';
import { SectorCard } from './src/components/SectorCard';
import { useSectorDashboard } from './src/hooks/useSectorDashboard';
import { formatUpdateTime } from './src/utils/format';

type MarketFilter = 'ALL' | 'J' | 'Q';

export default function App() {
  const { sectors, indexes, loading, error, refreshedAt, source, refresh } = useSectorDashboard();
  const [filter, setFilter] = useState<MarketFilter>('ALL');

  const filteredSectors = useMemo(() => {
    if (filter === 'ALL') {
      return sectors;
    }

    return sectors
      .map((sector) => ({
        ...sector,
        topStocks: sector.topStocks.filter((stock) => stock.market === filter),
      }))
      .filter((sector) => sector.topStocks.length > 0);
  }, [filter, sectors]);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <View style={styles.header}>
          <View style={styles.titleWrap}>
            <Text style={styles.title}>섹터별 거래대금 순위</Text>
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
            <Text style={styles.sourceBadge}>{sourceLabel(source)}</Text>
          </View>
          <Text style={styles.timestamp}>{formatUpdateTime(refreshedAt)}</Text>
        </View>

        <IndexSummary indexes={indexes} sectors={sectors} />

        <View style={styles.filters}>
          {[
            ['ALL', '전체'],
            ['J', '코스피'],
            ['Q', '코스닥'],
          ].map(([value, label]) => {
            const active = filter === value;
            return (
              <Text
                key={value}
                onPress={() => setFilter(value as MarketFilter)}
                style={[styles.filterChip, active ? styles.filterChipActive : styles.filterChipIdle]}
              >
                {label}
              </Text>
            );
          })}
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {loading && sectors.length === 0 ? (
          <View style={styles.loading}>
            <ActivityIndicator color="#2364AA" />
            <Text style={styles.loadingText}>시세를 불러오는 중입니다</Text>
          </View>
        ) : (
          <FlatList
            data={filteredSectors}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => <SectorCard sector={item} rank={index + 1} />}
            ListFooterComponent={<DisclosureNotice />}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            onRefresh={refresh}
            refreshing={loading}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function sourceLabel(source: 'kiwoom' | 'kis' | 'mock' | 'fallback') {
  if (source === 'kiwoom') {
    return 'KIWOOM';
  }

  if (source === 'kis') {
    return 'KIS';
  }

  return 'DEMO';
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F7F4',
  },
  header: {
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 1,
  },
  title: {
    color: '#1F252B',
    fontSize: 19,
    fontWeight: '800',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#DDECCB',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#6CA43D',
  },
  liveText: {
    color: '#527B2F',
    fontSize: 11,
    fontWeight: '900',
  },
  sourceBadge: {
    color: '#3A424A',
    backgroundColor: '#E9EDF2',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
    fontSize: 11,
    fontWeight: '900',
  },
  timestamp: {
    color: '#6E747B',
    fontSize: 12,
  },
  filters: {
    paddingHorizontal: 8,
    paddingTop: 18,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterChip: {
    minWidth: 58,
    textAlign: 'center',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
    overflow: 'hidden',
    fontSize: 13,
    fontWeight: '800',
    borderWidth: 1,
  },
  filterChipActive: {
    color: '#FFFFFF',
    backgroundColor: '#151719',
    borderColor: '#151719',
  },
  filterChipIdle: {
    color: '#596069',
    backgroundColor: '#FFFFFF',
    borderColor: '#C9CDD2',
  },
  error: {
    marginHorizontal: 8,
    marginBottom: 8,
    padding: 10,
    borderRadius: 8,
    color: '#7A2E16',
    backgroundColor: '#FFE6D6',
    fontSize: 12,
    lineHeight: 18,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#5D6B7A',
    fontSize: 14,
  },
  listContent: {
    paddingHorizontal: 8,
    paddingBottom: 28,
    gap: 12,
  },
});
