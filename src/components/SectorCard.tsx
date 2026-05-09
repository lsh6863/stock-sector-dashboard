import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { SectorRank } from '../types/market';
import { formatKRW, formatSignedNumber, formatSignedPercent } from '../utils/format';

type Props = {
  sector: SectorRank;
  rank: number;
};

export function SectorCard({ sector, rank }: Props) {
  const isPositive = sector.weightedChangeRate >= 0;
  const maxTradingValue = Math.max(...sector.topStocks.map((stock) => stock.tradingValue), 1);
  const rankTone = getRankTone(rank);

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.titleWrap}>
          <View style={[styles.sectorIcon, { backgroundColor: rankTone.soft }]}>
            <Feather name={rank === 1 ? 'cpu' : rank === 2 ? 'battery-charging' : 'layers'} size={15} color={rankTone.strong} />
          </View>
          <View style={styles.titleTextWrap}>
            <Text style={styles.sectorName}>{sector.name}</Text>
            <Text style={styles.totalValue}>
              총 {formatKRW(sector.totalTradingValue)} · {sector.topStocks.length}종목 ·{' '}
              <Text style={isPositive ? styles.positive : styles.negative}>
                {formatSignedPercent(sector.weightedChangeRate)}
              </Text>
            </Text>
          </View>
        </View>
        <View style={styles.rankPanel}>
          <Text style={[styles.rankBadge, { color: rankTone.strong, backgroundColor: rankTone.soft }]}>
            #{rank}
          </Text>
          <View style={styles.rankBarTrack}>
            <View
              style={[
                styles.rankBarFill,
                {
                  width: `${Math.max(28, Math.min(100, sector.totalTradingValue / 20_000_000_000))}%`,
                  backgroundColor: rankTone.strong,
                },
              ]}
            />
          </View>
          <Text style={styles.caret}>▲</Text>
        </View>
      </View>

      <View style={styles.tableHeader}>
        <Text style={[styles.headerCell, styles.nameColumn]}>종목명</Text>
        <Text style={[styles.headerCell, styles.priceColumn]}>현재가</Text>
        <Text style={[styles.headerCell, styles.changeColumn]}>전일비</Text>
        <Text style={[styles.headerCell, styles.rateColumn]}>등락률</Text>
        <Text style={[styles.headerCell, styles.tradeColumn]}>거래대금</Text>
      </View>

      <View style={styles.stockList}>
        {sector.topStocks.map((stock, stockIndex) => {
          const stockPositive = stock.changeRate >= 0;
          const barWidth = Math.max(18, Math.round((stock.tradingValue / maxTradingValue) * 100));
          return (
            <View key={stock.code} style={styles.stockRow}>
              <View style={[styles.stockIdentity, styles.nameColumn]}>
                <Text style={[styles.stockRankMark, { backgroundColor: medalColor(stockIndex) }]}>
                  {stockIndex + 1}
                </Text>
                <View style={styles.stockNameWrap}>
                  <Text style={styles.stockName} numberOfLines={1}>
                    {stock.name}
                  </Text>
                  <Text style={styles.stockCode}>{stock.code}</Text>
                </View>
              </View>
              <Text style={[styles.stockPrice, styles.priceColumn]} numberOfLines={1}>
                {stock.price.toLocaleString('ko-KR')}
              </Text>
              <Text
                style={[styles.stockDelta, styles.changeColumn, stockPositive ? styles.positive : styles.negative]}
                numberOfLines={1}
              >
                {formatSignedNumber(stock.change)}
              </Text>
              <View style={[styles.rateColumn, styles.rateWrap]}>
                <Text style={[styles.stockRate, stockPositive ? styles.positivePill : styles.negativePill]}>
                  {formatSignedPercent(stock.changeRate)}
                </Text>
              </View>
              <View style={[styles.tradeColumn, styles.tradeWrap]}>
                <View style={styles.tradeBarTrack}>
                  <View style={[styles.tradeBarFill, { width: `${barWidth}%`, backgroundColor: rankTone.bar }]} />
                </View>
                <Text style={styles.stockTrade}>{formatKRW(stock.tradingValue)}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function getRankTone(rank: number) {
  if (rank === 1) {
    return { strong: '#2B73C8', soft: '#E4F1FF', bar: '#8DBCEA' };
  }

  if (rank === 2) {
    return { strong: '#B7771B', soft: '#FFF2D8', bar: '#DDBB88' };
  }

  return { strong: '#4E7D4A', soft: '#E9F3E3', bar: '#9CC38C' };
}

function medalColor(index: number) {
  return ['#FFE6CC', '#DDF0FF', '#E6F7DF', '#EEF2F6'][index] ?? '#EEF2F6';
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#D7D9DC',
  },
  cardHeader: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  sectorIcon: {
    width: 28,
    height: 28,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  sectorName: {
    color: '#22272D',
    fontSize: 15,
    fontWeight: '900',
  },
  totalValue: {
    color: '#5C646C',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 3,
  },
  rankPanel: {
    width: 150,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
  },
  rankBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
    fontSize: 12,
    fontWeight: '900',
  },
  rankBarTrack: {
    width: 78,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#EEF1F4',
    overflow: 'hidden',
  },
  rankBarFill: {
    height: 4,
    borderRadius: 999,
  },
  caret: {
    color: '#71767C',
    fontSize: 11,
    fontWeight: '900',
  },
  tableHeader: {
    minHeight: 30,
    backgroundColor: '#F3F2ED',
    borderTopWidth: 1,
    borderTopColor: '#D7D9DC',
    borderBottomWidth: 1,
    borderBottomColor: '#D7D9DC',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  headerCell: {
    color: '#596069',
    fontSize: 11,
    fontWeight: '800',
  },
  nameColumn: {
    flex: 1.55,
  },
  priceColumn: {
    flex: 0.82,
    textAlign: 'right',
  },
  changeColumn: {
    flex: 0.74,
    textAlign: 'right',
  },
  rateColumn: {
    flex: 0.78,
    alignItems: 'flex-end',
    textAlign: 'center',
  },
  tradeColumn: {
    flex: 1.3,
    alignItems: 'flex-end',
    textAlign: 'right',
  },
  stockList: {
    backgroundColor: '#FFFFFF',
  },
  stockRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E1E3E5',
    paddingHorizontal: 14,
    gap: 8,
  },
  stockIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 0,
  },
  stockRankMark: {
    width: 20,
    height: 20,
    borderRadius: 4,
    overflow: 'hidden',
    color: '#313841',
    textAlign: 'center',
    lineHeight: 20,
    fontSize: 11,
    fontWeight: '900',
  },
  stockNameWrap: {
    flex: 1,
    minWidth: 0,
  },
  stockName: {
    color: '#1D232A',
    fontSize: 13,
    fontWeight: '900',
  },
  stockCode: {
    color: '#7D858E',
    fontSize: 11,
    marginTop: 2,
  },
  stockPrice: {
    color: '#171B20',
    fontSize: 13,
    fontWeight: '900',
  },
  stockDelta: {
    fontSize: 13,
    fontWeight: '800',
  },
  rateWrap: {
    justifyContent: 'center',
  },
  stockRate: {
    minWidth: 58,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
    overflow: 'hidden',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '900',
  },
  tradeWrap: {
    gap: 5,
  },
  tradeBarTrack: {
    width: 56,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#E9EDF1',
    overflow: 'hidden',
  },
  tradeBarFill: {
    height: 4,
    borderRadius: 999,
  },
  stockTrade: {
    color: '#171B20',
    fontSize: 13,
    fontWeight: '900',
  },
  positive: {
    color: '#D63B2A',
  },
  negative: {
    color: '#2364AA',
  },
  positivePill: {
    color: '#B8402C',
    backgroundColor: '#FCEAE4',
  },
  negativePill: {
    color: '#1F69A9',
    backgroundColor: '#E5F1FC',
  },
});
