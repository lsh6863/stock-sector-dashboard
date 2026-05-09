# Google Play 제출 절차

## 현재 완료된 것

- 키움 REST API 실데이터 연동
- 백엔드 API
- 개인정보처리방침 페이지 `/privacy`
- 앱 아이콘/스플래시
- 투자 유의 고지
- Play Store 등록 문구 초안
- EAS 빌드 설정 초안

## 아직 필요한 것

1. Google Play 개발자 계정
2. GitHub 저장소
3. Render 등 운영 백엔드 배포
4. 운영 API URL
5. EAS/Expo 계정
6. Android 내부 테스트 빌드

## 순서

### 1. GitHub 저장소 만들기

현재 폴더는 아직 Git 저장소가 아닙니다.

```bash
git init
git add .
git commit -m "Initial release candidate"
git branch -M main
git remote add origin https://github.com/YOUR_ID/YOUR_REPO.git
git push -u origin main
```

주의: `.env`는 `.gitignore`에 포함되어 있으므로 커밋되지 않아야 합니다.

### 2. Render 백엔드 배포

[backend-deploy-render-ko.md](./backend-deploy-render-ko.md)를 따라 백엔드를 배포합니다.

배포 후 확인:

```text
https://YOUR_API_DOMAIN/health
https://YOUR_API_DOMAIN/api/provider/diagnostics
https://YOUR_API_DOMAIN/api/dashboard/sectors
https://YOUR_API_DOMAIN/privacy
```

### 3. EAS URL 변경

`eas.json`의 `https://YOUR_API_DOMAIN`을 실제 백엔드 주소로 바꿉니다.

### 4. Android 내부 테스트 빌드

```bash
npx eas login
npx eas build --profile preview --platform android
```

### 5. Google Play Console 등록

- 앱 만들기
- 앱 이름: 섹터 머니플로우
- 개인정보처리방침 URL: `https://YOUR_API_DOMAIN/privacy`
- 앱 아이콘: `assets/icon.png`
- 설명: `docs/play-store-listing-ko.md` 참고
- 데이터 보안: `docs/data-safety-notes-ko.md` 참고
- 내부 테스트 트랙에 AAB/APK 업로드

### 6. 내부 테스트 후 프로덕션

내부 테스트에서 아래를 확인합니다.

- 앱 실행
- `KIWOOM` 배지 표시
- 코스피/코스닥 값 표시
- 섹터 카드 표시
- 하단 투자 유의 고지 표시
- 네트워크 오류 시 앱이 멈추지 않는지

문제가 없으면 프로덕션 트랙으로 승격합니다.
