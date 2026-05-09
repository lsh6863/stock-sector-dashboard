# Render 백엔드 배포 가이드

이 문서는 Google Play 내부 테스트 전에 백엔드 API를 HTTPS 주소로 올리기 위한 Render 기준 절차입니다.

## 1. 사전 준비

- GitHub 저장소에 프로젝트 업로드
- Render 계정 생성
- 키움 REST API 앱키/시크릿키 준비

주의: `.env`는 `.gitignore`와 `.easignore`에 포함되어 있으므로 저장소에 올리지 않습니다.

## 2. Render 서비스 생성

1. Render Dashboard에서 `New` 선택
2. `Blueprint` 또는 `Web Service` 선택
3. GitHub 저장소 연결
4. `render.yaml`이 감지되면 `sector-money-flow-api` 서비스 생성

## 3. 환경변수 입력

Render 서비스의 Environment 탭에서 아래 값을 설정합니다.

```bash
NODE_ENV=production
DATA_PROVIDER=kiwoom
REQUIRE_PROVIDER=true
KIWOOM_BASE_URL=https://api.kiwoom.com
KIWOOM_REQUEST_INTERVAL_MS=180
KIWOOM_RATE_LIMIT_RETRY_MS=1200
PROVIDER_CACHE_TTL_MS=15000
KIWOOM_APP_KEY=발급받은_키움_앱키
KIWOOM_SECRET_KEY=발급받은_키움_시크릿키
```

`ALLOWED_ORIGINS`는 모바일 앱만 쓸 경우 비워둘 수 있습니다. 웹 프리뷰 도메인을 제한하고 싶으면 해당 도메인을 쉼표로 추가합니다.

## 4. 배포 후 확인

Render가 제공하는 HTTPS 주소를 기준으로 확인합니다.

```text
https://YOUR_RENDER_DOMAIN/health
https://YOUR_RENDER_DOMAIN/api/provider/diagnostics
https://YOUR_RENDER_DOMAIN/api/dashboard/sectors
https://YOUR_RENDER_DOMAIN/privacy
```

정상 기준:

- `/health`의 `source`가 `kiwoom`
- `/api/provider/diagnostics`의 `ok`가 `true`
- `/api/dashboard/sectors`의 `source`가 `kiwoom`
- `/privacy` 페이지가 브라우저에서 열림

## 5. 앱 빌드 URL 교체

`eas.json`에서 `https://YOUR_API_DOMAIN`을 Render HTTPS 주소로 변경합니다.

예:

```json
{
  "EXPO_PUBLIC_API_BASE_URL": "https://sector-money-flow-api.onrender.com"
}
```

그 다음 Android 내부 테스트 빌드를 생성합니다.

```bash
npx eas build --profile preview --platform android
```
