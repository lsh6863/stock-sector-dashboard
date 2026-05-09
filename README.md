# Sector Money Flow Dashboard

KIS Developers Open API를 백엔드 프록시에서 호출하고, Expo/React Native 앱은 백엔드가 집계한 섹터별 거래대금 순위를 표시합니다.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/lsh6863/stock-sector-dashboard)

## Architecture

- `server/index.js`: KIS OAuth 토큰 발급, 토큰 캐시, 종목 현재가 호출, 지수 호출, 섹터 집계, API 캐시
- `src/services/marketRepository.ts`: 앱에서 백엔드 `/api/dashboard/sectors` 호출, 실패 시 샘플 데이터 폴백
- `src/components`: 상단 시장 요약, 필터, 섹터별 종목 테이블 UI
- `src/data/sectors.ts`: 앱 폴백용 섹터 데이터

## Run

```bash
npm install
npm run server
npm run start
```

두 프로세스를 함께 실행하려면:

```bash
npm run dev
```

웹 브라우저에서 UI를 확인하려면:

```bash
npm run web:preview
```

## Environment

`.env` 파일을 만들고 아래 값을 설정합니다.

```bash
EXPO_PUBLIC_API_BASE_URL=http://localhost:4000

DATA_PROVIDER=kiwoom
REQUIRE_PROVIDER=false
KIWOOM_APP_KEY=your_kiwoom_app_key
KIWOOM_SECRET_KEY=your_kiwoom_secret_key
KIWOOM_BASE_URL=https://api.kiwoom.com
KIWOOM_REQUEST_INTERVAL_MS=180
KIWOOM_RATE_LIMIT_RETRY_MS=1200
PROVIDER_CACHE_TTL_MS=15000

KIS_APP_KEY=your_app_key
KIS_APP_SECRET=your_app_secret
KIS_BASE_URL=https://openapi.koreainvestment.com:9443
KIS_POLL_INTERVAL_MS=15000
```

`DATA_PROVIDER`는 `kiwoom`, `kis` 중 하나로 지정할 수 있습니다. 지정한 provider의 키가 없으면 백엔드는 샘플 데이터를 반환합니다. 백엔드가 꺼져 있으면 앱은 내부 샘플 데이터로 폴백합니다.

키움 REST API 매핑:

- OAuth 토큰: `au10001`, `POST /oauth2/token`
- 종목 체결정보: `ka10003`, `POST /api/dostk/stkinfo`
- 업종/시장 지수 현재가: `ka20001`, `POST /api/dostk/sect`

## API

```http
GET /health
GET /api/provider/diagnostics
GET /api/dashboard/sectors
```

`/api/provider/diagnostics`는 토큰 발급, 대표 지수, 대표 종목 조회가 되는지 민감한 키를 노출하지 않고 점검합니다.

`/api/dashboard/sectors` 응답은 다음 형태입니다.

```json
{
  "sectors": [],
  "indexes": [],
  "source": "kis",
  "refreshedAt": "2026-04-27T03:00:00.000Z"
}
```

## Backend Docker

```bash
docker build -t sector-money-flow-api .
docker run --env-file .env -p 4000:4000 sector-money-flow-api
```

운영에서는 `REQUIRE_PROVIDER=true`를 설정해 API 키 누락 시 서버가 샘플 데이터로 조용히 동작하지 않게 하세요.

## EAS Build

`eas.json`의 `https://YOUR_API_DOMAIN`을 운영 백엔드 주소로 바꾼 뒤 내부 테스트 빌드를 만듭니다.

```bash
npx eas build --profile preview --platform android
npx eas build --profile preview --platform ios
```

## Store Release Timing

앱 등록은 보통 다음 순서가 끝난 뒤 진행합니다.

1. KIS 실데이터 호출 검증
2. 백엔드 프록시 운영 배포
3. 앱에서 운영 API URL 연결
4. 실기기 QA와 개인정보/금융 고지 문구 정리
5. Android 내부 테스트 또는 iOS TestFlight 배포
6. 스토어 심사 제출

즉, 지금 단계에서는 스토어 등록보다 백엔드와 실데이터 검증을 먼저 마무리하는 것이 맞습니다.
