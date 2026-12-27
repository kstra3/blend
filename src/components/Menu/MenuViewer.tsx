import { useEffect, useId, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import styles from "./MenuViewer.module.css";

export type MenuCard = {
  src: string;
  full: string;
  fullWidth: number;
  fullHeight: number;
  alt: string;
  name: string;
};

/**
 * Full-screen menu viewer. A native modal <dialog>: the rest of the page is
 * inert while it is open (focus stays inside), Esc closes it, and the page
 * behind does not scroll. The picture sits in a scroll container: it opens
 * fitted to the screen, a tap or the zoom button shows it large enough to
 * read and pan, and native pinch-zoom is left on.
 */
function MenuViewer({
  card,
  onClose,
  restoreFocus,
}: {
  card: MenuCard | null;
  onClose: () => void;
  /** called once the dialog has closed (the page is interactive again) */
  restoreFocus: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<{ x: number; y: number } | null>(null);
  // zoom belongs to one opening: a new card (or reopening) starts fitted
  const [zoom, setZoom] = useState<{ card: MenuCard | null; on: boolean }>({ card: null, on: false });
  const zoomed = zoom.on && zoom.card === card;
  const setZoomed = (fn: (z: boolean) => boolean) => setZoom({ card, on: fn(zoomed) });
  const close = () => {
    setZoom({ card: null, on: false });
    onClose();
  };
  const restoreRef = useRef(restoreFocus);
  useEffect(() => {
    restoreRef.current = restoreFocus;
  });
  const titleId = useId();
  const isOpen = card !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!isOpen) {
      if (dialog.open) {
        dialog.close();
        restoreRef.current();
      }
      return;
    }
    if (!dialog.open) dialog.showModal();
    closeRef.current?.focus();
    // lock the page behind (the dialog's own scroller keeps scrolling)
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = prev;
    };
  }, [isOpen, card]);

  // keep the tapped point under the finger when zooming in
  useLayoutEffect(() => {
    const el = scrollRef.current;
    const p = pendingFocus.current;
    pendingFocus.current = null;
    if (!el) return;
    if (!zoomed || !p) {
      el.scrollTo(0, 0);
      return;
    }
    el.scrollTo(p.x * el.scrollWidth - el.clientWidth / 2, p.y * el.scrollHeight - el.clientHeight / 2);
  }, [zoomed]);

  const toggleAt = (e: MouseEvent<HTMLImageElement>) => {
    if (!zoomed) {
      const r = e.currentTarget.getBoundingClientRect();
      pendingFocus.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    }
    setZoomed((z) => !z);
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.viewer}
      aria-labelledby={titleId}
      // Esc fires cancel; let React state drive the close so focus returns to the card
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={() => {
        if (isOpen) close();
      }}
      // the modal already makes the page inert; this also keeps Tab from
      // leaving for the browser's own toolbar, so focus cycles in the viewer
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const items = Array.from(
          e.currentTarget.querySelectorAll<HTMLElement>('button, [tabindex="0"]'),
        );
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || !e.currentTarget.contains(active))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }}
    >
      {card && (
        <>
          <div className={styles.bar}>
            <p className={styles.title} id={titleId}>
              {card.name}
            </p>
            <button
              type="button"
              className={styles.barButton}
              aria-pressed={zoomed}
              onClick={() => {
                // enlarge around the top of the card, where the list starts
                if (!zoomed) pendingFocus.current = { x: 0.5, y: 0.3 };
                setZoomed((z) => !z);
              }}
            >
              <i className={`bi ${zoomed ? "bi-zoom-out" : "bi-zoom-in"}`} aria-hidden="true"></i>
              <span>Μεγέθυνση</span>
            </button>
            <button ref={closeRef} type="button" className={styles.barButton} onClick={close}>
              <i className="bi bi-x-lg" aria-hidden="true"></i>
              <span>Κλείσιμο</span>
            </button>
          </div>
          <div
            ref={scrollRef}
            className={`${styles.scroller} ${zoomed ? styles.isZoomed : ""}`}
            tabIndex={0}
            role="group"
            aria-label={`${card.name}: σύρετε ή τσιμπήστε για μεγέθυνση`}
            onClick={(e) => {
              // a tap on the empty area around the picture closes, like a lightbox
              if (e.target === e.currentTarget) close();
            }}
          >
            <img
              src={card.full}
              alt={card.alt}
              width={card.fullWidth}
              height={card.fullHeight}
              decoding="async"
              className={styles.image}
              style={{ backgroundImage: `url(${card.src})`, ["--natural" as string]: `${card.fullWidth}px` }}
              onClick={toggleAt}
            />
          </div>
        </>
      )}
    </dialog>
  );
}

export default MenuViewer;
