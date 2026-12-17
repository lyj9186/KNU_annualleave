import { describe, expect, it } from "vitest";
import { SEASONAL_THEME_SCRIPT, seasonalTheme } from "./season";

describe("seasonalTheme", () => {
  it("12월 한 달은 크리스마스 테마", () => {
    expect(seasonalTheme(new Date(2026, 11, 1))).toBe("xmas");
    expect(seasonalTheme(new Date(2026, 11, 25))).toBe("xmas");
    expect(seasonalTheme(new Date(2026, 11, 31, 23, 59))).toBe("xmas");
  });

  it("12월 밖에서는 기본 테마", () => {
    expect(seasonalTheme(new Date(2026, 10, 30, 23, 59))).toBeNull();
    expect(seasonalTheme(new Date(2027, 0, 1))).toBeNull();
    expect(seasonalTheme(new Date(2026, 5, 15))).toBeNull();
  });

  it("인라인 스크립트가 같은 월 조건을 쓴다", () => {
    expect(SEASONAL_THEME_SCRIPT).toContain("getMonth()===11");
    expect(SEASONAL_THEME_SCRIPT).toContain('"data-theme","xmas"');
  });
});
