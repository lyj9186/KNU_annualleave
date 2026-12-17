/**
 * 시즌 테마 — 기간 동안 `<html data-theme="…">` 를 붙이고,
 * `app/globals.css` 의 `:root[data-theme="…"]` 블록이 디자인 토큰을 덮어쓴다.
 *
 * 판정은 사용자의 로컬 날짜 기준(`todayIso` 와 같은 원칙). 정적 렌더링과 무관하게
 * 동작하도록 서버가 아니라 `<head>` 인라인 스크립트에서 적용한다.
 */

export type SeasonalTheme = "xmas";

/** 크리스마스 테마 적용 월 (0 = 1월 … 11 = 12월). 매년 12월 한 달간 자동 적용. */
export const XMAS_MONTH = 11;

/** 해당 시각(로컬)에 적용할 시즌 테마. 없으면 null. */
export function seasonalTheme(now: Date = new Date()): SeasonalTheme | null {
  return now.getMonth() === XMAS_MONTH ? "xmas" : null;
}

/**
 * `<head>` 에서 첫 페인트 전에 실행되는 스크립트 — `seasonalTheme()` 과 같은 규칙.
 * (번들 밖에서 실행되므로 함수를 직렬화하지 않고 동일 조건을 문자열로 둔다.)
 */
export const SEASONAL_THEME_SCRIPT = `(function(){try{if(new Date().getMonth()===${XMAS_MONTH})document.documentElement.setAttribute("data-theme","xmas")}catch(e){}})()`;

/**
 * 로그인 직후 메인으로 갈 때 붙이는 쿼리 이름 — `ChristmasPopup` 이 보고 지운다.
 * (서버 액션·서버 페이지에서도 읽으므로 "use client" 모듈이 아닌 여기에 둔다.)
 */
export const WELCOME_PARAM = "welcome";
