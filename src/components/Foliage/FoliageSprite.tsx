
// Kentia leaflet pairs along the rachis: (Px, Py, scale). Fixed values, so the
// prerendered HTML and the client render are identical.
const KENTIA: [number, number, number][] = [
  [119, 292, 1], [120, 262, 1], [122, 232, 0.98], [125, 204, 0.95], [129, 178, 0.9],
  [134, 154, 0.85], [140, 131, 0.8], [147, 110, 0.74], [155, 90, 0.68], [164, 72, 0.6],
  [174, 56, 0.52], [186, 41, 0.45], [199, 28, 0.38],
];

/**
 * The plant motifs as one inline SVG sprite (DESIGN.md §4.3). Rendered once at
 * the top of the app; every <Foliage> instance points at these symbols.
 */
function FoliageSprite() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* M1 Monstera */}
        <mask id="f-monstera-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="240">
          <rect width="200" height="240" fill="#fff" />
          <g stroke="#000" strokeWidth="8" strokeLinecap="round" fill="none">
            <path d="M2 74 Q40 80 76 98" />
            <path d="M0 114 Q38 118 72 130" />
            <path d="M8 156 Q44 154 74 162" />
            <path d="M36 198 Q60 186 82 184" />
            <path d="M198 74 Q160 80 124 98" />
            <path d="M200 114 Q162 118 128 130" />
            <path d="M192 156 Q156 154 126 162" />
            <path d="M164 198 Q140 186 118 184" />
          </g>
          <g fill="#000">
            <ellipse cx="84" cy="78" rx="5" ry="9" transform="rotate(-18 84 78)" />
            <ellipse cx="116" cy="80" rx="5" ry="8" transform="rotate(18 116 80)" />
            <ellipse cx="88" cy="146" rx="4.5" ry="8" transform="rotate(-24 88 146)" />
            <ellipse cx="113" cy="148" rx="4.5" ry="7" transform="rotate(24 113 148)" />
          </g>
        </mask>
        <symbol id="f-monstera" viewBox="0 0 200 240">
          <path d="M100 42 L98 0" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          <g mask="url(#f-monstera-cut)">
            <path
              d="M100 42 C72 10 14 26 8 92 C2 160 54 212 100 236 C146 212 198 160 192 92 C186 26 128 10 100 42Z"
              fill="currentColor"
            />
            <path d="M100 42 C128 10 186 26 192 92 C198 160 146 212 100 236Z" fill="#000" fillOpacity=".14" />
            <path
              d="M100 46 L100 228"
              className="f-vein"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeOpacity=".7"
            />
          </g>
        </symbol>

        {/* M2 Kentia frond */}
        <path id="f-kl" d="M0 0 C18 -7 64 -8 100 10 C64 2 20 4 0 0Z" />
        <symbol id="f-kentia" viewBox="0 0 240 320" overflow="visible">
          <path
            d="M118 318 C116 230 138 130 214 18"
            stroke="currentColor"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          <g fill="currentColor">
            {KENTIA.map(([x, y, s], i) => (
              <g key={i}>
                <use href="#f-kl" transform={`translate(${x} ${y}) rotate(${28 - 1.8 * i}) scale(${s})`} />
                <use
                  href="#f-kl"
                  transform={`translate(${x} ${y}) rotate(${152 - 3 * i}) scale(${s},${-s})`}
                  fillOpacity=".86"
                />
              </g>
            ))}
          </g>
        </symbol>

        {/* M3 Pothos leaf */}
        <symbol id="f-pothos" viewBox="-28 -4 56 70" overflow="visible">
          <path d="M0 0 C-10 -6 -27 2 -25 20 C-23 38 -7 52 2 64 C8 51 26 37 26 19 C26 1 10 -6 0 0Z" fill="currentColor" />
          <path d="M1 3 C-1 22 2 40 2 60" className="f-vein" strokeWidth="1.6" fill="none" strokeOpacity=".7" />
          <path
            d="M-8 14 C-15 22 -13 36 -5 44"
            stroke="#e7ede6"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeOpacity=".45"
          />
        </symbol>
      </defs>
    </svg>
  );
}

export default FoliageSprite;
