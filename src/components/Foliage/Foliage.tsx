import type { CSSProperties, ReactNode } from "react";

export type Tone = "back" | "mid" | "front";
type Sway = "none" | "slow" | "med";

type Common = {
  /** index used for deterministic per-instance timing (never Math.random: SSR) */
  i?: number;
  tone?: Tone;
  /** use the dark-band tones (Ticker, Banner, Footer) */
  dark?: boolean;
  flip?: boolean;
  rotate?: number;
  sway?: Sway;
  parallax?: Tone;
  className?: string;
  style?: CSSProperties;
};

/** Fixed, index-based variation: same on the server and the client. */
function timing(i: number) {
  return {
    "--t": `${(7 + ((i * 1.3) % 4)).toFixed(1)}s`,
    "--delay": `${(-(i * 0.9)).toFixed(1)}s`,
  };
}

function classes(kind: string, { tone = "mid", dark, flip, parallax, className }: Common) {
  return [
    "f",
    `f--${kind}`,
    `f--${tone}`,
    dark ? "f--dark" : "",
    flip ? "f--flip" : "",
    parallax ? `px px--${parallax}` : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

function wrapStyle(size: number, { i = 0, rotate = 0, style }: Common): CSSProperties {
  return {
    "--w": `${size}px`,
    "--r": `${rotate}deg`,
    ...timing(i),
    ...style,
  } as CSSProperties;
}

/** One drawn plant motif (monstera, kentia frond or pothos leaf), with its baked offset shadow. */
export function Foliage({
  kind,
  size,
  sway = "none",
  ...rest
}: Common & { kind: "monstera" | "kentia" | "pothos"; size: number }) {
  return (
    <span
      className={classes(kind, rest)}
      data-sway={sway === "none" ? undefined : sway}
      style={wrapStyle(size, rest)}
      aria-hidden="true"
    >
      <svg focusable="false" aria-hidden="true">
        <use className="sh" href={`#f-${kind}`} />
        <use href={`#f-${kind}`} />
      </svg>
    </span>
  );
}

/** A trailing pothos strand: an S stem with leaves alternating down it. Hangs from its top. */
export function PothosStrand({
  length,
  leaves = 5,
  sway = "med",
  ...rest
}: Common & { length: number; leaves?: number }) {
  const h = length + 60;
  const stem = `M0 0 C9 ${length * 0.25} -9 ${length * 0.5} 0 ${length * 0.62} S7 ${length * 0.9} 0 ${length}`;
  const step = Math.min(40, (length - 16) / leaves);
  const items = Array.from({ length: leaves }, (_, k) => {
    const side = k % 2 === 0 ? 1 : -1;
    const size = 46 - (16 * k) / Math.max(1, leaves - 1);
    const y = 18 + k * step;
    return (
      <use
        key={k}
        href="#f-pothos"
        x="-28"
        y="-4"
        width="56"
        height="70"
        transform={`translate(${side * 2} ${y.toFixed(1)}) rotate(${side * -(30 + ((k * 3) % 10))}) scale(${(size / 56).toFixed(2)})`}
      />
    );
  });
  const art = (
    <>
      <path d={stem} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {items}
    </>
  );
  return (
    <span
      className={classes("strand", rest)}
      data-sway={sway === "none" ? undefined : sway}
      style={{ ...wrapStyle(100, rest), height: `${h}px` }}
      aria-hidden="true"
    >
      <svg viewBox={`-50 0 100 ${h}`} focusable="false" aria-hidden="true">
        <g className="sh">{art}</g>
        <g>{art}</g>
      </svg>
    </span>
  );
}

/** Two or three fronds/leaves that grow from one base point (place the clump with className). */
export function Clump({ className = "", style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <div className={`f-clump ${className}`} style={style} aria-hidden="true">
      {children}
    </div>
  );
}

// Petiole anchors (top %, left % of the 80px column) and sizes for the scroll vine.
const VINE_LEAVES: [number, number][] = [
  [6, 60], [18, 39], [25, 50], [38, 79], [50, 47.5], [63, 18], [76, 52.5], [88, 81],
];

/** The pothos vine that grows down a section edge as you scroll (desktop only). */
export function Vine({ side }: { side: "left" | "right" }) {
  return (
    <div className={`vine vine--${side}`} aria-hidden="true">
      <svg className="vine-svg" viewBox="0 0 80 1000" preserveAspectRatio="none" focusable="false">
        <path
          className="vine-stem"
          d="M40 0 C70 80 10 160 40 250 S72 420 38 500 S8 680 42 760 S70 920 40 1000"
          pathLength={1}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {VINE_LEAVES.map(([top, left], k) => (
        <Foliage
          key={k}
          kind="pothos"
          size={Math.round(46 - (16 * k) / 7)}
          rotate={k % 2 === 0 ? -38 : 34}
          tone={k % 3 === 0 ? "front" : "mid"}
          className="vine-leaf"
          style={{ top: `${top}%`, left: `${left}%` }}
        />
      ))}
    </div>
  );
}

function reeds(count: number) {
  const gap = 40;
  return Array.from({ length: count }, (_, i) => {
    const h = 34 + ((i * 37) % 41);
    const lean = ((i * 13) % 7) - 3;
    const x = gap / 2 + i * gap + ((i * 7) % 5);
    return { x, h, lean };
  });
}

function ReedSvg({ count, className }: { count: number; className: string }) {
  const w = count * 40;
  const list = reeds(count);
  return (
    <svg className={className} viewBox={`0 0 ${w} 96`} preserveAspectRatio="none" focusable="false" aria-hidden="true">
      <g strokeLinecap="round" fill="none">
        {list.map(({ x, h, lean }, i) => (
          <g key={i}>
            <line x1={x} y1={78} x2={x + lean} y2={78 - h} className="reed" vectorEffect="non-scaling-stroke" />
            <line x1={x} y1={78} x2={x + lean} y2={78 - h} className="reed-node" vectorEffect="non-scaling-stroke" />
          </g>
        ))}
      </g>
      <rect x="0" y="78" width={w} height="18" className="reed-planter" />
      <line x1="0" y1="78.5" x2={w} y2="78.5" className="reed-edge" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Section divider: horsetail reeds in a white planter with an LED glow under it (M5). */
export function ReedLedge({ className = "" }: { className?: string }) {
  return (
    <div className={`reed-ledge ${className}`} aria-hidden="true">
      <ReedSvg count={28} className="reed-svg reed-svg--desk" />
      <ReedSvg count={16} className="reed-svg reed-svg--mob" />
    </div>
  );
}
