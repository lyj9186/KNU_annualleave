import { SheepMark } from "@/components/sheep-mark";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-full items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="text-xl font-bold text-title">
            연차 관리 시스템
            <span className="xmas-only ml-1.5" aria-hidden="true">
              🎄
            </span>
            <SheepMark className="ml-1.5" />
          </h1>
          <p className="mt-1 text-sm text-muted">사내 연차 신청·승인·관리</p>
        </div>
        {children}
      </div>
    </div>
  );
}
