import { useEffect, useState } from "react";
import { ActionButtons } from "../ui/ui";
import styles from "./StickyBar.module.css";

/**
 * Mobile-only bottom bar with the three main actions. Appears once the
 * hero buttons have scrolled out of view, hides again near the footer.
 */
function StickyBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const nearEnd = window.innerHeight + y > document.documentElement.scrollHeight - 260;
      setVisible(y > window.innerHeight * 0.75 && !nearEnd);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className={`${styles.bar} ${visible ? styles.visible : ""}`} aria-hidden={!visible}>
      <div className={styles.inner} inert={!visible}>
        <ActionButtons location="sticky_bar" variant="bar" />
      </div>
    </div>
  );
}

export default StickyBar;
