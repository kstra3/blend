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
          <i className="bi bi-asterisk" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );

  return (
    <div className={styles.ticker} role="presentation">
      <div className={styles.track}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

export default Ticker;
