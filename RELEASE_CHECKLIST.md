# Release Checklist

## 1. Real Data Provider

- Add `KIWOOM_APP_KEY` and `KIWOOM_SECRET_KEY` to the backend environment.
- Set `DATA_PROVIDER=kiwoom`.
- Set `REQUIRE_PROVIDER=true` in production so the backend fails fast when credentials are missing.
- Confirm `GET /health` returns `source: "kiwoom"`.
- Confirm `GET /api/dashboard/sectors` returns real Kiwoom values during market hours.

## 2. Backend Deployment

- Deploy the Docker image to a service such as AWS ECS, Cloud Run, Fly.io, Railway, Render, or a VPS.
- Set these environment variables on the server:

```bash
PORT=4000
NODE_ENV=production
ALLOWED_ORIGINS=https://your-web-preview-domain
DATA_PROVIDER=kiwoom
REQUIRE_PROVIDER=true
KIWOOM_APP_KEY=...
KIWOOM_SECRET_KEY=...
KIWOOM_BASE_URL=https://api.kiwoom.com
PROVIDER_CACHE_TTL_MS=15000
```

- Put HTTPS in front of the backend.
- Keep brokerage API keys only on the backend server.
- Confirm `GET /api/provider/diagnostics` returns `ok: true`.

## 3. Mobile Build

- Replace `https://YOUR_API_DOMAIN` in `eas.json`.
- Run `npm run typecheck`.
- Build internal test versions:

```bash
npx eas build --profile preview --platform android
npx eas build --profile preview --platform ios
```

## 4. Store Preparation

- Create final app icon and splash assets.
- Prepare screenshots for Android and iOS.
- Prepare privacy policy URL.
- Add a clear notice that market data may be delayed or unavailable.
- Avoid wording that implies investment advice.

## 5. Store Submission

- Android: create Google Play Console app, upload internal testing APK/AAB, then move to review.
- iOS: create App Store Connect app, upload TestFlight build, complete compliance and privacy forms, then submit for review.
