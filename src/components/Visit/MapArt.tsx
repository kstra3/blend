/**
 * A drawn street block around the shop: sage blocks, cream streets and a pin
 * on Ταϋγέτου. It is an illustration, not a map, so it loads nothing from Google.
 */
function MapArt({ className, pinClass, ringClass }: { className?: string; pinClass?: string; ringClass?: string }) {
  return (
    <svg className={className} viewBox="0 0 860 484" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="860" height="484" fill="#c3d0c2" />

      {/* building footprints, faint */}
      <g fill="#b3c3b2">
        <rect x="24" y="24" width="120" height="56" rx="6" />
        <rect x="214" y="24" width="150" height="60" rx="6" />
        <rect x="440" y="22" width="80" height="62" rx="6" />
        <rect x="540" y="22" width="70" height="62" rx="6" />
        <rect x="676" y="24" width="160" height="58" rx="6" />
        <rect x="24" y="150" width="70" height="70" rx="6" />
        <rect x="104" y="150" width="46" height="70" rx="6" />
        <rect x="440" y="150" width="170" height="64" rx="6" />
        <rect x="676" y="150" width="70" height="66" rx="6" />
        <rect x="756" y="150" width="80" height="66" rx="6" />
        <rect x="214" y="300" width="70" height="66" rx="6" />
        <rect x="294" y="300" width="80" height="66" rx="6" />
        <rect x="440" y="300" width="74" height="70" rx="6" />
        <rect x="524" y="300" width="86" height="70" rx="6" />
        <rect x="676" y="300" width="160" height="64" rx="6" />
        <rect x="24" y="422" width="126" height="50" rx="6" />
        <rect x="440" y="424" width="170" height="48" rx="6" />
        <rect x="676" y="424" width="160" height="48" rx="6" />
      </g>

      {/* a small square with trees */}
      <rect x="214" y="150" width="160" height="70" rx="10" fill="#9fb8a1" />
      <g fill="#7f9f84">
        <circle cx="240" cy="174" r="11" />
        <circle cx="272" cy="196" r="13" />
        <circle cx="306" cy="170" r="10" />
        <circle cx="340" cy="194" r="12" />
      </g>

      {/* streets */}
      <g stroke="#f4f2ec" strokeLinecap="round" fill="none">
        <path d="M-10 117 H870" strokeWidth="24" />
        <path d="M-10 395 H870" strokeWidth="24" />
        <path d="M182 -10 V494" strokeWidth="24" />
        <path d="M407 -10 V494" strokeWidth="24" />
        <path d="M643 -10 V494" strokeWidth="24" />
        <path d="M-20 300 L150 494" strokeWidth="18" />
        {/* Ταϋγέτου, the shop's street */}
        <path d="M-10 258 H870" strokeWidth="42" />
      </g>
      <path d="M-10 258 H870" stroke="#d9d5ca" strokeWidth="2" strokeDasharray="14 14" />

      <text
        x="560"
        y="264"
        textAnchor="middle"
        fontFamily="Gothic, sans-serif"
        fontSize="17"
        fontWeight="700"
        letterSpacing="4"
        fill="#4f6359"
      >
        ΤΑΫΓΕΤΟΥ
      </text>

      {/* pin */}
      <g transform="translate(300 258)">
        <ellipse cx="0" cy="2" rx="13" ry="5" fill="rgba(31,42,37,0.25)" />
        <circle className={ringClass} r="16" fill="#3e594f" />
        <circle className={ringClass} r="16" fill="#3e594f" style={{ animationDelay: "1.1s" }} />
        <g className={pinClass}>
          <path d="M0 0 C-6 -14 -22 -26 -22 -44 A22 22 0 1 1 22 -44 C22 -26 6 -14 0 0 Z" fill="#3e594f" stroke="#f4f2ec" strokeWidth="3" />
          <circle cx="0" cy="-44" r="8.5" fill="#f4f2ec" />
        </g>
      </g>
      <g transform="translate(328 196)">
        <rect width="168" height="40" rx="20" fill="#f4f2ec" stroke="#3e594f" strokeWidth="2" />
        <text x="84" y="26" textAnchor="middle" fontFamily="Gothic, sans-serif" fontSize="16" fontWeight="800" fill="#2c4239">
          Blend · Ταϋγέτου 6
        </text>
      </g>
    </svg>
  );
}

export default MapArt;
