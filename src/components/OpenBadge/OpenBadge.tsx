import { useOpenNow } from "../../lib/openNow";
import styles from "./OpenBadge.module.css";

/** «Ανοιχτά τώρα · κλείνει 21:00» / «Κλειστά · ανοίγει …». Renders nothing until hydrated. */
function OpenBadge({ className = "" }: { className?: string }) {
  const state = useOpenNow();
  if (!state) return null;
  return (
    <span className={`${styles.badge} ${state.open ? styles.open : styles.closed} ${className}`}>
      <span className={styles.dot} aria-hidden="true" />
      <span>
        <strong>{state.open ? "Ανοιχτά τώρα" : "Κλειστά"}</strong>
        {state.text && ` · ${state.text}`}
      </span>
    </span>
  );
}

export default OpenBadge;
