"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { Jua } from "next/font/google";
import { Button } from "@/components/ui";
import { WELCOME_PARAM, seasonalTheme } from "@/lib/theme/season";
import styles from "./new-year-popup.module.css";

/** 제목용 둥근 한글 폰트 (크리스마스 팝업과 같은 Jua, 자체 호스팅). */
const jua = Jua({ weight: "400", preload: false, display: "swap" });

/* 떠오르는 하트·양털 — 서버·클라이언트 렌더가 같도록 고정 시드로 미리 만든다. */
const FLOATERS = (() => {
  let seed = 20270207;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return Array.from({ length: 14 }, (_, i) => ({
    heart: i % 3 !== 2,
    left: `${4 + rand() * 92}%`,
    size: 10 + rand() * 10,
    duration: `${6 + rand() * 5}s`,
    delay: `${-rand() * 10}s`,
    drift: `${(rand() - 0.5) * 40}px`,
  }));
})();

/**
 * 2027 붉은 양의 해 새해 인사 팝업 — 로그인 직후(`?welcome=1`) 메인에서 한 번,
 * 양의 해 테마 기간(로컬 날짜)에만 연다. 열면 주소에서 `welcome` 을 지운다.
 */
export function NewYearPopup({ welcome }: { welcome: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!welcome) return;
    const url = new URL(window.location.href);
    if (url.searchParams.has(WELCOME_PARAM)) {
      url.searchParams.delete(WELCOME_PARAM);
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
    const dialog = ref.current;
    if (dialog && !dialog.open && seasonalTheme() === "sheep") dialog.showModal();
  }, [welcome]);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="new-year-greeting"
      // 바깥(backdrop) 클릭으로 닫기
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className={styles.scene} aria-hidden="true">
        <div className={styles.sun} />
        <Cloud className={`${styles.cloud} ${styles.cloudA}`} />
        <Cloud className={`${styles.cloud} ${styles.cloudB}`} />

        {FLOATERS.map((f, i) => (
          <span
            key={i}
            className={styles.floater}
            style={
              {
                left: f.left,
                width: f.size,
                height: f.size,
                animationDuration: f.duration,
                animationDelay: f.delay,
                "--drift": f.drift,
              } as CSSProperties
            }
          >
            {f.heart ? <Heart /> : <Puff />}
          </span>
        ))}

        <svg
          className={styles.hill}
          viewBox="0 0 440 60"
          preserveAspectRatio="none"
        >
          <path d="M0 34 Q110 0 220 26 T440 18 V60 H0 Z" fill="#fbd3c6" />
        </svg>

        <div className={styles.sheep}>
          <Sheep />
        </div>
      </div>

      <div className={styles.body}>
        <p className="text-xs font-medium text-brand-ink">
          2027 정미년 · 붉은 양의 해
        </p>
        <h2
          id="new-year-greeting"
          className={`${jua.className} mt-1 text-[1.75rem] leading-tight text-title`}
        >
          새해 복 많이 받으세요!
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          몽글몽글 포근한 양털처럼 따뜻한 한 해 되세요.
        </p>
        <div className="mt-4 flex justify-end">
          <Button size="sm" onClick={close} autoFocus>
            닫기
          </Button>
        </div>
      </div>
    </dialog>
  );
}

function Cloud({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 60 28">
      <g fill="#fff">
        <circle cx="16" cy="16" r="11" />
        <circle cx="30" cy="11" r="11" />
        <circle cx="44" cy="17" r="10" />
        <rect x="14" y="16" width="32" height="12" rx="6" />
      </g>
    </svg>
  );
}

function Heart() {
  return (
    <svg viewBox="0 0 20 18" className="block h-full w-full">
      <path
        d="M10 17s-9-5.6-9-11A4.6 4.6 0 0 1 10 3.6 4.6 4.6 0 0 1 19 6c0 5.4-9 11-9 11z"
        fill="#f28c82"
      />
    </svg>
  );
}

function Puff() {
  return (
    <svg viewBox="0 0 20 16" className="block h-full w-full">
      <g fill="#fff">
        <circle cx="6" cy="9" r="5" />
        <circle cx="11" cy="6" r="5.5" />
        <circle cx="15" cy="10" r="4.5" />
      </g>
    </svg>
  );
}

/** 빨간 리본을 단 하얀 아기 양 (정면) */
function Sheep() {
  const wool = [
    [58, 96, 28],
    [70, 62, 26],
    [100, 50, 28],
    [130, 62, 26],
    [142, 96, 28],
    [128, 126, 26],
    [100, 136, 26],
    [72, 126, 26],
  ];
  return (
    <svg viewBox="0 0 200 170" className="block h-full w-full">
      <rect x="78" y="140" width="12" height="26" rx="6" fill="#6b514a" />
      <rect x="110" y="140" width="12" height="26" rx="6" fill="#6b514a" />
      <g fill="#fff" stroke="#ebcfc5" strokeWidth="2">
        {wool.map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} />
        ))}
      </g>
      <ellipse cx="100" cy="94" rx="54" ry="50" fill="#fff" />
      <ellipse
        cx="62"
        cy="98"
        rx="16"
        ry="8"
        fill="#f2c6b6"
        transform="rotate(-24 62 98)"
      />
      <ellipse
        cx="138"
        cy="98"
        rx="16"
        ry="8"
        fill="#f2c6b6"
        transform="rotate(24 138 98)"
      />
      <ellipse cx="100" cy="104" rx="32" ry="35" fill="#f8dccf" />
      <g fill="#fff" stroke="#ebcfc5" strokeWidth="2">
        <circle cx="84" cy="72" r="13" />
        <circle cx="116" cy="72" r="13" />
        <circle cx="100" cy="66" r="14" />
      </g>
      <g className={styles.eyes}>
        <circle cx="89" cy="104" r="5" fill="#3a2a27" />
        <circle cx="111" cy="104" r="5" fill="#3a2a27" />
        <circle cx="90.6" cy="102.4" r="1.6" fill="#fff" />
        <circle cx="112.6" cy="102.4" r="1.6" fill="#fff" />
      </g>
      <ellipse cx="80" cy="116" rx="7" ry="4.5" fill="#f28c82" opacity="0.6" />
      <ellipse cx="120" cy="116" rx="7" ry="4.5" fill="#f28c82" opacity="0.6" />
      <path
        d="M94 118 Q100 124 106 118"
        fill="none"
        stroke="#7a4e44"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <g transform="translate(128 60) rotate(18)">
        <path d="M0 0 L-15 -10 L-15 10 Z M0 0 L15 -10 L15 10 Z" fill="#c0443b" />
        <circle r="5" fill="#a63a32" />
      </g>
    </svg>
  );
}
