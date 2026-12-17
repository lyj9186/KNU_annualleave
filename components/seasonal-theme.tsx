"use client";

import { useLayoutEffect } from "react";
import { seasonalTheme } from "@/lib/theme/season";

/**
 * `<head>` 인라인 스크립트가 붙인 `data-theme` 을 다시 적용한다.
 * 개발 모드 Strict Mode 리마운트가 `<html>` 속성을 지우기 때문 — 프로덕션에서는 no-op.
 */
export function SeasonalTheme() {
  useLayoutEffect(() => {
    const theme = seasonalTheme();
    if (theme) document.documentElement.setAttribute("data-theme", theme);
  }, []);
  return null;
}
