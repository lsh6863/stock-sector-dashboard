export function formatKRW(value: number): string {
  if (value >= 1_0000_0000_0000) {
    return `${(value / 1_0000_0000_0000).toFixed(1)}조`;
  }

  if (value >= 1_0000_0000) {
    return `${Math.round(value / 1_0000_0000).toLocaleString('ko-KR')}억`;
  }

  return `${Math.round(value).toLocaleString('ko-KR')}원`;
}

export function formatSignedPercent(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function formatSignedNumber(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toLocaleString('ko-KR')}`;
}

export function formatUpdateTime(date: Date | null): string {
  if (!date) {
    return '대기 중';
  }

  return date.toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}
