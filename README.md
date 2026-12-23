# BeautyCycle

울쎄라·보톡스·레이저제모 같은 **시술**과 커트·펌·네일·속눈썹 같은 **미용**을 기록하면
다음 권장 시기를 계산해 알려주는 앱입니다. 지금은 PC(Electron) 앱이고, 같은 코드를 나중에 모바일(Capacitor)로 옮길 수 있게 만들었습니다.

## 실행

```bash
npm install
npm run dev        # 개발 모드: Vite + Electron (수정하면 바로 반영)
npm run dev:web    # 브라우저에서만 확인 (http://127.0.0.1:5173)
npm start          # 빌드 후 Electron 실행
npm test           # 주기 계산 로직 테스트
npm run dist:win   # Windows 설치 파일 생성 → release/BeautyCycle-Setup-<버전>.exe
```

설치 파일은 코드 서명이 없어서 처음 실행할 때 Windows SmartScreen 경고가 뜰 수 있습니다 ("추가 정보" → "실행").
데이터는 `%APPDATA%\BeautyCycle`에 저장되며(이전 버전을 쓰던 PC는 기존 `%APPDATA%\시술 주기 관리` 폴더를 그대로 사용), 앱을 삭제해도 데이터는 남습니다.
버전을 올리려면 `package.json`의 `version`을 바꾼 뒤 다시 빌드하세요.

## 디자인

대시보드 UI 템플릿(dashboard user panel)과 그라데이션 UI 키트(gradient UI kit) 디자인을 참고했습니다.
네이비 다크 배경, 아이콘 사이드바, 큰 숫자 통계 타일, 원형 게이지, 블루→바이올렛→핑크 그라데이션 버튼·토글, Poppins/Montserrat 폰트.
색상 값은 `src/styles.css` 맨 위 `:root` 변수에 모여 있습니다.

## 기능

- **분류**: 시술(병원·클리닉) / 미용(헤어·네일·속눈썹·왁싱). 홈·캘린더·기록·관리 항목에서 [전체 | 시술 | 미용]으로 전환
- **관리 항목**: 항목별 권장 간격(최소~최대), 코스 회차(예: 제모 5회), 코스 후 유지 주기. 자주 받는 시술·미용 프리셋 제공
- **상태 계산**: 최근 받은 날 기준 → 여유 / 곧 받을 시기 / 받을 시기 / 권장 기간 지남 / 예약됨 / 코스 완료
- **예약일** 등록 (받은 날을 기록하면 해당 예약은 자동 해제)
- **알림**: 앱 실행 중 하루 한 번 데스크톱 알림
- **캘린더 내보내기(.ics)**: 휴대폰·아웃룩·구글 캘린더에 전날/당일 오전 9시 30분 알람과 함께 등록
- 월간 캘린더, 연도별 기록·비용 합계, JSON 백업/복원

## 구조

```
electron/main.cjs        Electron 창 (PC 전용 껍데기)
src/domain/              순수 로직 — 플랫폼과 무관 (모바일에서도 그대로 사용)
  types.ts               데이터 모델
  status.ts              다음 권장 시기·상태 계산
  date.ts, ics.ts, presets.ts, actions.ts, validate.ts
src/storage/repository.ts  저장소 인터페이스 (현재 localStorage)
src/platform/            알림·파일 저장 (플랫폼별로 교체할 부분)
src/components, src/views  React UI (반응형: 넓으면 사이드바, 좁으면 하단 탭)
```

## iPhone에서 Safari 링크로 쓰기 (웹앱 / PWA)

`npm run build`로 만든 `dist/` 폴더를 HTTPS 정적 호스팅(GitHub Pages, Netlify, Cloudflare Pages 등)에 올리면 됩니다.
iPhone Safari에서 링크 열기 → 공유 버튼 → **홈 화면에 추가** → 앱 아이콘으로 전체 화면 실행.

- 오프라인 동작: 한 번 열고 나면 인터넷 없이도 실행 (`public/sw.js`)
- 데이터는 각 기기(아이폰) 안에만 저장되고 서버로 가지 않음. PC↔아이폰은 설정의 백업 파일로 옮김
- Safari 탭으로만 쓰면 iOS가 오래 안 쓴 사이트 데이터를 지울 수 있으므로, **홈 화면에 추가해서** 쓰고 가끔 백업
- 알림: 웹앱은 예약 알림을 지원하지 않아 **캘린더에 추가**(아이폰 캘린더 알람)로 대신함

## iOS로 옮기기 (Capacitor)

> 웹앱으로 충분하면 아래 Capacitor 이전은 필요 없습니다. 앱이 꺼져 있어도 앱 자체 알림이 필요할 때 진행하세요.

UI·로직(`src/domain`, `src/views`, `src/components`)은 그대로 쓰고, 아래만 바꿉니다.
iOS 빌드는 **macOS + Xcode**가 필요합니다 (Windows에서는 불가).

1. Mac에서: `npm i @capacitor/core @capacitor/ios && npm i -D @capacitor/cli` → `npx cap init` (webDir: `dist`) → `npx cap add ios`
2. **알림** `src/platform/notifier.ts` → `@capacitor/local-notifications`
   - iOS 앱은 백그라운드에서 코드를 계속 실행할 수 없으므로, 권장 시작일·예약일 알림을 **미리 예약(schedule)** 해두는 방식으로 바꾼다.
     데이터가 바뀔 때마다 기존 예약을 지우고 다시 예약.
   - iOS는 대기 중인 로컬 알림이 **최대 64개**까지라서, 가까운 일정부터 예약한다.
3. **저장소** `src/storage/repository.ts` → `@capacitor/preferences` (WKWebView의 localStorage는 iOS가 정리할 수 있음)
4. **파일** `src/platform/files.ts` → `@capacitor/filesystem` + `@capacitor/share` (백업·.ics를 공유 시트로 내보내기)
5. 데이터 이전: PC 앱 설정 → 백업 파일 저장 → iOS 앱에서 불러오기
6. 기기 설치: 무료 Apple ID로는 본인 아이폰에 설치 시 7일마다 재설치 필요. 계속 쓰거나 TestFlight/App Store 배포하려면 Apple Developer Program 가입 필요.

화면은 이미 iPhone 대응(좁은 화면에서 하단 탭, 바텀 시트 모달, `viewport-fit=cover` + safe-area 여백)이 되어 있습니다.

> 권장 간격은 일반적인 참고값입니다. 시술은 담당 의사, 미용은 담당 디자이너의 안내를 따르세요.
