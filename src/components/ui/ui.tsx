import { business } from "../../data/business";
import { useOpenNow } from "../../hooks/useOpenNow";
import styles from "./ui.module.css";

/** "Ανοιχτά τώρα · κλείνει 21:00". Empty placeholder until mounted. */
export function OpenBadge({ tone = "light" }: { tone?: "light" | "dark" }) {
  const { isOpen, note } = useOpenNow();
  const cls = [
    styles.badge,
    tone === "dark" ? styles.badgeDark : "",
    isOpen === true ? styles.badgeOpen : "",
    isOpen === false ? styles.badgeClosed : "",
    isOpen === null ? styles.badgePending : "",
  ].join(" ");

  return (
    <p className={cls} aria-live="polite">
      <span className={styles.dot} aria-hidden="true" />
      {isOpen === null ? (
        <span>Ωράριο: από 05:00</span>
      ) : (
        <span>
          <strong>{isOpen ? "Ανοιχτά τώρα" : "Κλειστά τώρα"}</strong>
          <span className={styles.badgeNote}> · {note}</span>
        </span>
      )}
    </p>
  );
}

/** The three main actions: directions, menu, delivery. */
export function ActionButtons({
  location,
  variant = "hero",
}: {
  location: string;
  variant?: "hero" | "bar" | "inline";
}) {
  return (
    <div className={`${styles.actions} ${styles[`actions_${variant}`]}`}>
      <a
        className={`${styles.btn} ${styles.btnPrimary}`}
        href={business.directionsUrl}
        target="_blank"
        rel="noopener"
        data-track="directions"
        data-track-loc={location}
      >
        <i className="bi bi-geo-alt-fill" aria-hidden="true" />
        <span>Οδηγίες</span>
        <svg className={styles.btnLeaf} viewBox="-28 -4 56 70" aria-hidden="true" focusable="false">
          <use href="#f-pothos" x="-28" y="-4" width="56" height="70" />
        </svg>
      </a>
      <a
        className={`${styles.btn} ${styles.btnGhost}`}
        href="#menu"
        data-track="menu"
        data-track-loc={location}
      >
        <i className="bi bi-cup-hot" aria-hidden="true" />
        <span>Μενού</span>
      </a>
      <a
        className={`${styles.btn} ${styles.btnWolt}`}
        href={business.woltUrl}
        target="_blank"
        rel="noopener"
        data-track="wolt"
        data-track-loc={location}
      >
        <i className="bi bi-bicycle" aria-hidden="true" />
        <span>
          Delivery<span className={styles.btnSub}> · Wolt</span>
        </span>
      </a>
    </div>
  );
}
