import type { Metadata } from "next";
import { SeasonalTheme } from "@/components/seasonal-theme";
import { SEASONAL_THEME_SCRIPT } from "@/lib/theme/season";
import "./globals.css";

export const metadata: Metadata = {
  title: "연차 관리",
  description: "사내 연차 신청·승인·관리 시스템",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-theme 은 인라인 스크립트가 첫 페인트 전에 붙이므로 hydration 경고 억제.
    <html lang="ko" className="h-full" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SEASONAL_THEME_SCRIPT }} />
      </head>
      <body className="min-h-full">
        <SeasonalTheme />
        {children}
      </body>
    </html>
  );
}
