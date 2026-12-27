import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import blendLogo from "../../assets/logos/logo-dark.png";
import blendLogoMobile from "../../assets/logos/logo-mobile.png";
import { Foliage, PothosStrand } from "../Foliage/Foliage";
import { business } from "../../data/business";
import OpenBadge from "../OpenBadge/OpenBadge";
import { useLeafPhysics } from "./leafPhysics";
import styles from "./Navbar.module.css";

type NavItem = { id: string; label: string; el: string; track?: string };

const LINKS: NavItem[] = [
  { id: "about", label: "Our Story", el: "Η ιστορία μας" },
  { id: "menu", label: "Our Menu", el: "Ο κατάλογος", track: "menu" },
  { id: "visit", label: "Visit Us", el: "Πού θα μας βρείτε" },
];
const SECTIONS = ["home", ...LINKS.map((l) => l.id)];
const PANEL_ID = "nav-panel";
const DESKTOP = "(min-width: 992px)";
const DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `${business.name}, ${business.street}, ${business.postalCode} ${business.city}`,
)}`;

/* Small line icons for the menu card (24px grid, stroke = currentColor). */
const ICONS = {
  pin: "M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  bag: "M5.5 8h13l-1 12.5h-11L5.5 8Zm3.5 0V6.5a3 3 0 0 1 6 0V8",
  phone:
    "M6.6 3.5h2.7l1.4 4-2 1.3a11 11 0 0 0 6.5 6.5l1.3-2 4 1.4v2.7a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z",
  arrow: "M7 17 17 7M9 7h8v8",
};
function Icon({ d }: { d: string }) {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
const SOCIALS = [
  {
    key: "instagram",
    label: "Instagram",
    href: business.instagram,
    svg: (
      <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" focusable="false" aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    key: "tiktok",
    label: "TikTok",
    href: business.tiktok,
    svg: (
      <svg className={styles.icon} viewBox="0 0 24 24" fill="currentColor" focusable="false" aria-hidden="true">
        <path d="M16.6 3h-3.1v12.2a2.7 2.7 0 1 1-2.7-2.7c.3 0 .6 0 .8.1V9.4a5.9 5.9 0 1 0 5 5.8V9.1a7.6 7.6 0 0 0 4.4 1.4V7.4a4.5 4.5 0 0 1-4.4-4.4Z" />
      </svg>
    ),
  },
  {
    key: "facebook",
    label: "Facebook",
    href: business.facebook,
    svg: (
      <svg className={styles.icon} viewBox="0 0 24 24" fill="currentColor" focusable="false" aria-hidden="true">
        <path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z" />
      </svg>
    ),
  },
];

/** The little pothos leaf that unfurls at the end of a link's underline. */
function LeafTick() {
  return (
    <svg className={styles.tick} viewBox="-28 -4 56 70" focusable="false" aria-hidden="true">
      <use href="#f-pothos" />
    </svg>
  );
}

function Navbar() {
  const headerRef = useRef<HTMLElement>(null);
  const togglerRef = useRef<HTMLAnchorElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const [ready, setReady] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  const kick = useLeafPhysics(headerRef);
  const openRef = useRef(open);
  openRef.current = open;
  // opened with Enter/Space: focus the first link; opened by tap: focus the dialog itself (no ring)
  const openedByKey = useRef(false);

  // The logo answers like the footer one: hover or tap gives it a small wave
  // and rustles the canopy; five quick taps release a burst of pothos leaves.
  useEffect(() => {
    const brand = brandRef.current;
    const host = headerRef.current;
    if (!brand || !host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let waveTimer = 0;
    let tapTimer = 0;
    let taps = 0;
    const wave = () => {
      delete brand.dataset.wave;
      // restart the keyframes on a fresh frame
      requestAnimationFrame(() => {
        brand.dataset.wave = "";
      });
      window.clearTimeout(waveTimer);
      waveTimer = window.setTimeout(() => delete brand.dataset.wave, 1000);
      kick.current(1.4);
    };
    const burst = () => {
      const br = brand.getBoundingClientRect();
      const hr = host.getBoundingClientRect();
      const cx = br.left + br.width * 0.3 - hr.left;
      const cy = br.top + br.height / 2 - hr.top;
      const count = 10;
      for (let k = 0; k < count; k++) {
        const leaf = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        leaf.setAttribute("viewBox", "-28 -4 56 70");
        leaf.setAttribute("aria-hidden", "true");
        leaf.classList.add(styles.burstLeaf);
        leaf.innerHTML = '<use href="#f-pothos"/>';
        leaf.style.left = `${cx}px`;
        leaf.style.top = `${cy}px`;
        host.appendChild(leaf);
        // fan out downwards and to the right, away from the screen edge
        const ang = (20 + k * 14) * (Math.PI / 180);
        const dist = 70 + ((k * 37) % 70);
        const x = Math.cos(ang) * dist;
        const y = Math.sin(ang) * dist;
        const spin = (k % 2 ? 1 : -1) * (140 + ((k * 53) % 180));
        const anim = leaf.animate(
          [
            { transform: "translate(-50%, -50%) scale(0.3) rotate(0deg)", opacity: 0 },
            { transform: `translate(calc(-50% + ${x * 0.7}px), calc(-50% + ${y * 0.7}px)) scale(1) rotate(${spin * 0.5}deg)`, opacity: 1, offset: 0.35 },
            { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y + 120}px)) scale(0.85) rotate(${spin}deg)`, opacity: 0 },
          ],
          { duration: 1300 + ((k * 71) % 400), easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" },
        );
        anim.onfinish = () => leaf.remove();
      }
      kick.current(2.2);
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") wave();
    };
    const onDown = () => {
      wave();
      taps += 1;
      window.clearTimeout(tapTimer);
      tapTimer = window.setTimeout(() => (taps = 0), 1600);
      if (taps >= 5) {
        taps = 0;
        burst();
      }
    };
    brand.addEventListener("pointerenter", onEnter);
    brand.addEventListener("pointerdown", onDown);
    return () => {
      brand.removeEventListener("pointerenter", onEnter);
      brand.removeEventListener("pointerdown", onDown);
      window.clearTimeout(waveTimer);
      window.clearTimeout(tapTimer);
      delete brand.dataset.wave;
      host.querySelectorAll(`.${styles.burstLeaf}`).forEach((n) => n.remove());
    };
  }, [kick]);

  // JS is here: switch from the static (no-JS) header to the fixed, condensing one.
  useEffect(() => {
    setReady(true);
    const html = document.documentElement;
    const prev = html.style.scrollPaddingTop;
    html.style.scrollPaddingTop = "76px";
    return () => {
      html.style.scrollPaddingTop = prev;
    };
  }, []);

  // Condense on scroll, tuck away while reading downwards, come back on the way up.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lastY = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const dy = y - lastY;
      setScrolled(y > 24);
      if (!reduce && !openRef.current) {
        const focusInside = headerRef.current?.contains(document.activeElement) ?? false;
        if (y < 420 || dy < -6) setHidden(false);
        else if (dy > 6 && !focusInside) setHidden(true);
      }
      // scroll velocity rustles the leaves (the only input on phones)
      if (Math.abs(dy) > 1) kick.current(dy * 0.035);
      lastY = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [kick]);

  // Highlight the section in view.
  useEffect(() => {
    const els = SECTIONS.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (!els.length || !("IntersectionObserver" in window)) return;
    const visible = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        const current = [...SECTIONS].reverse().find((id) => visible.has(id)) ?? "";
        setActive(current === "home" ? "" : current);
      },
      { rootMargin: "-38% 0px -58% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const closeMenu = useCallback((returnFocus: boolean) => {
    setOpen(false);
    document.documentElement.style.overflow = "";
    if (returnFocus) togglerRef.current?.focus();
  }, []);

  // Mobile menu: focus trap, Esc, scroll lock, close when the screen grows to desktop.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    setHidden(false);

    if (openedByKey.current) panelRef.current?.querySelector<HTMLElement>("a[href]")?.focus({ preventScroll: true });
    else panelRef.current?.focus({ preventScroll: true });

    const focusables = () =>
      Array.from(headerRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []).filter(
        (el) => el.getClientRects().length > 0,
      );

    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu(true);
        return;
      }
      if (e.key !== "Tab") return;
      const list = focusables();
      if (!list.length) return;
      const firstEl = list[0];
      const lastEl = list[list.length - 1];
      const current = document.activeElement as HTMLElement | null;
      const inside = headerRef.current?.contains(current) ?? false;
      if (e.shiftKey && (current === firstEl || !inside)) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && (current === lastEl || !inside)) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    const mq = window.matchMedia(DESKTOP);
    const onMq = () => {
      if (mq.matches) closeMenu(false);
    };

    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
      html.style.overflow = "";
    };
  }, [open, closeMenu]);

  const onToggle = (e: MouseEvent<HTMLAnchorElement>) => {
    // without JS this is a plain link to #nav-panel (opened by :target)
    e.preventDefault();
    if (open) closeMenu(false);
    else {
      openedByKey.current = e.detail === 0;
      setOpen(true);
      kick.current(2.2);
    }
  };
  const onTogglerKey = (e: KeyboardEvent<HTMLAnchorElement>) => {
    if (e.key === " ") {
      e.preventDefault();
      e.currentTarget.click();
    }
  };
  const onPanelLink = () => {
    if (open) closeMenu(false);
  };
  const rustle = (k: number) => () => kick.current(k % 2 === 0 ? 1.1 : -1.1);
  const panelTab = ready && !open ? -1 : undefined;

  return (
    <header
      ref={headerRef}
      className={styles.header}
      data-ready={ready || undefined}
      data-scrolled={scrolled || undefined}
      data-hidden={hidden || undefined}
      data-open={open || undefined}
    >
      <div className={styles.glass} aria-hidden="true" />

      {/* The canopy: hanging pothos and a monstera leaf that answer the pointer and the scroll */}
      <div className={styles.canopy} aria-hidden="true">
        <span className={`${styles.hang} ${styles.hangA}`}>
          <span className={styles.swing} data-leaf>
            <PothosStrand length={118} leaves={5} i={1} tone="mid" sway="slow" className={styles.strand} />
          </span>
        </span>
        <span className={`${styles.hang} ${styles.hangB}`}>
          <span className={styles.swing} data-leaf>
            <Foliage kind="monstera" size={72} i={2} tone="back" rotate={6} sway="slow" className={styles.mono} />
          </span>
        </span>
        <span className={`${styles.hang} ${styles.hangC}`}>
          <span className={styles.swing} data-leaf>
            <PothosStrand length={70} leaves={3} i={3} tone="front" sway="slow" className={styles.strand} />
          </span>
        </span>
      </div>

      <nav className={styles.bar} aria-label="Κύρια πλοήγηση">
        <a href="#home" className={styles.brand} ref={brandRef}>
          <picture>
            <source media="(max-width: 767.98px)" srcSet={blendLogoMobile} />
            <img src={blendLogo} alt="Blend - Street Espresso" className={styles.logo} />
          </picture>
        </a>

        <ul lang="en" className={styles.links}>
          {LINKS.map((l, k) => (
            <li key={l.id}>
              <a
                className={styles.link}
                href={`#${l.id}`}
                aria-current={active === l.id ? "location" : undefined}
                data-track={l.track}
                data-track-loc={l.track ? "nav" : undefined}
                onPointerEnter={rustle(k)}
                onFocus={rustle(k)}
              >
                <span className={styles.linkText}>{l.label}</span>
                <span className={styles.stem} aria-hidden="true" />
                <LeafTick />
              </a>
            </li>
          ))}
        </ul>

        <a
          ref={togglerRef}
          href={`#${PANEL_ID}`}
          className={styles.toggler}
          role={ready ? "button" : undefined}
          aria-controls={PANEL_ID}
          aria-expanded={ready ? open : undefined}
          aria-label={open ? "Κλείσιμο μενού" : "Μενού πλοήγησης"}
          onClick={onToggle}
          onKeyDown={onTogglerKey}
        >
          <span className={styles.bar1} aria-hidden="true" />
          <span className={styles.bar2} aria-hidden="true" />
          <span className={styles.bar3} aria-hidden="true" />
        </a>
      </nav>

      {/* Mobile menu. Without JS it opens with :target; with JS it is a modal dialog. */}
      <div
        id={PANEL_ID}
        ref={panelRef}
        className={styles.panel}
        role={ready ? "dialog" : undefined}
        aria-modal={ready ? true : undefined}
        aria-label="Μενού πλοήγησης"
        aria-hidden={ready && !open ? true : undefined}
        tabIndex={ready ? -1 : undefined}
      >
        <div className={styles.panelLeaves} aria-hidden="true">
          <span className={`${styles.sweep} ${styles.sweepBack}`}>
            <Foliage kind="kentia" size={190} i={5} tone="back" rotate={-24} sway="slow" />
          </span>
          <span className={`${styles.sweep} ${styles.sweepKentia}`}>
            <Foliage kind="kentia" size={230} i={4} tone="mid" rotate={-6} sway="slow" />
          </span>
          <span className={`${styles.sweep} ${styles.sweepMonstera}`}>
            <Foliage kind="monstera" size={110} i={6} tone="front" rotate={-12} flip sway="slow" />
          </span>
        </div>

        <p className={styles.panelEyebrow} aria-hidden="true" style={{ "--k": 0 } as CSSProperties}>
          <span>Street Espresso</span>
          <span>{business.city}</span>
        </p>

        <ul lang="en" className={styles.panelLinks}>
          {LINKS.map((l, k) => (
            <li key={l.id} style={{ "--k": k } as CSSProperties}>
              <a
                className={styles.panelLink}
                href={`#${l.id}`}
                aria-current={active === l.id ? "location" : undefined}
                data-track={l.track}
                data-track-loc={l.track ? "nav" : undefined}
                onClick={onPanelLink}
                tabIndex={panelTab}
              >
                <span className={styles.panelNum} aria-hidden="true">
                  {String(k + 1).padStart(2, "0")}
                </span>
                <span className={styles.panelText}>
                  <span className={styles.panelMask}>
                    <span className={styles.panelLabel}>{l.label}</span>
                  </span>
                  <span className={styles.panelSub} lang="el">
                    {l.el}
                  </span>
                </span>
                <svg className={styles.panelLeaf} viewBox="-28 -4 56 70" focusable="false" aria-hidden="true">
                  <use href="#f-pothos" />
                </svg>
              </a>
            </li>
          ))}
        </ul>

        <div className={styles.panelCard} lang="el" style={{ "--k": LINKS.length } as CSSProperties}>
          <div className={styles.cardTop}>
            <OpenBadge className={styles.cardBadge} />
            <p className={styles.cardAddr}>
              {business.street}, {business.city}
            </p>
          </div>
          <dl className={styles.cardHours}>
            {business.hours.map((h) => (
              <div key={h.label}>
                <dt>{h.label}</dt>
                <dd>{h.time}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.cardActions}>
            <a
              className={`${styles.cardBtn} ${styles.cardPrimary}`}
              href={DIRECTIONS}
              target="_blank"
              rel="noopener"
              data-track="directions"
              data-track-loc="nav"
              tabIndex={panelTab}
            >
              <Icon d={ICONS.pin} />
              Οδηγίες
            </a>
            <a
              className={styles.cardBtn}
              href={business.wolt}
              target="_blank"
              rel="noopener"
              data-track="wolt"
              data-track-loc="nav"
              tabIndex={panelTab}
            >
              <Icon d={ICONS.bag} />
              Wolt
              <Icon d={ICONS.arrow} />
            </a>
          </div>
          <div className={styles.cardRow}>
            <a className={styles.cardPhone} href={business.phoneHref} data-track="phone" data-track-loc="nav" tabIndex={panelTab}>
              <Icon d={ICONS.phone} />
              {business.phoneDisplay}
            </a>
            <ul className={styles.cardSocial}>
              {SOCIALS.map((s) => (
                <li key={s.key}>
                  <a
                    className={styles.socialBtn}
                    href={s.href}
                    target="_blank"
                    rel="noopener"
                    aria-label={s.label}
                    data-track={s.key}
                    data-track-loc="nav"
                    tabIndex={panelTab}
                  >
                    {s.svg}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
