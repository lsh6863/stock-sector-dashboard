import { StyleSheet, Text, View } from 'react-native';

export function DisclosureNotice() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        본 앱의 시세와 거래대금 정보는 투자 참고용이며 매매 권유나 투자 자문이 아닙니다. 데이터는 지연되거나
        실제 거래소 정보와 차이가 있을 수 있습니다.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 4,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#ECEFF3',
    borderWidth: 1,
    borderColor: '#D7DDE5',
  },
  text: {
    color: '#59636E',
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 17,
  },
});
