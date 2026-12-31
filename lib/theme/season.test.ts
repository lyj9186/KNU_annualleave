import { afterEach, describe, expect, it, vi } from "vitest";
import { SEASONAL_THEME_SCRIPT, seasonalTheme } from "./season";

/** 인라인 스크립트를 가짜 `document` 로 실행해 붙인 data-theme 을 돌려준다. */
function runScript(now: Date): string | null {
  vi.useFakeTimers();
  vi.setSystemTime(now);
  let theme: string | null = null;
  const fakeDocument = {
    documentElement: {
      setAttribute: (name: string, value: string) => {
        if (name === "data-theme") theme = value;
      },
    },
  };
  new Function("document", SEASONAL_THEME_SCRIPT)(fakeDocument);
  return theme;
}

afterEach(() => {
  vi.useRealTimers();
});

describe("seasonalTheme", () => {
  it("12월 한 달은 크리스마스 테마", () => {
    expect(seasonalTheme(new Date(2026, 11, 1))).toBe("xmas");
    expect(seasonalTheme(new Date(2026, 11, 25))).toBe("xmas");
    expect(seasonalTheme(new Date(2026, 11, 31, 23, 59))).toBe("xmas");
  });

  it("2027-01-01 ~ 02-09 는 붉은 양의 해 테마", () => {
    expect(seasonalTheme(new Date(2027, 0, 1, 0, 0))).toBe("sheep");
    expect(seasonalTheme(new Date(2027, 1, 7))).toBe("sheep"); // 설날
    expect(seasonalTheme(new Date(2027, 1, 9, 23, 59))).toBe("sheep"); // 대체공휴일
  });

  it("그 밖에는 기본 테마", () => {
    expect(seasonalTheme(new Date(2026, 10, 30, 23, 59))).toBeNull();
    expect(seasonalTheme(new Date(2027, 1, 10))).toBeNull();
    expect(seasonalTheme(new Date(2027, 5, 15))).toBeNull();
    // 양의 해 테마는 2027년 한정 — 다음 해 1월은 기본
    expect(seasonalTheme(new Date(2028, 0, 1))).toBeNull();
  });

  it("인라인 스크립트가 seasonalTheme() 과 같은 판정을 한다", () => {
    const dates = [
      new Date(2026, 10, 30, 23, 59),
      new Date(2026, 11, 1),
      new Date(2026, 11, 31, 23, 59),
      new Date(2027, 0, 1),
      new Date(2027, 0, 15),
      new Date(2027, 1, 9, 23, 59),
      new Date(2027, 1, 10),
      new Date(2027, 11, 24),
      new Date(2028, 0, 1),
    ];
    for (const d of dates) {
      expect(runScript(d), d.toString()).toBe(seasonalTheme(d));
    }
  });
});
