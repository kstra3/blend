import type { CSSProperties } from "react";
import monstera from "../../shared/monstera.svg";
import { business } from "../../data/business";
import { useOpenNow } from "../../hooks/useOpenNow";
import styles from "./ui.module.css";

/** A monstera leaf that sways from its stem. Decorative only. */
export function Leaf({
  className = "",
  width = 140,
  rotate = 0,
  duration = 7,
  delay = 0,
  style,
}: {
  className?: string;
  width?: number;
  rotate?: number;
  duration?: number;
  delay?: number;
  style?: CSSProperties;
}) {
  return (
    <img
      src={monstera}
      alt=""
      aria-hidden="true"
      width={200}
      height={250}
      loading="lazy"
      decoding="async"
      className={`${styles.leaf} ${className}`}
      style={
        {
          "--w": `${width}px`,
          "--r": `${rotate}deg`,
          "--t": `${duration}s`,
          "--d": `${-delay}s`,
          ...style,
        } as CSSProperties
      }
    />
  );
}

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
