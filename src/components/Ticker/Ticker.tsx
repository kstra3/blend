import styles from "./Ticker.module.css";

const words = [
  "Grab. Sip. Go.",
  "Freddo 2 €",
  "Espresso",
  "Ανοιχτά από 05:00",
  "Ταϋγέτου 6, Λαμία",
  "Μπαγκέτες & κρουασάν",
  "Take away",
];

/** Slow brand ticker. Pauses on hover and stops with reduced motion. */
function Ticker() {
  const row = (hidden: boolean) => (
    <ul className={styles.row} aria-hidden={hidden || undefined}>
      {words.map((w) => (
        <li key={w}>
          <span>{w}</span>
          <svg className={styles.sep} viewBox="-28 -4 56 70" aria-hidden="true" focusable="false">
            <use href="#f-pothos" x="-28" y="-4" width="56" height="70" />
          </svg>
        </li>
      ))}
    </ul>
  );

  return (
    <div className={styles.ticker} role="presentation">
      <span className={styles.valance} aria-hidden="true" />
      <div className={styles.track}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

export default Ticker;
