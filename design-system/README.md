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

## 2. 신규 프로젝트 적용 — 서브모듈 표준 절차

> 배달 = git 서브모듈. **npm 패키지 배포는 검증하지 않았다.**

```sh
# 앱 루트에서 — 서브모듈을 프로젝트 안에 둔다
git init                                        # 이미 저장소면 생략
git submodule add https://github.com/unflac/Forma.git vendor/Forma
```

- **`vendor/Forma` 안에서 `npm install` 금지** — 컴포넌트의 `react`·`@radix-ui/*`·
  `sonner`·`lucide-react`·`clsx`·`tailwind-merge`·`class-variance-authority` 해석이
  앱 `node_modules`로 상승한다. 의존성 버전 = Forma 루트 `package.json`
- **Tailwind**: `tailwindcss`와 `@tailwindcss/vite`는 **4.1 이상**
  (`@source not` 지원 범위). `vite.config`에 `tailwindcss()`, `@` 별칭을
  vite와 tsconfig 양쪽에 설정
- **앱 `src/index.css` 전체**(import·`@source` 경로는 CSS 파일 기준):

```css
@import "tailwindcss";
@import "../vendor/Forma/design-system/scrollbar.css";
@import "../vendor/Forma/design-system/tokens.css";

/* 컴포넌트가 vendor 서브모듈에 있으면 클래스 스캔을 직접 켠다 */
@source "../vendor/Forma/design-system/components/**/*.tsx";
/* 샘플 앱·문서의 우발적 클래스 유입 차단 */
@source not "../vendor/Forma/src/**";
@source not "../vendor/Forma/**/*.md";
@source not "../vendor/Forma/scripts/**";
@source not "../scripts/**"; /* 선택 — 검증 스크립트(프로브 등)가 있을 때만 */
```

- `@source not`은 샘플 앱·문서·스크립트 전용 클래스를 스캔에서 빼는다.
  프로젝트 루트 안 서브모듈은 자동 스캔이 덮지만, `@source` 줄은 DS 폴더가
  루트 밖으로 움직일 때를 대비해 명시적으로 유지한다
- **리익스포트 슬롯** — 경로 슬롯만 프로젝트 로컬:

```ts
/* src/lib/utils.ts */
export { cn } from "../../vendor/Forma/design-system/components/lib/utils"

/* src/components/ui/button.tsx */
export { Button, buttonVariants } from "../../../vendor/Forma/design-system/components/ui/button"
```

- **테마**: 앱 소유 `src/theme.tsx`, 계약 `{ mode, setMode, theme, osTheme }`,
  `@` 별칭 목표 위치(컴포넌트가 `@/theme`를 임포트). `vendor/Forma/src/theme.tsx`를
  앱의 `src/theme.tsx`로 복사하고 저장 키 `forma-theme-mode`를 앱 고유 이름으로 바꾼다.
  부수 동작은 앱별(§3), 위치가 다르면 브리지 파일
- **폰트·언어**: `@fontsource-variable/inter` + `pretendard` dynamic subset
  (DESIGN.md §4) + 문서 `lang` 속성 — 라틴/한글 타이포 규칙이 `lang`로 전환된다

```tsx
/* src/main.tsx */
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource-variable/inter"
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css"
import "./index.css"
import { App } from "./App"
import { ThemeProvider } from "./theme"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
```

- **토스트**: 쓰려면 앱(`ThemeProvider` 안, 예: 루트)에 `Toaster`를 한 번 렌더링한다 —
  렌더링해야 토스트가 보인다
- **`paths` 고정 + `resolve.dedupe`**: DS를 가져오는 쪽 폴더에 **자체 `node_modules`가
  있을 때만**(형제/부모 앱, §1) 추가. 프로젝트 루트 안 서브모듈은 불필요
- **셸 플래그**: 윈도우가 안 굴러하는 고정 셸이면 `<html data-sb-shell-fixed>`
- **복제·재현**: `git clone` → `git submodule update --init` → `npm install` → `npm run build`
- **업데이트 절차**:

```sh
cd vendor/Forma
git fetch origin
git checkout <커밋>   # 서브모듈 커밋 올리기 — detached HEAD가 정상(앱 커밋이 gitlink로 기록)
cd ../..
# Forma 루트 package.json의 의존성 변경을 확인해 앱 package.json에 반영
# — 서브모듈 커밋만 올리면 새 의존성이 빠진다
npm install
npm run build                            # + 화면 확인(테마 쌍·컴포넌트)
git add vendor/Forma package.json package-lock.json
git commit                               # 앱 커밋이 서브모듈 gitlink를 기록
```

- **신규 앱 화면 확인**: `npm run preview` 후 브라우저에서 — 테마 토글·저장 복원,
  컴포넌트 렌더링, 폰트, 토큰 색, 스크롤바. §4의 스크립트들은 공통 변경 검증용이고,
  신규 앱은 이 최소 절차로 충분하다

- **예외는 앱 소유 파일에**: 저장 키·i18n·토스트 상주 시간·`@source` 범위·
  콘솔 CSS(§3) — `vendor` 안을 고치지 않는다

### 골격 — §2가 지정하지 않은 파일

`forma-starter`(서브모듈 절차 검증 앱)에서 검증한 코드.

```ini
# .gitignore
node_modules
dist
verify
```

`package.json`의 `scripts` 조각 — 의존성 버전은 Forma 루트 `package.json` 기준:

```json
"scripts": {
  "dev": "vite",
  "build": "tsc --noEmit && vite build",
  "preview": "vite preview"
}
```

`index.html` — `lang`이 라틴/한글 타이포 규칙의 전환점(DESIGN.md §1·§5):

```html
<!doctype html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>…</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

```ts
/* vite.config.ts */
import { fileURLToPath, URL } from "node:url"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
})
```

```json
/* tsconfig.json — @ 별칭의 tsconfig 쪽 (컴파일러 옵션은 Vite React 기본형) */
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"]
}
```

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