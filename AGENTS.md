<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# 연차 관리 시스템 — 프로젝트 노트

## 구조 (기능별 모듈)

```
lib/
  db.ts · cn.ts · form.ts · schema.ts · datetime.ts · balance.ts · revalidate.ts   (공유)
  auth/      jwt · session · password · dal · schema · actions
  leave/     types · calc(+test) · schema(+test) · request(DTO) · queries · actions
  approvals/ schema · queries(+ getPendingApprovalCount) · actions
  users/     schema · queries · actions
  dashboard/ queries        (메인 캘린더 · 잔여표)
  calendar/  grid(+test)
  status/    types · expand(+test) · csv(+test) · queries(getLeaveUsage)   (연차현황 + CSV)
  holidays/  kr(+test)   (대한민국 공휴일 정적 표 — 매년 갱신)
  theme/     season(+test)   (시즌 테마 판정 + <head> 인라인 스크립트)
components/
  ui/        디자인 시스템 (배럴 index.ts). 시맨틱 토큰은 globals.css @theme.
             pages/forms 는 raw slate/blue 대신 토큰(text-title/muted, border-line …) 사용.
  month-picker  메인 달력 연/월 드롭다운 (?y=&m= 이동)
```

- **`@/lib/leave`** = 클라이언트 공용 표면(types+calc)만 re-export. queries/actions/request 는 서버 전용 → 직접 import.

## 규칙

- **Prisma 7**: 드라이버 어댑터 필수. 클라이언트는 `lib/generated/prisma/` 에 TS로 생성됨(gitignore). 설정 파일은 `prisma7.config.ts`. 스키마 변경 후 `npm run db:migrate`.
- **인증**: 자체 구현. `proxy.ts`(Next 16 미들웨어, Node 런타임) = 낙관적 리다이렉트만. 실제 권한 검증은 각 page/action 에서 `lib/auth/dal.ts` 의 `requireUser` / `requireApprover` / `requireMaster` 로.
- **서버 액션**: 모든 mutation 은 `lib/<feature>/actions.ts` 의 `use server` 함수. 액션 내부에서 권한 재확인. `useActionState` + `FormState`(`lib/form.ts`). FormData 는 `readForm()`, Zod 에러는 `fieldErrors()`. 재검증은 `revalidateLeaveViews()` / `revalidateUserViews()`.
- **연차 계산**: `lib/leave/calc.ts` 순수 함수. 수정 시 `lib/leave/calc.test.ts` 갱신. 종류(`LeaveType`): `ANNUAL·HALF_AM·HALF_PM` = 차감, `SICK·PUBLIC`(병가·공가) = 미차감(`isExempt`) → `summarizeBalance` 의 `sickUsed`/`publicUsed` 에만 집계. 근무일 = 월~금 − 공휴일: `eachBusinessDay`/`computeLeaveDays`/`expandLeaveUsage` 에 `isHoliday?` 프레디킷을 넘겨 계산(호출부는 `lib/holidays/kr.ts` 의 `isKrHoliday`). `lib/holidays/kr.ts` 표는 음력·대체공휴일 때문에 매년 12월 갱신 + `HOLIDAY_YEARS.max` 상향.
- **날짜**: DB 는 `@db.Date`, 코드에서는 항상 UTC 자정 기준(`lib/datetime.ts`). 사용자의 "오늘"만 로컬(`todayIso`). 표시 형식은 `YYYY-MM-DD (요일)` (`ymdKo`).
- **역할**:
  - 마스터 = 본인 연차 미사용(캘린더·현황표·연차현황에서 제외). `/leave` 는 마스터일 때 **대리 등록 화면** — 대상자 선택(`?userId=`) 후 `createLeaveRequest` 가 `userId` 를 받아 그 사용자의 연차를 **즉시 APPROVED** 로 생성.
  - 팀장·마스터는 본인 신청도 직접 승인/반려/취소 가능 (`lib/approvals/actions.ts` 에 자가 승인 제한 없음).
  - 연차현황(`/status`)·승인(`/approvals`) = 승인자(팀장·마스터) 전용. 메인 하단 현황표는 일반 사용자에게 본인 행만 (`getYearOverview(year, onlyUserId)`), 달력은 전원 공개.
- **달력**(`components/calendar-month.tsx`): 주말·공휴일에는 연차 칩·목록을 표시하지 않는다(소진 안 되므로). 공휴일 날짜는 빨간색 + 명칭. `MonthPicker` 는 `/main` 전용.
- **연차현황**(`/status`): `getLeaveUsage({ year, fromMonth, toMonth, userId?, type? })` — 월 범위 + 이름 + 종류 조회, 기본값은 당월·전체. `StatusFilters` 가 `?y=&from=&to=&user=&type=` 로 이동. CSV 는 `/status/export` 가 같은 파라미터 사용.
- **시즌 테마**: 매년 12월(사용자 로컬 날짜) `<html data-theme="xmas">` → `globals.css` 의 `:root[data-theme="xmas"]` 가 토큰만 덮어씀("클래식 포레스트"). 판정은 `lib/theme/season.ts`, 적용은 `app/layout.tsx` `<head>` 인라인 스크립트(정적 페이지도 동작) + `SeasonalTheme`(dev 리마운트 대비). 시즌에만 보일 장식은 `xmas-only` 클래스. 배경 패턴 `public/xmas/pattern.svg`(body)·헤더 아래 전구 줄 `public/xmas/lights.svg`(`.xmas-lights`)도 같은 속성으로만 켜진다. 로그인 직후 `/main?welcome=1`(`WELCOME_PARAM`) → `ChristmasPopup`(`<dialog>`, 산타 썰매·눈 CSS 애니메이션, `prefers-reduced-motion` 존중)이 시즌에만 한 번 열고 주소에서 표식을 지운다. **기간 테마**: `DATED_THEMES`(로컬 `YYYYMMDD` 범위, 월 테마보다 우선)에 등록 — 현재 2027 붉은 양의 해 "솜사탕 양"(`data-theme="sheep"`, 2027-01-01~02-09). 토큰은 `:root[data-theme="sheep"]`, 배경 `public/sheep/pattern.svg`·헤더 양털 테두리 `public/sheep/wool-edge.svg`(`.sheep-wool`)·헤더 아기 양 `SheepMark`(`sheep-only`), 로그인 직후 `NewYearPopup`. 띠 테마는 매년 12월 다음 해 항목을 추가한다(인라인 스크립트는 `DATED_THEMES` 를 직렬화하므로 따로 고칠 필요 없음, `season.test.ts` 가 두 판정을 대조). 새 색은 raw `blue-*` 대신 `brand-soft`/`brand-ink`/`brand-disabled`/`today` 토큰을 써야 테마가 따라간다.
- **비밀번호**: 최소 4자 (`passwordField`, `lib/schema.ts`).
- 변경 후 검증: `npm run lint` → `npm run typecheck` → `npm test` → `npm run build`.
