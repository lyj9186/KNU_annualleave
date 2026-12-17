"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { Jua } from "next/font/google";
import { Button } from "@/components/ui";
import { WELCOME_PARAM, seasonalTheme } from "@/lib/theme/season";
import styles from "./christmas-popup.module.css";

/**
 * 하단 인사말용 둥근 한글 폰트 (빌드 시 내려받아 자체 호스팅).
 * 한글 글리프는 unicode-range 조각으로 필요한 만큼만 받으므로 preload 하지 않는다.
 */
const jua = Jua({ weight: "400", preload: false, display: "swap" });

/* 눈송이 — 서버·클라이언트 렌더가 같도록 고정 시드 의사난수로 미리 만든다. */
const FLAKES = (() => {
  let seed = 20261225;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return Array.from({ length: 70 }, () => {
    const size = 2 + rand() * 4;
    return {
      left: `${rand() * 100}%`,
      size: `${size}px`,
      opacity: 0.55 + rand() * 0.45,
      duration: `${5 + rand() * 6}s`,
      delay: `${-rand() * 10}s`,
      drift: `${(rand() - 0.5) * 60}px`,
      rest: `${20 + rand() * 260}px`,
    };
  });
})();

/**
 * 크리스마스 인사 팝업 — 로그인 직후(`?welcome=1`) 메인에서 한 번,
 * 시즌 테마 기간(12월, 로컬 날짜)에만 연다. 열면 주소에서 `welcome` 을 지워
 * 새로고침·뒤로가기로 다시 뜨지 않게 한다.
 */
export function ChristmasPopup({ welcome }: { welcome: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!welcome) return;
    const url = new URL(window.location.href);
    if (url.searchParams.has(WELCOME_PARAM)) {
      url.searchParams.delete(WELCOME_PARAM);
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
    const dialog = ref.current;
    if (dialog && !dialog.open && seasonalTheme() === "xmas") dialog.showModal();
  }, [welcome]);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="xmas-greeting"
      // 바깥(backdrop) 클릭으로 닫기
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className={styles.scene}>
        <div className={styles.moon} />
        <Stars />
        <p id="xmas-greeting" className={styles.greeting}>
          Happy Christmas
        </p>

        <div className={styles.sleigh} aria-hidden="true">
          <SantaSleigh />
        </div>

        <Ground />

        {FLAKES.map((f, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={styles.flake}
            style={
              {
                left: f.left,
                width: f.size,
                height: f.size,
                opacity: f.opacity,
                animationDuration: f.duration,
                animationDelay: f.delay,
                "--drift": f.drift,
                "--rest": f.rest,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className={styles.footer}>
        <p className={`${jua.className} text-base text-body`}>
          올 한 해 수고 많으셨습니다. 따뜻한 연말 보내세요!
        </p>
        <Button size="sm" onClick={close} autoFocus>
          닫기
        </Button>
      </div>
    </dialog>
  );
}

/** 반짝이는 별 몇 개 (정적) */
function Stars() {
  const stars = [
    [8, 12], [18, 30], [30, 8], [44, 22], [58, 10], [70, 34], [80, 18],
    [92, 40], [12, 48], [38, 44], [64, 50], [86, 6],
  ];
  return (
    <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
      {stars.map(([x, y], i) => (
        <circle
          key={i}
          cx={`${x}%`}
          cy={`${y}%`}
          r={i % 3 === 0 ? 1.6 : 1}
          fill="#fff"
          opacity={i % 2 ? 0.6 : 0.9}
        />
      ))}
    </svg>
  );
}

/** 눈 덮인 언덕 + 전나무 */
function Ground() {
  return (
    <svg
      className={styles.ground}
      viewBox="0 0 640 70"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M0 40 Q120 10 260 34 T520 26 T640 30 V70 H0 Z" fill="#dfe9f3" />
      <path d="M0 52 Q160 30 330 50 T640 46 V70 H0 Z" fill="#ffffff" />
      {[
        [70, 40, 1],
        [96, 44, 0.75],
        [540, 34, 1.1],
        [574, 40, 0.8],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <rect x="-2" y="0" width="4" height="8" fill="#5b3a1e" />
          <polygon points="0,-30 -13,-8 13,-8" fill="#1f5f3f" />
          <polygon points="0,-20 -15,2 15,2" fill="#256f4a" />
          <circle cx="0" cy="-31" r="2.2" fill="#f6d77d" />
        </g>
      ))}
    </svg>
  );
}

/** 루돌프가 끄는 산타 썰매 (오른쪽을 향함) */
function SantaSleigh() {
  return (
    <svg
      className={styles.sleighBob}
      viewBox="-4 -14 244 82"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* 고삐 */}
      <path
        d="M66 34 Q110 26 128 30 M128 30 Q170 22 196 26"
        fill="none"
        stroke="#e0b84a"
        strokeWidth="1.5"
      />

      {/* 썰매 */}
      <g>
        {/* 선물 자루 */}
        <circle cx="18" cy="26" r="10" fill="#7a4a24" />
        <rect x="13" y="13" width="10" height="6" rx="2" fill="#7a4a24" />
        <rect x="10" y="20" width="8" height="8" fill="#1f5f3f" />
        <rect x="13" y="20" width="2" height="8" fill="#f6d77d" />

        {/* 산타 */}
        <circle cx="40" cy="27" r="11" fill="#c62828" />
        <rect x="30" y="28" width="20" height="3" fill="#1b1b1b" />
        <rect x="38" y="27.5" width="4" height="4" fill="#f6d77d" />
        <circle cx="41" cy="13" r="6.5" fill="#f5cba7" />
        <ellipse cx="42" cy="18.5" rx="6.5" ry="5.5" fill="#fff" />
        <polygon points="34.5,10 47.5,10 44,0 39,-6" fill="#c62828" />
        <rect x="34" y="9" width="14" height="3" rx="1.5" fill="#fff" />
        <circle cx="38.5" cy="-6" r="2.4" fill="#fff" />
        <circle cx="43" cy="12" r="0.9" fill="#3b2a20" />
        {/* 손 흔들기 */}
        <path
          d="M49 24 L57 13"
          stroke="#c62828"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="58" cy="11.5" r="3" fill="#1b1b1b" />

        {/* 썰매 몸체 + 활주부 */}
        <path
          d="M4 32 Q4 50 24 50 L60 50 Q70 50 70 40 L70 30 L60 35 L20 35 L14 28 Z"
          fill="#b71c1c"
        />
        <path d="M10 38 L64 38" stroke="#e0b84a" strokeWidth="1.5" />
        <path
          d="M-2 58 L66 58 Q78 58 78 48"
          fill="none"
          stroke="#e0b84a"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M20 50 V58 M54 50 V58" stroke="#e0b84a" strokeWidth="2.5" />
      </g>

      <Reindeer x={98} />
      <Reindeer x={166} rudolph />
    </svg>
  );
}

/** 순록 한 마리 (오른쪽을 향함). rudolph 면 빨간 코. */
function Reindeer({ x, rudolph = false }: { x: number; rudolph?: boolean }) {
  return (
    <g transform={`translate(${x} 4)`}>
      {/* 다리 (질주 자세) */}
      <g stroke="#6b4423" strokeWidth="3" strokeLinecap="round">
        <path d="M44 32 L54 40" />
        <path d="M40 33 L47 44" />
        <path d="M16 33 L6 39" />
        <path d="M21 33 L14 44" />
      </g>
      {/* 몸통 · 꼬리 */}
      <ellipse cx="30" cy="27" rx="20" ry="9" fill="#8b5a2b" />
      <circle cx="10" cy="22" r="3" fill="#f5ead8" />
      {/* 목 · 머리 */}
      <path d="M42 22 L52 8 L58 11 L49 28 Z" fill="#8b5a2b" />
      <ellipse cx="56" cy="9" rx="7" ry="5" fill="#8b5a2b" />
      <ellipse cx="62" cy="11" rx="4.5" ry="3.2" fill="#9c6b3a" />
      <ellipse cx="50" cy="4" rx="2" ry="3.5" fill="#6b4423" />
      <circle cx="57" cy="7.5" r="1" fill="#1b1b1b" />
      {/* 뿔 */}
      <path
        d="M54 4 L52 -6 M52 -2 L47 -5 M52 -6 L49 -11 M57 4 L59 -6 M59 -2 L64 -5 M59 -6 L62 -11"
        stroke="#5c3a1a"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
      {/* 코 */}
      {rudolph ? (
        <>
          <circle
            className={styles.nose}
            cx="66.5"
            cy="11"
            r="5.5"
            fill="#ff4d4d"
            opacity="0.35"
          />
          <circle className={styles.nose} cx="66.5" cy="11" r="2.8" fill="#ff2a2a" />
        </>
      ) : (
        <circle cx="66.5" cy="11" r="2" fill="#3b2a20" />
      )}
      {/* 마구 */}
      <path d="M44 20 L46 34" stroke="#e0b84a" strokeWidth="2" />
    </g>
  );
}
