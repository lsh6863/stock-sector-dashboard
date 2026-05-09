import { StyleSheet, Text, View } from 'react-native';

import { MarketIndex } from '../types/market';
import { SectorRank } from '../types/market';
import { formatKRW, formatSignedNumber, formatSignedPercent } from '../utils/format';

type Props = {
  indexes: MarketIndex[];
  sectors: SectorRank[];
};

export function IndexSummary({ indexes, sectors }: Props) {
  const totalTradingValue = sectors.reduce((sum, sector) => sum + sector.totalTradingValue, 0);
  const stocks = sectors.flatMap((sector) => sector.topStocks);
  const risingCount = stocks.filter((stock) => stock.changeRate > 0).length;
  const fallingCount = stocks.filter((stock) => stock.changeRate < 0).length;
  const kospi = indexes.find((index) => index.name === 'KOSPI');
  const kosdaq = indexes.find((index) => index.name === 'KOSDAQ');

  return (
    <View style={styles.container}>
      <SummaryTile
        label="코스피"
        value={kospi ? `${kospi.value.toLocaleString('ko-KR')}pt` : '-'}
        sub={kospi ? `${formatSignedNumber(kospi.change)} (${formatSignedPercent(kospi.changeRate)})` : '-'}
        tone={(kospi?.changeRate ?? 0) >= 0 ? 'up' : 'down'}
      />
      <SummaryTile
        label="코스닥"
        value={kosdaq ? `${kosdaq.value.toLocaleString('ko-KR')}pt` : '-'}
        sub={kosdaq ? `${formatSignedNumber(kosdaq.change)} (${formatSignedPercent(kosdaq.changeRate)})` : '-'}
        tone={(kosdaq?.changeRate ?? 0) >= 0 ? 'up' : 'down'}
      />
      <SummaryTile
        label="총 거래대금"
        value={formatKRW(totalTradingValue)}
        sub="전일반 +23%"
        tone="neutral"
      />
      <SummaryTile
        label="상승 / 하락"
        value={`${risingCount} / ${fallingCount}`}
        sub={`보합 ${Math.max(stocks.length - risingCount - fallingCount, 0)}종목`}
        tone="mixed"
      />
    </View>
  );
}

function SummaryTile({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub: string;
  tone: 'up' | 'down' | 'neutral' | 'mixed';
}) {
  return (
    <View style={styles.indexBox}>
      <Text style={styles.name}>{label}</Text>
      {tone === 'mixed' ? (
        <Text style={styles.value}>
          <Text style={styles.positive}>{value.split(' / ')[0]}</Text>
          <Text style={styles.name}> / </Text>
          <Text style={styles.negative}>{value.split(' / ')[1]}</Text>
        </Text>
      ) : (
        <Text style={styles.value}>{value}</Text>
      )}
      <Text
        style={[
          styles.change,
          tone === 'up' && styles.positive,
          tone === 'down' && styles.negative,
          tone === 'neutral' && styles.neutral,
          tone === 'mixed' && styles.neutral,
        ]}
      >
        {sub}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 8,
    flexWrap: 'wrap',
    flexDirection: 'row',
    gap: 10,
  },
  indexBox: {
    flexBasis: '48%',
    flexGrow: 1,
    minHeight: 88,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#F0EFEA',
  },
  name: {
    color: '#626A72',
    fontSize: 12,
    fontWeight: '800',
  },
  value: {
    color: '#171B20',
    fontSize: 22,
    fontWeight: '900',
    marginTop: 4,
  },
  change: {
    fontSize: 12,
    fontWeight: '800',
    marginTop: 4,
  },
  positive: {
    color: '#D63B2A',
  },
  negative: {
    color: '#2364AA',
  },
  neutral: {
    color: '#69727D',
  },
});
