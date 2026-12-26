import { useEffect, useState } from "react";
import { analyticsEnabled, setConsent, storedConsent } from "../../lib/analytics";
import styles from "./Consent.module.css";

/** Small cookie notice. Shown only when GA4 is configured and no choice is stored. */
function Consent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (analyticsEnabled() && storedConsent() === null) setOpen(true);
  }, []);

  if (!open) return null;

  const choose = (v: "granted" | "denied") => {
    setConsent(v);
    setOpen(false);
  };

  return (
    <div className={styles.consent} role="dialog" aria-live="polite" aria-label="Cookies">
      <p>
        Χρησιμοποιούμε cookies στατιστικών (Google Analytics) για να δούμε τι σας βοηθάει στη
        σελίδα. Τίποτα για διαφημίσεις. <a href="/cookies/">Πολιτική cookies</a>
      </p>
      <div className={styles.buttons}>
        <button type="button" className={styles.no} onClick={() => choose("denied")}>
          Όχι, ευχαριστώ
        </button>
        <button type="button" className={styles.yes} onClick={() => choose("granted")}>
          Εντάξει
        </button>
      </div>
    </div>
  );
}

export default Consent;
