import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import styles from "./Footer.module.css";
import { Foliage, PothosStrand } from "../Foliage/Foliage";
import { business } from "../../data/business";
import mascotIcon from "../../assets/logos/mascot-light.webp";
import blendLogo from "../../assets/logos/logo-light.png";

const LINE = ["Brewed", "for", "your", "everyday."];

const SOCIAL = [
  { key: "instagram", label: "Instagram", href: business.instagram, icon: "bi-instagram" },
  { key: "tiktok", label: "TikTok", href: business.tiktok, icon: "bi-tiktok" },
  { key: "facebook", label: "Facebook", href: business.facebook, icon: "bi-facebook" },
  { key: "wolt", label: "Wolt", href: business.wolt, icon: "bi-bag" },
] as const;

/** footfalls of the walk-in (one footprint each) and the beans that hop out of the basket */
const STEPS = [0, 1, 2, 3, 4, 5, 6] as const;
const BEANS = [0, 1, 2] as const;

type Spring = { el: HTMLElement; gain: number; a: number; v: number; target: number };

/**
 * The night shop footer (DESIGN.md footerShelf): a warm LED shelf that switches
 * on as the footer enters, two pothos strands hanging from it and one monstera.
 * The plants lean away from the pointer and swing on scroll speed; the mascot
 * walks in along the bottom LED line, then idles; it waves on hover or tap.
 *
 * Without JS, or with reduced motion, nothing is hidden: the "armed" state
 * that holds things back is only set here, after hydration.
 */
function Footer() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const springs: Spring[] = Array.from(root.querySelectorAll<HTMLElement>("[data-plant]")).map((el) => ({
      el,
      gain: Number(el.dataset.plant) || 1,
      a: 0,
      v: 0,
      target: 0,
    }));

    let raf = 0;
    let inView = false;
    let lastY = window.scrollY;
    let waveTimer = 0;

    const step = () => {
      raf = 0;
      let moving = false;
      for (const s of springs) {
        s.v = (s.v + (s.target - s.a) * 0.05) * 0.9;
        s.a += s.v;
        if (Math.abs(s.v) > 0.004 || Math.abs(s.target - s.a) > 0.01) moving = true;
        s.el.style.transform = `rotate(${s.a.toFixed(3)}deg)`;
      }
      if (moving) raf = requestAnimationFrame(step);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    const gust = (amount: number, alternate = false) => {
      springs.forEach((s, i) => {
        s.v += amount * s.gain * (alternate && i % 2 ? -1 : 1);
      });
      kick();
    };

    root.dataset.armed = "";

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) {
          root.dataset.lit = "";
          delete root.dataset.offscreen;
          gust(0.9, true);
        } else {
          root.dataset.offscreen = "";
        }
      },
      { threshold: 0.12 },
    );
    io.observe(root);

    // scroll speed swings the plants, like air moving past the shelf
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (!inView) return;
      gust(Math.max(-1.2, Math.min(1.2, dy * 0.035)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    // the pointer brushes the leaves aside
    const onMove = (e: PointerEvent) => {
      for (const s of springs) {
        const r = s.el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const near = e.clientY > r.top - 40 && e.clientY < r.bottom + 60;
        const w = Math.max(0, 1 - Math.abs(dx) / 240) * (near ? 1 : 0.25);
        s.target = Math.sign(dx) * w * 7 * s.gain;
      }
      kick();
    };
    const onLeave = () => {
      for (const s of springs) s.target = 0;
      kick();
    };

    // social pills: magnetic pull, and a small rustle as you arrive
    const pills = Array.from(root.querySelectorAll<HTMLElement>("[data-pill]"));
    const pillMove = (e: PointerEvent) => {
      const el = e.currentTarget as HTMLElement;
      const r = el.getBoundingClientRect();
      const x = Math.max(-8, Math.min(8, (e.clientX - r.left - r.width / 2) * 0.22));
      const y = Math.max(-6, Math.min(6, (e.clientY - r.top - r.height / 2) * 0.3));
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    };
    const pillEnter = () => gust(0.7, true);
    const pillLeave = (e: PointerEvent) => {
      (e.currentTarget as HTMLElement).style.transform = "";
    };

    // the mascot waves on tap (hover is pure CSS)
    const mascot = root.querySelector<HTMLElement>("[data-mascot]");
    const wave = () => {
      if (!mascot) return;
      mascot.dataset.wave = "";
      window.clearTimeout(waveTimer);
      waveTimer = window.setTimeout(() => delete mascot.dataset.wave, 1400);
      gust(0.8, true);
    };

    // easter egg: five taps on the logo or the mascot release a burst of leaves
    const eggs = Array.from(root.querySelectorAll<HTMLElement>("[data-egg]"));
    let taps = 0;
    let tapTimer = 0;
    const burst = (from: HTMLElement) => {
      const fr = from.getBoundingClientRect();
      const rr = root.getBoundingClientRect();
      const cx = fr.left + fr.width / 2 - rr.left;
      const cy = fr.top + fr.height / 2 - rr.top;
      const count = 14;
      for (let k = 0; k < count; k++) {
        const leaf = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        leaf.setAttribute("viewBox", "-28 -4 56 70");
        leaf.setAttribute("aria-hidden", "true");
        leaf.classList.add(styles.burstLeaf);
        leaf.innerHTML = '<use href="#f-pothos"/>';
        leaf.style.left = `${cx}px`;
        leaf.style.top = `${cy}px`;
        root.appendChild(leaf);
        const ang = (-90 + (k - (count - 1) / 2) * 13) * (Math.PI / 180);
        const dist = 110 + ((k * 37) % 90);
        const x = Math.cos(ang) * dist;
        const y = Math.sin(ang) * dist;
        const spin = (k % 2 ? 1 : -1) * (160 + ((k * 53) % 200));
        const anim = leaf.animate(
          [
            { transform: "translate(-50%, -50%) scale(0.3) rotate(0deg)", opacity: 0 },
            { transform: `translate(calc(-50% + ${x * 0.7}px), calc(-50% + ${y * 0.7}px)) scale(1) rotate(${spin * 0.5}deg)`, opacity: 1, offset: 0.35 },
            { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y + 160}px)) scale(0.9) rotate(${spin}deg)`, opacity: 0 },
          ],
          { duration: 1500 + ((k * 71) % 500), easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" },
        );
        anim.onfinish = () => leaf.remove();
      }
      gust(1.6, true);
    };
    const onEgg = (e: PointerEvent) => {
      taps += 1;
      window.clearTimeout(tapTimer);
      tapTimer = window.setTimeout(() => (taps = 0), 1600);
      if (taps >= 5) {
        taps = 0;
        burst(e.currentTarget as HTMLElement);
      }
    };
    eggs.forEach((el) => el.addEventListener("pointerdown", onEgg));

    if (fine) {
      root.addEventListener("pointermove", onMove);
      root.addEventListener("pointerleave", onLeave);
      pills.forEach((p) => {
        p.addEventListener("pointermove", pillMove);
        p.addEventListener("pointerenter", pillEnter);
        p.addEventListener("pointerleave", pillLeave);
      });
    }
    mascot?.addEventListener("pointerdown", wave);

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      pills.forEach((p) => {
        p.removeEventListener("pointermove", pillMove);
        p.removeEventListener("pointerenter", pillEnter);
        p.removeEventListener("pointerleave", pillLeave);
        p.style.transform = "";
      });
      mascot?.removeEventListener("pointerdown", wave);
      eggs.forEach((el) => el.removeEventListener("pointerdown", onEgg));
      window.clearTimeout(tapTimer);
      root.querySelectorAll(`.${styles.burstLeaf}`).forEach((n) => n.remove());
      window.clearTimeout(waveTimer);
      cancelAnimationFrame(raf);
      for (const s of springs) s.el.style.transform = "";
      delete root.dataset.armed;
      delete root.dataset.lit;
      delete root.dataset.offscreen;
    };
  }, []);

  return (
    <footer className={styles.footer} ref={ref}>
      {/* the shelf: a warm LED line the pothos hangs from */}
      <div className={styles.shelf} aria-hidden="true">
        <span className={styles.shelfGlow} />
        <span className={styles.shelfLine} />
      </div>

      <div className={`${styles.plant} ${styles.strandA}`} data-plant="1" aria-hidden="true">
        <PothosStrand length={210} leaves={6} i={2} dark tone="front" sway="slow" className={styles.plantArt} />
      </div>
      <div className={`${styles.plant} ${styles.strandB}`} data-plant="1.2" aria-hidden="true">
        <PothosStrand length={130} leaves={4} i={5} dark tone="mid" sway="med" className={styles.plantArt} />
      </div>
      <div className={`${styles.plant} ${styles.monstera}`} data-plant="0.45" aria-hidden="true">
        <Foliage kind="monstera" size={230} i={3} dark tone="back" rotate={-150} sway="slow" className={styles.plantArt} />
      </div>

      <div className={styles.inner}>
        <p className={styles.line}>
          {LINE.map((word, k) => (
            <Fragment key={word}>
              <span className={styles.wordMask}>
                <span className={k === LINE.length - 1 ? `${styles.word} ${styles.wordLit}` : styles.word} style={{ "--k": k } as CSSProperties}>
                  {word}
                </span>
              </span>
              {k < LINE.length - 1 ? " " : null}
            </Fragment>
          ))}
        </p>

        <div className={styles.grid}>
          <div className={`${styles.col} ${styles.brand}`}>
            <img
              src={blendLogo}
              alt="Blend Street Espresso"
              className={styles.logo}
              data-egg=""
              loading="lazy"
              width={886}
              height={305}
            />
            <p className={styles.tag}>Street espresso · Λαμία</p>
          </div>

          <div className={`${styles.col} ${styles.visit}`}>
            <p className={styles.label}>Βρες μας</p>
            <a href={business.mapsUrl} target="_blank" rel="noopener noreferrer" className={styles.infoLink}>
              <i className="bi bi-geo-alt" aria-hidden="true" />
              {business.street}, {business.city}
            </a>
            <a href={business.phoneHref} className={styles.infoLink}>
              <i className="bi bi-telephone" aria-hidden="true" />
              {business.phoneDisplay}
            </a>
            <dl className={styles.hours}>
              {business.hours.map((h) => (
                <div key={h.label} className={styles.hoursRow}>
                  <dt>{h.label}</dt>
                  <dd>{h.time}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className={`${styles.col} ${styles.follow}`}>
            <p className={styles.label}>Ακολούθησε & παράγγειλε</p>
            <ul className={styles.pills}>
              {SOCIAL.map((s, k) => (
                <li key={s.key} className={styles.pillItem} style={{ "--k": k } as CSSProperties}>
                  <a
                    href={s.href}
                    data-track={s.key}
                    data-track-loc="footer"
                    data-pill=""
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.pill}
                  >
                    <i className={`bi ${s.icon}`} aria-hidden="true" />
                    <span>{s.label}</span>
                    <svg className={styles.pillLeaf} viewBox="-28 -4 56 70" aria-hidden="true" focusable="false">
                      <use href="#f-pothos" />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* the mascot walks in along the LED line, leaves soft footprints, then idles */}
        <div className={styles.counter} aria-hidden="true">
          {STEPS.map((k) => (
            <span key={k} className={styles.print} style={{ "--k": k } as CSSProperties} />
          ))}
          <div className={styles.walker}>
            <span className={styles.shadow} />
            <div className={styles.peek} data-mascot="" data-egg="">
              <div className={styles.bob}>
                <img src={mascotIcon} alt="" className={styles.mascot} loading="lazy" width={290} height={352} />
                {BEANS.map((k) => (
                  <svg key={k} className={styles.bean} style={{ "--k": k } as CSSProperties} viewBox="0 0 10 14" focusable="false">
                    <ellipse cx="5" cy="7" rx="4.4" ry="6.2" />
                    <path d="M5 1.4c-1.6 2.2 1.6 3.4 0 5.6s1.6 3.4 0 5.6" />
                  </svg>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.bottom}>
        <div className={styles.bottomLed} aria-hidden="true">
          <span className={styles.bottomGlow} />
          <span className={styles.bottomLine} />
        </div>
        <p className={styles.small}>© 2026 Blend Street Espresso. All rights reserved.</p>
        <nav aria-label="Χρήσιμοι σύνδεσμοι">
          <ul className={styles.legal}>
            <li><a href="/kafes-lamia/">Καφές στη Λαμία</a></li>
            <li><a href="/privacy/">Απόρρητο</a></li>
            <li><a href="/cookies/">Cookies</a></li>
            <li><a href="/terms/">Όροι χρήσης</a></li>
          </ul>
        </nav>
        <p className={styles.small}>
          By{" "}
          <a href="https://avrionlabs.gr" target="_blank" rel="noopener noreferrer" className={styles.credit}>
            avrionlabs.gr
          </a>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
