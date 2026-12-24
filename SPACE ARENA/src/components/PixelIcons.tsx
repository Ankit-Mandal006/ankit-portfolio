export function PixelTitleEmblem() {
  return (
    <svg
      viewBox="0 0 360 112"
      className="w-[290px] sm:w-[440px] md:w-[500px] h-auto select-none"
      role="img"
      aria-label="Space Arena"
    >
      {/* Decorative stepped pixel star accents */}
      <g fill="#ffd166">
        <rect x="26" y="18" width="4" height="12" />
        <rect x="22" y="22" width="12" height="4" />
        <rect x="330" y="12" width="4" height="12" />
        <rect x="326" y="16" width="12" height="4" />
      </g>
      <g fill="#4deeea">
        <rect x="50" y="64" width="4" height="4" />
        <rect x="312" y="56" width="6" height="6" />
        <rect x="30" y="88" width="6" height="6" />
      </g>
      <g fill="#ff5d73">
        <rect x="324" y="82" width="5" height="5" />
      </g>

      {/* Stepped pixel bevel banner backing */}
      <path
        d="M52 24 H308 V30 H314 V62 H308 V68 H52 V62 H46 V30 H52 Z"
        fill="#070411"
        transform="translate(4 5)"
      />
      <path
        d="M52 24 H308 V30 H314 V62 H308 V68 H52 V62 H46 V30 H52 Z"
        fill="#191030"
        stroke="#4deeea"
        strokeWidth="4"
      />
      <rect x="56" y="28" width="248" height="3" fill="#fff8e7" fillOpacity="0.18" />

      {/* Main chunky display wordmark */}
      <text
        x="180"
        y="55"
        textAnchor="middle"
        fill="#070411"
        fontFamily="'Press Start 2P', monospace"
        fontSize="26"
        dx="3"
        dy="3"
        aria-hidden="true"
      >
        SPACE
      </text>
      <text
        x="180"
        y="55"
        textAnchor="middle"
        fill="#fff8e7"
        fontFamily="'Press Start 2P', monospace"
        fontSize="26"
      >
        SPACE
      </text>

      {/* Secondary ARENA ribbon */}
      <path
        d="M84 64 H276 V70 H282 V98 H276 V104 H84 V98 H78 V70 H84 Z"
        fill="#070411"
        transform="translate(4 4)"
      />
      <path
        d="M84 64 H276 V70 H282 V98 H276 V104 H84 V98 H78 V70 H84 Z"
        fill="#2b173f"
        stroke="#ffd166"
        strokeWidth="4"
      />
      <text
        x="180"
        y="93"
        textAnchor="middle"
        fill="#070411"
        fontFamily="'Press Start 2P', monospace"
        fontSize="22"
        dx="2"
        dy="2"
        aria-hidden="true"
      >
        ARENA
      </text>
      <text
        x="180"
        y="93"
        textAnchor="middle"
        fill="#ffd166"
        fontFamily="'Press Start 2P', monospace"
        fontSize="22"
      >
        ARENA
      </text>

      {/* Tiny pixel ship emblem flanking left */}
      <g transform="translate(8 42)">
        <rect x="0" y="6" width="6" height="4" fill="#ff5d73" />
        <rect x="4" y="4" width="12" height="8" fill="#4f628a" />
        <rect x="10" y="6" width="6" height="4" fill="#4deeea" />
        <rect x="16" y="6" width="6" height="4" fill="#fff8e7" />
        <rect x="6" y="1" width="6" height="3" fill="#ffd166" />
        <rect x="6" y="12" width="6" height="3" fill="#ffd166" />
      </g>
    </svg>
  );
}

export function PixelShieldPip({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 12 12" className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true">
      {/* Dark pixel silhouette */}
      <path d="M2 1h8v1h1v5h-1v2H9v1H7v1H5v-1H3V9H2V7H1V2h1V1z" fill="#070411" />
      {filled ? (
        <>
          <path d="M3 2h6v1h1v4H9v1H8v1H6v1H4V9H3V8H2V3h1V2z" fill="#5ce6a0" />
          <rect x="3" y="3" width="2" height="3" fill="#fff8e7" />
          <rect x="5" y="3" width="3" height="1" fill="#a8ffd2" />
          <rect x="7" y="7" width="2" height="1" fill="#25b87f" />
        </>
      ) : (
        <path d="M3 2h6v1h1v4H9v1H8v1H6v1H4V9H3V8H2V3h1V2z" fill="#261d3a" />
      )}
    </svg>
  );
}

export function PixelPlanetIcon({ color = "#4deeea" }: { color?: string }) {
  return (
    <svg viewBox="0 0 12 12" className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true">
      <rect x="1" y="7" width="10" height="1" fill="#ffd166" />
      <rect x="3" y="2" width="6" height="8" fill="#070411" />
      <rect x="2" y="3" width="8" height="6" fill="#070411" />
      <rect x="3" y="3" width="6" height="6" fill={color} />
      <rect x="4" y="4" width="2" height="2" fill="#fff8e7" />
      <rect x="0" y="6" width="3" height="1" fill="#ffd166" />
      <rect x="9" y="5" width="3" height="1" fill="#ffd166" />
    </svg>
  );
}

export function PixelBoltIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} aria-hidden="true">
      <path d="M6 1h4L7 5h3L4 11l1-5H2l4-5z" fill="#070411" />
      <path d="M6 2h2L6 5h2.5L5 9.5 5.5 6H3.5L6 2z" fill="#ffd166" />
    </svg>
  );
}
