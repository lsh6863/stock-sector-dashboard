import { SectorDefinition } from '../types/market';

export const SECTORS: SectorDefinition[] = [
  {
    id: 'semiconductor',
    name: '반도체',
    stocks: [
      { code: '005930', name: '삼성전자', market: 'J' },
      { code: '000660', name: 'SK하이닉스', market: 'J' },
      { code: '042700', name: '한미반도체', market: 'J' },
      { code: '108320', name: 'LX세미콘', market: 'J' },
    ],
  },
  {
    id: 'battery',
    name: '2차전지',
    stocks: [
      { code: '373220', name: 'LG에너지솔루션', market: 'J' },
      { code: '051910', name: 'LG화학', market: 'J' },
      { code: '006400', name: '삼성SDI', market: 'J' },
      { code: '247540', name: '에코프로비엠', market: 'Q' },
    ],
  },
  {
    id: 'entertainment',
    name: '엔터/콘텐츠',
    stocks: [
      { code: '352820', name: '하이브', market: 'J' },
      { code: '041510', name: '에스엠', market: 'Q' },
      { code: '035900', name: 'JYP Ent.', market: 'Q' },
      { code: '122870', name: '와이지엔터', market: 'Q' },
    ],
  },
  {
    id: 'mobility',
    name: '자동차/부품',
    stocks: [
      { code: '005380', name: '현대차', market: 'J' },
      { code: '000270', name: '기아', market: 'J' },
      { code: '012330', name: '현대모비스', market: 'J' },
      { code: '161390', name: '한국타이어앤테크놀로지', market: 'J' },
    ],
  },
];
