/**
 * 헤더 제목 옆 아기 양 (2027 붉은 양의 해 테마에서만 보임 — `sheep-only`).
 * 크리스마스의 🎄 와 같은 자리.
 */
export function SheepMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`sheep-only h-5 w-5 align-[-4px] ${className}`}
      viewBox="0 0 40 40"
      aria-hidden="true"
    >
      <g fill="#fff" stroke="#e5c3b8" strokeWidth="1.6">
        <circle cx="12" cy="16" r="7" />
        <circle cx="20" cy="11" r="7" />
        <circle cx="28" cy="16" r="7" />
        <circle cx="27" cy="25" r="7" />
        <circle cx="13" cy="25" r="7" />
      </g>
      <ellipse cx="20" cy="22" rx="8" ry="9" fill="#f8dccf" />
      <circle cx="17" cy="21" r="1.4" fill="#3a2a27" />
      <circle cx="23" cy="21" r="1.4" fill="#3a2a27" />
      <ellipse cx="15" cy="25" rx="2" ry="1.2" fill="#f28c82" />
      <ellipse cx="25" cy="25" rx="2" ry="1.2" fill="#f28c82" />
      <g transform="translate(29 11) rotate(18)">
        <path d="M0 0 L-6 -4 L-6 4 Z M0 0 L6 -4 L6 4 Z" fill="#c0443b" />
        <circle r="2" fill="#a63a32" />
      </g>
    </svg>
  );
}
