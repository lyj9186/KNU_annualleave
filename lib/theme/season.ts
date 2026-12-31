/**
 * 시즌 테마 — 기간 동안 `<html data-theme="…">` 를 붙이고,
 * `app/globals.css` 의 `:root[data-theme="…"]` 블록이 디자인 토큰을 덮어쓴다.
 *
 * 판정은 사용자의 로컬 날짜 기준(`todayIso` 와 같은 원칙). 정적 렌더링과 무관하게
 * 동작하도록 서버가 아니라 `<head>` 인라인 스크립트에서 적용한다.
 */

export type SeasonalTheme = "xmas" | "sheep";

/** 크리스마스 테마 적용 월 (0 = 1월 … 11 = 12월). 매년 12월 한 달간 자동 적용. */
export const XMAS_MONTH = 11;

/**
 * 특정 기간에만 켜는 테마. 날짜는 로컬 `YYYYMMDD` 정수, 양 끝 포함.
 * 매년 띠가 바뀌므로 해마다 12월에 다음 해 항목을 추가한다(`lib/holidays/kr.ts` 갱신과 함께).
 */
export const DATED_THEMES: readonly {
  theme: SeasonalTheme;
  from: number;
  to: number;
}[] = [
  // 2027 정미년 붉은 양의 해 "솜사탕 양" — 신정부터 설 연휴·대체공휴일(2/9)까지.
  { theme: "sheep", from: 20270101, to: 20270209 },
];

/** 로컬 날짜를 `YYYYMMDD` 정수로. */
function localDateKey(d: Date): number {
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

/** 해당 시각(로컬)에 적용할 시즌 테마. 없으면 null. 기간 테마가 월 테마보다 우선. */
export function seasonalTheme(now: Date = new Date()): SeasonalTheme | null {
  const key = localDateKey(now);
  const dated = DATED_THEMES.find((t) => key >= t.from && key <= t.to);
  if (dated) return dated.theme;
  return now.getMonth() === XMAS_MONTH ? "xmas" : null;
}

/**
 * `<head>` 에서 첫 페인트 전에 실행되는 스크립트 — `seasonalTheme()` 과 같은 규칙.
 * (번들 밖에서 실행되므로 함수를 직렬화하지 않고 동일 조건을 문자열로 둔다.
 *  `season.test.ts` 가 두 판정이 같은지 날짜별로 대조한다.)
 */
export const SEASONAL_THEME_SCRIPT = `(function(){try{var d=new Date(),k=d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate(),r=${JSON.stringify(
  DATED_THEMES,
)},t=d.getMonth()===${XMAS_MONTH}?"xmas":null;for(var i=0;i<r.length;i++)if(k>=r[i].from&&k<=r[i].to){t=r[i].theme;break}if(t)document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

/**
 * 로그인 직후 메인으로 갈 때 붙이는 쿼리 이름 — 시즌 인사 팝업이 보고 지운다.
 * (서버 액션·서버 페이지에서도 읽으므로 "use client" 모듈이 아닌 여기에 둔다.)
 */
export const WELCOME_PARAM = "welcome";
