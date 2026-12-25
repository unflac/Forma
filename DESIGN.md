# DESIGN.md — Forma Design System

> 여러 앱(웹앱·데스크톱·대시보드·설정)에서 공통으로 쓰는 독립 디자인 시스템.
> 출발점은 설치된 스킬 `desktop-ui-design`의 OpenAI 마케팅 사이트 분석이나, **마케팅 복제가 아니라 앱 서피스로 확장한 체계**다.
> 마지막 정합화: 2026-12-25 · 기준 소스: `design-system/` + `src/` 실제 구현

## 0. 읽는 법 — 상태 범례

| 표지 | 뜻 |
|---|---|
| `[확정]` | 코드에 구현되고 검증된 규칙. 새 앱이 그대로 따라 한다 |
| `[검토]` | 후보·미검증·미배선. 승인 전까진 기본값으로 보지 않는다 |
| `[예약]` | 토큰·프리미티브는 존재하나 현재 사용처 없음 |

문서 전체가 샘플 페이지에 종속되지 않는다. 페이지는 **예시**로만 인용하고, 규칙은 컴포넌트·토큰 단위 기술한다.

---

## 1. 디자인 철학과 방향

- **에디토리얼 모노크롬 앱 시스템**: 셸은 조용하고 콘텐츠가 말한다. 셸 색 = 잉크·종이·유틸리티 그레이 세 자리, 색채는 시맨틱 틴트·차트·이미지에서만 `[확정]`
- **단일 스택, 스크립트별 2 패밀리, 역할은 크기로**: 라틴 = Inter, 한글 = Pretendard(글리프 폴백), 역할은 크기·웨이트·트래킹으로 구분하고 서클 패밀리를 늘리지 않는다 `[확정]`
- **형태의 문법**: 외곽 반경 한 가족(`rounded-lg`) + 내부 인디케이터(`rounded-md`) + 원형 예외(`rounded-full`) `[확정]`
- **토큰 단일 출처**: 색·반경·폰트·모션은 `design-system/tokens.css` 한 곳에서 파생(스크롤바 규격 = `design-system/scrollbar.css`) `[확정]`
- **제어기는 공통, 콘텐츠는 화면이 소유**: 컴포넌트는 형태·동작·상태만 관리하고 내용과 상태는 페이지가 가진다 `[확정]`
- **한글 네이티브**: `lang` 속성으로 라틴/한글 타이포 규칙을 전환하고, 폰트는 유니코드 청크로 로드 `[확정]`
- **테마는 토큰 반전**: 다크 = 같은 구조에서 변수만 뒤집음 `[확정]`
- 방향 요약: 고요한 셸 / 콘텐츠 우선 / 반경 한 가족 / 공통 우선 / 한글·영어 동등

---

## 2. 디자인 토큰과 색상 체계

### 2.1 색 (라이트 / 다크) `[확정]`

| 토큰 | Light | Dark | 역할 |
|---|---|---|---|
| `background` | `#ffffff` | `#0a0a0a` | 페이지 캔버스(오프블랙) |
| `foreground` | `#000000` | `#fafafa` | 기본 텍스트 |
| `card` / `card-foreground` | `#ffffff` / `#000` | `#121212` / `#fafafa` | 콘텐츠 서피스 |
| `popover` / `popover-foreground` | `#ffffff` / `#000` | `#161616` / `#fafafa` | 플로팅 서피스 |
| `primary` / `primary-foreground` | `#000000` / `#fff` | `#fafafa` / `#0a0a0a` | 주요 액션·잉크 |
| `secondary` / `secondary-foreground` | `#f1f1f1` / `#000` | `#1a1a1a` / `#fafafa` | 유틸리티 서피스·비활성 트랙 |
| `muted` / `muted-foreground` | `#f1f1f1` / `#767881` | `#1a1a1a` / `#8a8a8a` | 스위치 트랙 / 캡션·메타 |
| `accent` / `accent-foreground` | `#e9e9e9` / `#000` | `#242424` / `#fafafa` | 호버 스텝 |
| `destructive`(+`-foreground`) | `#b04a30` / `#fff` | `#d98a70` / `#0a0a0a` | 오류·위험 |
| `success`(+`-fg`) | `#4c8066` / `#fff` | `#8fbf9f` / `#0a0a0a` | 성공 |
| `warning`(+`-fg`) | `#b07f2e` / `#fff` | `#d9a94f` / `#0a0a0a` | 경고 |
| `info`(+`-fg`) | `#3b82f6` / `#fff` | `#7aa5e8` / `#0a0a0a` | 정보 |
| `border` / `input` | `#e5e7eb` | `#262626` | 헤어라인·입력 테두리 |
| `ring` | `#3b82f6` | `#60a5fa` | 포커스 링 전용 |

- 시맨틱 배경은 틴트 `/12`(12%)로만 깔고 글자는 원색(`bg-success/12 text-success`) `[확정]`
- 이미지 액센트 팔레트(마누래드 등)는 **이관하지 않음** — 색채는 시맨틱·차트·이미지 `[확정]`
- 포커스 링은 키보드 시그널 전용. 강조·아이콘 색으로 재사용 금지 `[확정]`

### 2.2 반경 토큰 `[확정]`

| 토큰 | 값 | 상태 |
|---|---|---|
| `--radius` | `0.5rem` | 기준 |
| `--radius-md` | `6px` | 내부 인디케이터 |
| `--radius-lg` | `8px` | 기본(외곽) |
| `--radius-sm` | `4px` | `[예약]` |
| `--radius-xl` | `12px` | `[예약]` — 오버레이 12 체계는 폐기됨 |

### 2.3 폰트 토큰 `[확정]`

```
--font-sans: "Inter Variable", "Pretendard Variable", Pretendard,
             system-ui, -apple-system, "Segoe UI", sans-serif
```

---

## 3. Light / Dark 테마

- **선택 모드**: `System`(OS 추종) / `Opposite`(OS 반전) — 해석·감지·저장은 `theme.tsx`가 소유 `[확정]`
- **UI = 아이콘 버튼 하나**: Light 적용 중 Sun / Dark 적용 중 Moon — 아이콘은 항상 실제 적용 테마 `[확정]`
- **클릭 동작**: 모드 토글(System↔Opposite) → 적용 테마가 매 클릭 반전. 텍스트·배지·세그먼트 미표시, 툴팁은 **적용 테마만** 표시 `[확정]`
- **스크린리더 라벨**: 방향 = 적용 테마 + 모드 병기(`테마: 라이트 · 모드 시스템`) — 현행 코드는 모드만, 확장은 `[검토]`
- 해석: OS 감지 실패 시 System = Light, Opposite = Dark · OS 변경 리스너가 두 모드를 함께 갱신 `[확정]`
- 메커니즘: `html`에 `.dark` 클래스 토글 + `color-scheme` 동기화 + `localStorage`(`forma-theme-mode`) `[확정]`
- 기본값: System `[확정]`
- **반전 스코프**: `.light-scope`는 `:root`와 동일 변수를 재선언해 다크 앱 안에서 라이트 블록을 그린다(테마 비교·임베드용) `[확정]`
- 컴포넌트는 변수만 참조하므로 반전 시 자동 추종: 차트(`fill-foreground`), 시맨틱 틴트, 포커스 링, 토스트(`theme` 프롭) `[확정]`
- `[검토]` 색상 쌍의 대비비(WCAG) 검증 — 틴트 위 시맨틱 글자, 다크 `muted-foreground` 포함

---

## 4. 폰트 구성과 Dynamic Subset 전략

### 4.1 스택과 로드 `[확정]`

| 폰트 | 로드 | 페이로드 |
|---|---|---|
| Inter Variable | `@fontsource-variable/inter`, 서브셋 7개(unicode-range) | 첫 페치 = 필요 청크만(latin 48.37 kB = 47.2 KiB) |
| Pretendard Variable(45–920) | `pretendard/.../pretendardvariable-dynamic-subset.css` — 92 청크 | 앱 글리프가 건드리는 청크만: 실측 14개 = **352.6 KiB (361.1 kB)** |

- 폴백 순서: 라틴 = Inter → 한글 = Pretendard → system-ui `[확정]`
- 전부 `font-display: swap` `[확정]`
- **감량 실측**: 전체 VF 단일 파일 2,009.5 KiB → 청크 14개 = 352.6 KiB. 초기 폰트 합계(Inter latin 47.2 KiB 포함) 2,056.7 KiB → 399.8 KiB = **−80.6%** `[확정]`
- 트레이드오프: `@font-face` 92블록으로 CSS가 93.90 kB(gzip 23.06 kB) `[확정]`
- 나머지 78 청크는 요청 0건 — 브라우저가 유니코드 레인지로만 선택 `[확정]`
- 단위 관례: `kB` = 1,000바이트(빌드 출력), `KiB` = 1,024바이트(감지 스크립트) — 감량률 −80.6%는 양 단위 동일 `[확정]`

### 4.2 후보 `[검토]`

- Inter `ss01`(OpenAI Sans 대체 페이소스): `font-feature-settings: "ss01" 1` 한 줄
- 라틴 청크 `preload`
- 모노 페이스(코드·ID 표면): `ui-monospace` 스택 또는 Geist Mono
- 청크 추가 후에도 남는 swap 점프: 체감 확인 후 재논의

---

## 5. 타이포그래피와 한글 표시 규칙

### 5.1 역할 스케일 `[확정]`

| 클래스 | 크기/웨이트 | 행간 | 트래킹 | 용도 |
|---|---|---|---|---|
| `u-display` | 48 / 500 | 1.16 | −1.44 | 히어로·오프닝 |
| `u-h1` | 28 / 600 | 1.21 | +0.3 | 페이지 타이틀 |
| `u-h2` | 22 / 500 | 1.26 | −0.22 | `[예약]` 섹션 스케일 — 현행 카드 타이틀 = `u-h3` |
| `u-h3` | 18 / 500 | 1.32 | −0.18 | 인라인 헤딩 |
| `u-body-lg` | 17 / 400 | 1.65 | −0.17 | `[예약]` 리드·큰 본문 — 현행 본문 = `u-body` |
| `u-body` | 16 / 400 | 1.50 | −0.16 | 본문·테이블 셀 |
| `u-label` | 14 / 500 | 1.00 | 0 | 버튼·칩·내비·라벨 |
| `u-caption` | 13 / 500 | 1.00 | 0 | 메타·캡션·각주 |
| `u-num` | — | — | — | `tabular-nums` (통계·테이블·시각) |

- `[예약]` `u-h2`·`u-body-lg` — 정의만 있고 현행 사용처 0, 첫 사용 때 용도 등재

### 5.2 한글 규칙 `[확정]`

- `html[lang="ko"]`에서 **트래킹 0** + 행간 보정: display 1.24 / h1 1.30 / h2 1.36 / h3 1.42 / body-lg 1.72 / body 1.60
- `lang` 속성은 로케일 토글이 전환(i18n 프로바이더) → 타이포 규칙이 문구와 함께 바뀐다
- 라틴 음수 트래킹은 유지, 한글에 적용 금지

### 5.3 숫자 `[확정]`

- 통계값·테이블 금액·시각·지표에 `u-num` — 정렬이 커서 밀리지 않게

---

## 6. 간격과 크기 체계

### 6.1 간격 `[확정]`

- 베이스 4px. 스텝: 4·8·12·16·20·24·32 + 하프 스텝 6·10·14(툴팁 간격 10/6, 버튼 패딩 14, 배지 10, 유저 행 10 등)
- 페이지 패딩 16(모바일) / 32(≥lg) · 카드 내부 24 · 카드 사이 16·24 · 블록 사이 24
- 그리터 16·20·24(페이지 그리드에 따라)

### 6.2 컨트롤 높이 `[확정]`

| 용도 | 높이 | 예 |
|---|---|---|
| 컴팩트(툴바·인라인) | 32 | 검색, 축약 입력, `icon-sm` |
| 내비 행 | 36 | 사이드바 아이템, 세그먼트 트랙 |
| 기본 | 40 | 버튼, 입력, 셀렉트 트리거 |
| 강조(주요 CTA) | 48 | 페이지 액션 `lg` |
| 아이콘 버튼 | 32 / 40 | `icon-sm` / `icon` |
| 탭·세그먼트 트리거 | 28(트랙 36 내부) | 활성 인디케이터 |

### 6.3 폭 `[확정]`

| 영역 | 폭 |
|---|---|
| 사이드바 펼침 / 레일 | 256 / 64 |
| 토퍼 높이 | 64 |
| 콘텐츠 컨테이너 | 1152(대시보드·갤러리·테마) / 896(설정) |
| 아이콘 칩·아바타 | 32 / 36 |

### 6.4 브레이크포인트 `[확정]`

| 이름 | 폭 | 변화 |
|---|---|---|
| sm | 640 | 통계 2열 |
| md | 768 | 폼 필드 2열 |
| lg | 1024 | 사이드바 정적 배치(드로어 해제), 토퍼 패딩 |
| xl | 1280 | 통계 4열, 본문 12열(차트 8 + 보조 4) |

---

## 7. Radius 3계층

### 7.1 규칙 `[확정]`

| 계층 | 값 | 적용 |
|---|---|---|
| **기본(외곽)** | `rounded-lg` 8 | 카드·컨테이너·라벨 버튼·입력·배지·세그먼트/탭/스위치 트랙·셀렉트 창·다이얼로그·드롭다운·툴팁·토스트·pane·차트 막대(rx 8) |
| **내부 인디케이터** | `rounded-md` 6 | 세그먼트 슬라이드 인디케이터·탭 활성 트리거·스위치 thumb·셀렉트/드롭다운 항목·테이블 행·활동 행 |
| **원형 예외** | `rounded-full` | 아이콘 버튼·아바타·아이콘 칩·알림 도트·축소 사이드바 내비 배경 |

### 7.2 구분선

- **라벨 버튼**(`sm/default/lg`) = 외곽 `lg` / **원형 아이콘 버튼**(`icon/icon-sm`) = `full` — 버튼 컴포넌트에서 size로 갈림
- **컨테이너 안 활성 영역** = `md` (외곽 대비 2계단, 동심 계층)
- 테이블 행 반경은 `border-separate`여야 렌더됨(현행 구조)
- 원형이 목적 예외: 도트·칩·아바타·레일 내비 배경
- `[예약]` `sm`(4)·`xl`(12) — 사용처 생기면 이 표에 등재

---

## 8. 공통 컴포넌트 규칙

모두 `design-system/components/ui/`에 있고(앱 `src/components/ui/*` = 리익스포트) 형태·상태·동작만 소유한다. 내용·상태는 페이지가 주입.

### Button `[확정]`
- 베리언트: `default`(primary) · `secondary` · `outline` · `ghost` · `destructive`
- 사이즈: `sm` 32 · `default` 40 · `lg` 48 · `icon` 40 · `icon-sm` 32(원형)
- 상태: 호버 `primary/90`·`accent`, 액티브 `/80`·`accent/70`(다크는 밝기 리프트), 포커스 링, 비활성 `opacity-45`(다크 35) + `pointer-events-none`
- 아이콘은 `text-current`로 텍스트 색 추종

### Input `[확정]`
- 높이 40(축약은 `h-8` 클래스), 라운드 `lg`, 플레이스홀더 `muted-foreground`
- 포커스 링 / 비활성 / 오류: `aria-invalid`로 테두리 `destructive` + 링 `/30` + 헬퍼 문구

### Select `[확정]`
- **연결형 단일 창**: 루트 = 테두리 `lg` 창. 트리거 행 + `border-t` 구분선 + 목록이 한 표면 · 클립 = `overflow-clip` + `min-h-0`(스크롤 컨테이너 아님 — 항목 `scrollIntoView`가 시트를 미리 굴리지 않고, `min-h-0`이 그리드 항목 최소높이 0으로 `0fr` 수축 유지)
- 펼침: `grid-rows 0fr→1fr` 200ms로 아래로 밀어냄(레이아웃 push) + 섀도 페이드 인 + 행 페이드인(`0.18s ease-out` · 딜레이 60 — 푸시가 선두, 구분선·행 동시 등장)
- 닫기: 행 페이드아웃(`0.16s ease-in` · 3px 하강)과 창 수축(200ms) 동시 진행 — `visibility` 200ms 전환으로 수축 완료까지 행 유지 · 외부 클릭 · ESC · 항목 선택 · Tab — 포커스는 트리거 복귀
- 키보드: 트리거 ArrowUp/Down으로 열기, 방향·Home/End 이동, 트리거 Enter/Space 선택
- 항목 행 32 · **정폭 내부 하이라이트**(h-7 · 라운드 `md` · `flex-1`): 텍스트+체크 슬롯을 하이라이트 내부에 감쌈 — 텍스트 길이·선택 여부와 무관한 일관 폭 · 선택 = `secondary`, 호버·활성 = `accent` · 행 간격 4(행 32 − 내부 28 · 상하 각 2) · 행 좌우 여백 4 · 텍스트 좌측/체크 우측 12, 텍스트–체크 간격 8, 하이라이트 우측 여백 8 · 행·창 크기 불변
- 텍스트 정렬: 내부 `span`·라벨 `span`에 `text-left` 명시 — `<button>` UA의 `text-align: center` 상속 차단(행 `items-center`는 세로축, 가로축은 `text-align`이므로 분리 처리) · 시작 위치 12 유지
- 목록 `max-h-64` 스크롤, `role=listbox/option`

| 규격 | 값 |
|---|---:|
| 행 높이 | 32 |
| 하이라이트 높이 | 28 |
| 상하 여백 | 2(행 간격 총 4) |
| 행 좌우 여백 | 4 |
| 텍스트 왼쪽 | 8(행 기준 총 12) |
| 텍스트–체크 간격 | 8 |
| 체크 오른쪽 | 8 |
| 반경 | `md` |

### Dropdown Menu `[확정]`
- 콘텐츠 `rounded-lg` `popover` · 구분선 · `destructive` 베리언트
- 항목 = SelectItem 동일 기하: 행 32(`px-1`) · 내부 하이라이트 28(`md`·`flex-1`·`px-2`) · 포커스/호버 = `accent` · `destructive` 포커스 = `destructive/10` · 행 좌우 여백 4
- 체크 항목: 텍스트 + 우측 체크 슬롯(상시 예약) — SelectItem 체크 슬롯 미러
- 커서: 베이스 레이어(`menuitem`/`menuitemcheckbox` = pointer, `aria-disabled` = default) — 컴포넌트 클래스 없음
- 외부 클릭·ESC 기본 닫기

### Tabs `[확정·프리미티브]`
- 리스트 36 `lg` `secondary` / 트리거 28 `md` / 활성 = `background` 필
- 현재 샘플 사용처 0 — 일반 탭(언더라인·비균등)이 필요할 때 쓰는 `[예약]` 상태의 프리미티브

### Switch `[확정]`
- 트랙 20×36 `lg`, thumb 16 `md`
- 체크 = `primary` 트랙 + thumb 이동 + 테두리 투명 / 언체크 = `muted` 트랙
- 포커스 링, 비활성 `not-allowed`(상태 큐)

### Badge `[확정]`
- 라운드 `lg`, 캡션, 틴트 베리언트: `default·secondary·outline·success·warning·destructive·info`

### Card `[확정]`
- 라운드 `lg` · 테두리만(무그림자) · 헤더 24 · 타이틀 `u-h3` · 설명 `u-body muted` · 콘텐츠 24

### Table `[확정]`
- `border-separate` · 행 `border-b` + 호버 `accent/50` + 라운드 `md` · 마지막 행 구분선 제거
- 헤더 캡션 `muted` · 셀 `u-body`

### Dialog `[확정]`
- 오버레이 `black/45`(다크 `/65`) · 콘텐츠 `lg` `popover` · 제목 `u-h3` · 설명 `u-body muted` · 푸터 우측 정렬

### Tooltip / Toaster `[확정]`
- 툴팁: primary 서피스(테마 반전) — 라이트 = 잉크면, 다크 = 종이면(`bg-primary`/`text-primary-foreground`) · 반경 `lg` · 테두리 `border` · 서브틀 섀도 · 간격 10/6 · in `0.16s` out `0.12s` 페이드 · 프로바이더 딜레이 200ms · 호버+포커스 오픈 · 네이티브 `title` 금지(단일 체계) · 사용처: 테마 버튼, 언어 버튼, 레일 내비, 차트 막대
- 토스트: 우측 하단, 테마 추종, 라운드 `lg`, 제목 `u-label` 설명 `u-caption`, 클릭 폐기(커서 pointer)

### Label / Separator `[확정]`
- 라벨 `u-label` · 구분선 `border` 1px

---

## 9. Segmented Control (공통 선택 컨트롤)

### 9.1 소유하는 것 `[확정]`
- **디자인**: `secondary` 트랙 36 · `p-1` · 균등 세그먼트(`grid repeat(n)`) · 활성 인디케이터 = `background` 필
- **애니메이션**: 인디케이터 `translateX` 슬라이드 200ms ease-out(감속 시 정지)
- **활성 표시**: 인디케이터 위치 + `aria-checked` + 전경색 텍스트
- **선택 동작**: `onValueChange` 콜백 · radiogroup 시맨틱 · 로빙 포커스(`tabIndex`) · 방향키·Home/End
- **경계**: 콘텐츠와 상태는 화면이 소유. 콘텐츠 전환 페이드(`u-fade-in`, `key`)는 화면 책임

### 9.2 사용 규칙 `[확정]`
- 균등 무게의 선택지(구간 전환, 보기 전환, 로케일 등)는 **무조건 이 컴포넌트**
- 개별 구현·중복 인디케이터 금지 — 디자인·모션 변경은 컴포넌트 한 파일이 전 화면에 반영
- 외곽 `lg` / 내부 인디케이터·트리거 `md` (7장 계층)
- 다른 역할(일반 탭, 셀렉트, 드롭다운, 스위치)은 합치지 않는다

### 9.3 API `[확정]`

```tsx
<SegmentedControl
  ariaLabel={…}
  items={[{ value, label }, …]}
  value={…}
  onValueChange={…}
  className={…}   // 폭: 기본 w-fit, 전체 폭은 w-full
/>
```

---

## 10. 마우스 커서 규칙

베이스 레이어 전역 규칙 — 컴포넌트별 cursor 클래스 없음 `[확정]`

| 대상 | 커서 |
|---|---|
| 링크·활성 버튼·`role=button/tab/option/menuitem/menuitemcheckbox/menuitemradio/switch`·`label[for]`·체크/라디오·`.u-backdrop`·`.u-toast` | pointer |
| 비활성 버튼·`aria-disabled` | default |
| 입력·textarea·contenteditable | text |
| 독서 텍스트(`u-display`~`u-caption`, `u-num` · `:not([role])` 제외) | default 화살표 |
| 선택 가능 본문(`u-body*`) | I-beam — UA 기본(미지정, 규칙 아님) |
| 어포던스 내부 텍스트 | pointer 승계(`:where(컨테이너) :is(역할)`) |

- 비활성 스위치·입력의 `not-allowed`는 상태 큐 — pointer가 아니라 허용됨
- 어포던스 역할인 요소는 타입 클래스(`u-label` 등)를 입어도 역할 커서 유지 — 독서 텍스트 규칙의 `:not([role])` 제외(예: 드롭다운 항목 `u-label`+`menuitem` = pointer)

---

## 11. 상태 매트릭스

| 컴포넌트 | Default | Hover | Active | Focus | Disabled | Error/기타 |
|---|---|---|---|---|---|---|
| Button primary | `primary`/fg | `/90`(다크 리프트) | `/80` | 링 `ring`+오프셋 | `opacity-45/35` + none | = `destructive` |
| Button secondary/outline/ghost | 서피스/전경 | `accent`+fg | `accent/70` | 링 | 동일 | — |
| Input | `border-input` | — | — | 링 | `opacity`+not-allowed | 테두리 `destructive`+링 `/30`+헬퍼 |
| Select 트리거 | 라운드 `lg` | — | — | 링 | — | 열림 = 섀도 + 펼침 |
| Select 항목 | 전경 | 내부 영역 `accent` | — | — | — | 선택 = 내부 영역 `secondary`+체크 |
| Segmented | `muted` 텍스트 | `foreground` | 인디케이터 이동 | 링(오프셋 `secondary`) | — | `aria-checked` |
| Tabs 활성 | `background` 필 | 텍스트 | — | 링 | — | — |
| Switch | 트랙 `muted`/`primary` | — | thumb 이동 | 링 | `not-allowed` | — |
| Table 행 | — | `accent/50` | — | — | — | 라운드 `md` |
| Dialog | — | — | — | 트랩+링 | — | 오버레이 `/45` |
| Toaster | — | — | — | — | — | 클릭 폐기 |

- 포커스 링은 전 컨트롤 `ring-2 ring ring-offset-2` — 키보드 시그널 전용
- 다크 보간: 잉크 서피스는 밝기 리프트(`brightness-110/95`), 스페이스는 화이트 스텝(`accent`)

---

## 12. 아이콘·테이블·카드·레이아웃

### 12.1 아이콘 `[확정]`
- 라이브러리: Lucide React 단일(혼용 금지)
- 크기: 버튼·내비·칩 안 16(`size-4`) · 배지 증감 12(`size-3`)
- 스트로크: 기본(2) 커스터마이징 없음
- 아이콘 칩(32/36 원형) 위에 16

### 12.2 차트 `[확정]`
- 모노크롬 램프: 막대 `foreground/15`, 강조 막대(최신) `foreground`, 라벨 캡션 전경색
- 그리드: 헤어라인 점선(`2 4`) + 기준선
- 막대 반경 rx 8(너비 절반 클램프) — 7장 계층
- 단위는 툴팁·`aria-label`(가시 캡션 없음), 요약 = 마지막 막대 라벨(`u-caption`), 숫자 `u-num`은 통계·테이블
- 호버·포커스: 막대별 툴팁 — 공통 체계(§8) `[확정]`
- `[검토]` 범주형 팔레트(다중 시리즈) — 현재 램프만 확정

### 12.3 테이블 `[확정]`
- 12.3 규칙은 8장 Table 참조 · 숫자/시각 우측 정렬 + `u-num`(페이지 책임)
- 행 호버 밴드 = 라운드 `md`

### 12.4 카드 `[확정]`
- 테두리만(무그림자) · 위계는 서피스 전환·헤어라인으로
- 패딩·구조는 §8 Card 참조(헤더·콘텐츠 24) · 블록 사이 16·24

### 12.5 셸 레이아웃 `[확정]`
- 사이드바: 펼침 256 / 레일 64 / `<lg` 드로어 + 배경 클릭 닫기
- 헤더 타이틀: 절대 주차(좌측 14·수직 중앙) + **불투도 전용 리빌**(200ms) — 너비 전환과 독립, 헤더 `overflow-hidden`으로 레일에서 클리핑(수직 이동 없음)
- 클릭 영역: 타이틀 `pointer-events-none` + 토글 `relative` 스택 — 포지셔닝 타이틀이 토글 히트 영역을 침범하지 않음(양쪽 상태 토글 작동)
- 세로 구분선: 사이드바 높이 전체(`after` 의사요소) — 자식 가로선과 무관하게 연속
- 토퍼 64: 검색(축약 32) · 아이콘 버튼 · 테마 아이콘 버튼(적용 테마 표시) · 언어 글로브 드롭다운(English/한국어)
- 본체: 페이지 패딩 16/32 · 컨테이너 1152/896
- z-index: 배경 40 · 사이드바·다이얼로그·드롭다운·셀렉트·툴팁 50 `[확정]` (정식 스케일화 `[검토]`)

### 12.6 그리드 `[확정]`
- 통계: 1 / 2(sm) / 4(xl)
- 본문: 12열(xl) — 차트 8 + 보조 4
- 폼 필드: 1 / 2(md)

### 12.7 스크롤바 `[확정]`
- 구현: `design-system/scrollbar.css` 단일 파일 — 앱 `index.css`가 import(base 레이어) — 라이브러리 0, 네이티브 스크롤(휠·트랙패드·키보드·thumb 드래그·트랙 클릭) 그대로, 컴포넌트 중복 클래스 0
- 규격: 두께 6(세로·가로) · thumb 모서리 999 · track = 컨테이너 배경(투명 처리해 컨테이너 표면과 동일) · 코너 없음 — thumb만 표시
- 지터: `scrollbar-gutter: stable` 전역 + hidden/clip 클래스(`overflow-hidden`·`-clip` 변형) `auto` 리셋 — 스크롤 여부와 무관하게 트랙 영역 확보(표시/숨김에 따른 본문 가로 위치 변화 0), thumb은 오버플로 때만 표시. hidden/clip(헤더 클리핑·드롭다운 밴드·섹션)은 기존 기하 보존(지터 inside 0)
- 상·하단 캡: `::-webkit-scrollbar-button` 6px·투명 — thumb은 캡 제외 영역에서만 표시·이동, 캡은 track과 동일 배경(투명)·버튼/아이콘/테두리/장식 0. Chromium·WebKit 적용 / Firefox는 캡 속성 없음 → thumb 전체 트랙(스킵, 우회 구현 없음)
- 색(기존 토큰만): 기본 `border` → 호버 `muted-foreground` → 액티브·드래그 `foreground` — `.dark`·`.light-scope` 반전 스코프 자동 대응, 신규 토큰·HEX 0
- 브라우저: Chrome·Edge·Safari = `::-webkit-scrollbar`(6px·반경 999·호버/액티브 의사요소) / Firefox = `scrollbar-width: thin` + `scrollbar-color`(두께·모서리는 엔진 정의, 호버·액티브는 컨테이너 `:hover`·`:active` 근사) — 게이트 `@supports (-moz-appearance: button) and (not (-webkit-border-horizontal-spacing: 0))`(Gecko 전용 판별). 게이트 미사용 시 Chromium에서 표준 속성이 커스텀 트랙을 이겨 10px로 붕괴(실측)
- 레이아웃: 상태별 폭 불변(지터 0) · 오버플로 시 지터는 기존 네이티브와 동일 현상(두께만 감소) · `scrollIntoView`·셀렉트 펼침 애니메이션·사이드바 클리핑·고정 헤더 불변

---

## 13. 접근성과 모션

### 13.1 접근성 `[확정]`
- 포커스: 전 컨트롤 `focus-visible` 링(2px + 오프셋) — 라이트/다크 모두 `ring`
- 시맨틱: `radiogroup/radio` · `listbox/option` · `menuitem` · `aria-checked/selected/expanded/current`
- 로빙 포커스: 세그먼트 `tabIndex` · 셀렉트 트리거 포커스 복귀
- 라벨: 아이콘 버튼 `aria-label`, 스크린리더 텍스트(다이얼로그 닫기 등)
- 터깃: 버튼 32–48 · 내비 행 36 · 항목 32
- 비활성: `opacity` + `pointer-events-none`(또는 `not-allowed` 큐)
- 툴팁: 포커스에서도 오픈(키보드), ESC로 해제
- 테마 버튼: `aria-label` 방향 = 적용 테마 + 모드 병기(`테마: 라이트 · 모드 시스템`) — 현행 코드는 모드만, 확장 `[검토]`
- 언어 글로브: 툴팁 `언어` + `aria-label` = 언어 키 + 현재 언어 병기(`언어: English`) — 시각은 글로브 + 메뉴 체크
- 차트: `role=img` + 막대별 `aria-label` + 막대별 툴팁(호버·포커스) `[확정]`
- 언어: `html lang` 전환 → 한글 타이포·행간 자동
- `[검토]` 대비비 검증 · 드로어 포커스 트랩 · 로케일 세그먼트 `ariaLabel` 리터럴

### 13.2 모션 `[확정]`
| 동작 | 값 |
|---|---|
| 콘텐츠 페이드 | `0.18s ease-out`(`u-fade-in`, `key` 전환) · 셀렉트 행 in 딜레이 60ms · out `0.16s ease-in` |
| 세그먼트 슬라이드 · 체브론 회전 · 셀렉트 펼침 | `200ms ease-out` |
| 사이드바 폭·드로어 | `200ms` |
| 섀도 페이드(셀렉트 열림) | `200ms` |
| 툴팁 진입/이탈 | in `0.16s ease-out` · out `0.12s ease-in` · 딜레이 200ms |
| 감속 | `prefers-reduced-motion` 전역 정지 |
- 규칙: 상태 전환 = 200 이하, 진입 = 페이드. 바운스·스프링 없음
- `[검토]` 서피스별 모션 곡선 세분화

---

## 14. 공통 컴포넌트 재사용 원칙

1. **공통 우선**: 선택 UI는 `SegmentedControl`, 입력은 `Input/Select`, 트리거는 `Button`, 메시징은 `Toaster` — 신규 화면은 개별 구현 금지
2. **전파 보장**: 디자인·모션·상태는 컴포넌트 파일 한 곳 → 사용 전 화면 동시 반영. 화면 쪽에 인디케이터·트랙·링을 복제하지 않는다
3. **소유 구분**: 컴포넌트 = 형태·동작·상태 스타일 / 페이지 = 값·상태·내용·페이드 키
4. **토큰 출처**: 색·반경·폰트·모션·커서는 `design-system/tokens.css`, 스크롤바는 `design-system/scrollbar.css`(앱 `index.css` import) · 베이스 레이어. 화면에서 하드코딩 반경·색 금지
5. **역할 분리**: 세그먼트(균등 선택) ≠ 탭(일반) ≠ 셀렉트(연결 창) ≠ 드롭다운(메뉴) ≠ 스위치(이진) — 합치지 않는다
6. **문구**: `i18n` 키로 한·영 동시 제공, `lang` 전환이 타이포 규칙까지 이끈다 · 로케일 UI = 글로브 드롭다운(목록 English/한국어, 현재 항목 = 체크) · 초기 로케일 = 저장 우선 → 시스템 언어(`ko*`/`en*` 우선) → 기본 영어 `[확정]`
7. **커서·포커스**: 베이스 레이어 규칙이 자동 적용되므로 컴포넌트에 cursor/링 클래스를 또 붙이지 않는다
8. **신규 화면 체크리스트**: 컨테이너 폭·페이지 패딩 → 통계/본문 그리드 → 공통 컴포넌트 조합 → 토큰 참조 여부 → 커서·포커스 자동 적용 확인

---

## 15. 확정 vs 검토

### 15.1 확정(코드 실측) `[확정]`
색·반전 스코프 / 테마 모드 System·Opposite(해석·감지·저장, 토퍼 아이콘 버튼 UI) / 로케일 초기 감지(저장→시스템→English) + 글로브 드롭다운 / 반경 3계층 / 폰트 스택·청크 전략(−80.6%) / 역할 스케일·한글 보정 / 간격·높이·폭·브레이크포인트 / 버튼·입력·셀렉트(연결 창)·드롭다운·탭·스위치·배지·카드·테이블·다이얼로그·툴팁·토스트 / 세그먼트(슬라이드·로빙) / 커서 규칙 / 상태 매트릭스 / 포커스 링·시맨틱·로빙 / 차트 접근성(aria+툴팁) / 모션 값·감속 / 셸·그리드·z-index(사용분) / 스크롤바(전역 6px·thumb만·지터 stable·상·하단 캡 6px) / 재사용 원칙

### 15.2 검토(후보·미검증·미배선) `[검토]`
- Inter `ss01` · 라틴 청크 preload · 모노 페이스
- 범주형 차트 팔레트(다중 시리즈)
- 대비비(WCAG) 검증 · 드로어 포커스 트랩
- 테마 버튼 라벨 확장(적용 테마 병기)
- z-index 정식 스케일 · 서피스별 모션 곡선
- `--radius-sm`·`--radius-xl`·`u-h2`·`u-body-lg` 등재 여부
- 설정 화면 "컴팩트 모드" 스위치(현재 상태 미배선) · 토퍼 검색 동작(현재 데코)
- 내비 행 밀도(미구현, 문서 전용) · 셀렉트 타입헤드 · 스위치 사이즈 변형
- 탭 프리미티브의 첫 사용처

---

## 16. 구현 지도

| 파일 | 책임 |
|---|---|
| `design-system/tokens.css` | 색·반경·폰트 토큰(`@theme inline`), 역할 클래스, 한글 보정, 커서·모션 규칙, 페이드 키프레임 — **세 앱 공통 단일 사본** |
| `design-system/scrollbar.css` | 스크롤바 규격 단일 파일 — 토큰 계약(`--sb-*`)·셸 플래그(`data-sb-shell-fixed`)·FF 게이트 |
| `design-system/components/ui/*` | 버튼·입력·셀렉트·드롭다운·탭·세그먼트·스위치·배지·카드·테이블·다이얼로그·툴팁·토스트·라벨·구분선 — 형태·동작·상태의 단일 사본 |
| `design-system/components/lib/utils.ts` | `cn` 단일 사본 |
| `design-system/README.md` | 연결 방식(리익스포트·`@source`·`paths` pin·`dedupe`·테마 브리지) + 신규 프로젝트 적용 + 환경별 차이 |
| `src/index.css` | 샘플 앱 진입점 — `tailwindcss` + `design-system/{scrollbar,tokens}.css` import(프로젝트 소유 것만) |
| `src/components/ui/*` | 위 컴포넌트의 리익스포트(경로 슬롯만 프로젝트 로컬) |
| `src/lib/utils.ts` | `cn` 리익스포트 |
| `src/components/*` | 셸(사이드바·토퍼)·차트 |
| `src/pages/*` | 예시 화면(값·상태·내용 소유) |
| `src/i18n.tsx` | 한·영 문구 + `lang` 전환 |
| `src/theme.tsx` | 모드 해석(System/Opposite) · OS 감지·변경 · 저장 |
| `DESIGN.md` | 이 문서 — 새 앱의 기준 |
| `scripts/shot.mjs` | 테마 쌍 스크린샷(엣지 헤드리스 CDP) — 공통 시스템 시각 검증 |

> 새 앱: `vendor/Forma` 서브모듈을 두고 README §2 절차를 따라 한다 — `index.css`에
> `design-system/{scrollbar,tokens}.css` import와 `@source`, `components/ui/*`·`lib/utils.ts`
> 리익스포트, 테마 프로바이더 계약(`@/theme`), 폰트와 `lang` 속성까지 마친 뒤 위 원칙대로 조합한다.
> 형제/부모 폴더처럼 자체 `node_modules`를 물리는 앱이면 `paths` pin과 `resolve.dedupe`를 더한다(README §1).
> 사본은 만들지 않는다.