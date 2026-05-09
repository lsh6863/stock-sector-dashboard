# 출시 전 다음 작업

## 1. 백엔드 운영 배포

현재 앱은 로컬 백엔드 `http://localhost:4000`을 바라봅니다. Google Play에 올릴 빌드는 반드시 HTTPS 운영 API를 사용해야 합니다.

Render를 사용할 경우 [backend-deploy-render-ko.md](./backend-deploy-render-ko.md)를 따르면 됩니다.

필요한 운영 환경변수:

```bash
PORT=4000
NODE_ENV=production
DATA_PROVIDER=kiwoom
REQUIRE_PROVIDER=true
KIWOOM_APP_KEY=...
KIWOOM_SECRET_KEY=...
KIWOOM_BASE_URL=https://api.kiwoom.com
KIWOOM_REQUEST_INTERVAL_MS=180
KIWOOM_RATE_LIMIT_RETRY_MS=1200
PROVIDER_CACHE_TTL_MS=15000
```

## 2. EAS API URL 교체

`eas.json`의 `https://YOUR_API_DOMAIN`을 실제 운영 API 주소로 바꿉니다.

개인정보처리방침 URL은 운영 백엔드의 `/privacy`를 사용할 수 있습니다.

## 3. Android 내부 테스트 빌드

```bash
npx eas build --profile preview --platform android
```

## 4. Google Play Console

- 앱 만들기
- 앱 이름, 설명, 아이콘, 스크린샷 등록
- 개인정보처리방침 URL 등록
- 데이터 보안 설문 작성
- 콘텐츠 등급 설문 작성
- 내부 테스트 트랙에 APK/AAB 업로드

## 5. 프로덕션 제출

내부 테스트에서 실기기 확인 후 프로덕션 트랙으로 승격합니다.
