import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * 페이지 번호 링크 목록. `makeHref(page)` 로 페이지별 URL 생성.
 * totalPages <= 1 이면 아무것도 렌더링하지 않는다.
 */
export function Pagination({
  page,
  totalPages,
  makeHref,
}: {
  page: number;
  totalPages: number;
  makeHref: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const item = "flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm";
  const nav = cn(
    item,
    "border border-line-strong bg-surface text-subtle hover:bg-surface-muted",
  );
  const navDisabled = cn(item, "border border-line text-faint pointer-events-none opacity-50");

  return (
    <nav className="flex items-center justify-center gap-1 py-3" aria-label="페이지 이동">
      {page <= 1 ? (
        <span className={navDisabled}>‹</span>
      ) : (
        <Link href={makeHref(page - 1)} className={nav} aria-label="이전 페이지">
          ‹
        </Link>
      )}

      {pageWindow(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span
            key={`gap-${i}`}
            className="flex h-8 min-w-8 items-center justify-center text-sm text-faint"
          >
            …
          </span>
        ) : (
          <Link
            key={p}
            href={makeHref(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn(
              item,
              p === page ? "bg-brand text-white" : "text-subtle hover:bg-surface-muted",
            )}
          >
            {p}
          </Link>
        ),
      )}

      {page >= totalPages ? (
        <span className={navDisabled}>›</span>
      ) : (
        <Link href={makeHref(page + 1)} className={nav} aria-label="다음 페이지">
          ›
        </Link>
      )}
    </nav>
  );
}

/** 1, 현재±1, 마지막 페이지만 노출하고 나머지는 "…" 로 축약 */
function pageWindow(page: number, totalPages: number): (number | "…")[] {
  const left = Math.max(2, page - 1);
  const right = Math.min(totalPages - 1, page + 1);

  const result: (number | "…")[] = [1];
  if (left > 2) result.push("…");
  for (let p = left; p <= right; p++) result.push(p);
  if (right < totalPages - 1) result.push("…");
  if (totalPages > 1) result.push(totalPages);

  return result;
}
