# Forma Design System — 공통 시스템

> 세 앱(Forma · MVLD · BasaltDesk)이 **한 곳**에서 가져다 쓰는 디자인 시스템.
> 기준 원본은 Forma, 규칙 문서(`DESIGN.md`)는 Forma 루트, 구현은 이 폴더.
> 새 프로젝트도 여기만 물리면 같은 시스템이 켜진다.

## 0. 무엇이 들어 있나

| 파일 | 책임 | 사용처 |
|---|---|---|
| `tokens.css` | 색·반경·폰트 토큰(`@theme inline`) · 라이트/다크 변수 · `.light-scope` · 역할 스케일(`u-*`) · 한글 보정 · 커서 규칙 · 모션(`u-fade-in` 등) · `prefers-reduced-motion` | 세 앱의 전역 CSS가 `@import` |
| `scrollbar.css` | 스크롤바 규격 단일 파일 — 토큰 계약(`--sb-*`) · 셸 플래그(`data-sb-shell-fixed`) · FF 게이트 | 세 앱의 전역 CSS가 `@import` |
| `components/lib/utils.ts` | `cn`(clsx + tailwind-merge) | 컴포넌트 · 앱의 `lib/utils` |
| `components/ui/*.tsx` | 버튼·입력·셀렉트·드롭다운·탭·세그먼트·스위치·배지·카드·테이블·다이얼로그·툴팁·토스트·라벨·구분선 | 앱의 `components/ui/*`가 리익스포트 |

`components/ui/*`는 **상대경로만** 쓴다: `cn`은 `../lib/utils`, 테마는 `@/theme`
(프로바이더 계약 `{ mode, setMode, theme, osTheme }` — 앱이 소유).
그래서 별명·설치 위치와 무관하게 세 컨텍스트에서 그대로 컴파일된다.

## 1. 연결 방식 (현행 3개 앱)

```css
/* 앱 전역 CSS — tailwind 뒤, 프로젝트 소유 것만 남긴다 */
@import "tailwindcss";
@import "<ds>/scrollbar.css";
@import "<ds>/tokens.css";

/* 컴포넌트가 형제/부모 폴더에 있으면 클래스 스캔을 직접 켠다 */
@source "<ds>/components/**/*.tsx";
```

```ts
/* 앱의 컴포넌트 슬롯 = 리익스포트 (경로만 프로젝트 로컬) */
export * from "<ds>/components/ui/button"

/* 앱의 cn 슬롯 = 리익스포트 */
export { cn } from "<ds>/components/lib/utils"
```

- Forma: `src/index.css` → `../design-system/*` · `src/components/ui/*` 리익스포트
- MVLD: `src/ui/index.css` → `../../../Forma/design-system/*` + `@source` 1줄 추가 ·
  `src/ui/components/ui/*` 리익스포트 · 토스트만 `duration={1000}` 래퍼(`components/ui/sonner.tsx`)
- BasaltDesk: `web/src/index.css` → `../../../../Forma/design-system/*` + `@source` 1줄 ·
  `web/src/components/ui/*` 리익스포트

### 형제 폴더를 물리는 앱의 부수 조건 (MVLD · BasaltDesk)

- **타입pin** `tsconfig.json` → `paths`에 `react`·`react/*`·`react-dom`·`@radix-ui/*`·
  `sonner`·`lucide-react`·`clsx`·`tailwind-merge`·`class-variance-authority`를
  **자사 `node_modules`**로 고정 — 컴포넌트가 옆 `Forma/node_modules`의 타입을 물리면
  `@types/react` 인스턴스 둘이 되어 `Ref` 대입 오류가 난다.
- **런타임 dedupe** `vite.config`(MVLD는 `wxt.config`) → `resolve.dedupe`에 같은 목록 —
  번들당 사본 1개, 리액트 인스턴스 1개(둘이면 컨텍스트가 쪼개진다).
- **테마 브리지**: 컴포넌트가 `@/theme`를 부른다. 앱의 프로바이더 위치가 다르면
  별명 대신 브리지 파일 한 장: MVLD `src/theme.tsx` → `export { ThemeProvider, useTheme } from "@/ui/theme"`.

## 2. 신규 프로젝트 적용

1. `index.css`에 위 `@import` 두 줄(순서: tailwind → scrollbar → tokens) + 필요하면 `@source`.
2. `components/ui/*` 슬롯을 리익스포트로 채운다( 쓰는 것만으로도 충분, 나머지는 추가).
3. `lib/utils.ts`를 `cn` 리익스포트로 교체.
4. 테마 프로바이더를 `{ mode, setMode, theme, osTheme }` 계약으로 둔다(`@/theme`).
   위치가 다르면 브리지 파일.
5. 폰트: `@fontsource-variable/inter` + `pretendard` dynamic subset(DESIGN.md §4).
6. 형제/부모 폴더에서 물리면 §1의 `paths` pin + `dedupe` 두 줄.
7. 셸 플래그: 윈도우가 안 굴러하는 고정 셸이면 `<html data-sb-shell-fixed>`.

## 3. 환경별 차이 (공통화하지 않는 것)

| 항목 | 사유 |
|---|---|
| `theme.tsx` 저장 키·부수 동작 | Forma `forma-theme-mode` · MVLD 동일 · BasaltDesk `basalt-theme-mode` + 네이티브 타이틀바 `POST /api/theme` |
| `i18n.tsx` 문구·프로바이더 | 앱 문구 소유(MVLD는 설정 스토어 연동) |
| `@source` 줄 | 스캔 범위 = 그 앱의 트리 |
| 토스트 상주 시간 | MVLD 팝업 = 1초(래퍼에서 주입), 나머지 = sonner 기본 |
| `.light-scope` | 토큰에 항상 정의 — 쓰는 앱만 그린다(테마 비교 페이지) |
| **BasaltDesk 콘솔** `serve/web/app.css` | **이식 대상 아님** — 자사 바스알트/엠버 팔레트·Geist 폰트·10px 스크롤바. 서버 렌더 페이지(순수 JS)라 토큰 계층도 별도 |
| MVLD 미사용 프리미티브 | `switch`·`tabs`·`table`·`separator`는 컴포넌트 사본에 없음 — 스캔만 공유하고 유틸리티는 필요할 때 생성 |

## 4. 검증

- CSS 동일성: 변경 전 `dist` 자산과 변경 후 `dist` 자산을 바이트 비교(파일명 해시가 곧 내용 해시).
- 시각: `Forma/scripts/shot.mjs`(테마 쌍 스크린샷) · MVLD `verify/probe-scrollbar.mjs` + `verify/shots` ·
  BasaltDesk `scripts/cap.mjs`(실행 중인 데스) 또는 정적 서빙 + `shot.mjs`.
- 규칙 전체: Forma `DESIGN.md`(§16 구현 지도 = 이 폴더의 책임표).