import { Fragment, useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import styles from "./About.module.css";
import { Foliage, PothosStrand, Vine } from "../Foliage/Foliage";
import { business } from "../../data/business";
import logo from "../../assets/logos/mascot-dark.webp";
import kokoi from "../../assets/icons/kokoi-icon.webp";
import bench900 from "../../assets/images/about-bench-900.webp";
import bench600 from "../../assets/images/about-bench-600.webp";
import selfService from "../../assets/images/about-selfservice-640.webp";
import takeaway from "../../assets/images/about-takeaway-600.webp";
import stripChair from "../../assets/images/about-strip-chair-01.webp";
import stripCups from "../../assets/images/about-strip-cups-01.webp";
import stripTable from "../../assets/images/about-strip-table.webp";
import stripCouch from "../../assets/images/about-strip-couch-02.webp";
import stripBar from "../../assets/images/about-strip-coffeemaking-03.webp";

/* ------------------------------------------------------------------ */
/* Content (the story text is unchanged; it is only split into lines)  */
/* ------------------------------------------------------------------ */

const LEAD = ["Good coffee.", "Good energy.", "Good moments."];

// One entry per original line of the story paragraph. [text, highlighted phrase]
const STORY: [string, string][] = [
  ["Blend was born from a simple idea: coffee should fit naturally into everyday life.", "a simple idea"],
  ["A place for a quick espresso on the go, a slow morning coffee, or a moment to pause between everything else.", "a quick espresso on the go"],
  ["We keep things simple — quality coffee, a relaxed atmosphere, and a little bit of character in every cup.", "a little bit of character"],
  ["At Blend, coffee is more than a drink. It’s part of the rhythm of the day.", "the rhythm of the day"],
];

type Photo = { src: string; srcSet?: string; w: number; h: number; alt: string; pos?: string };

const PHOTOS: Photo[] = [
  {
    src: bench600,
    srcSet: `${bench600} 600w, ${bench900} 900w`,
    w: 600,
    h: 800,
    alt: "Πράσινος βελούδινος καναπές και φοίνικας σε γλάστρα δίπλα στον ραβδωτό τοίχο του Blend",
    pos: "70% 50%",
  },
  {
    src: takeaway,
    w: 600,
    h: 800,
    alt: "Η πράσινη πινακίδα Take away του Blend στο πεζοδρόμιο μπροστά στο μαγαζί",
  },
  {
    src: selfService,
    w: 640,
    h: 800,
    alt: "Μεταλλικό τραπέζι στη βεράντα του Blend με το αυτοκόλλητο self service",
  },
];

// The auto-running strip under the story (runs on its own, no tap needed).
const STRIP: { src: string; alt: string }[] = [
  { src: stripChair, alt: "Καφές Blend σε ποτήρι στο χέρι πάνω σε πράσινη καρέκλα της βεράντας" },
  { src: stripCups, alt: "Στοίβες από πράσινα ποτήρια Blend κάτω από τον φωτισμένο ραβδωτό τοίχο" },
  { src: stripTable, alt: "Κίτρινο τραπέζι με καφέ Blend και νερό στη βεράντα" },
  { src: stripCouch, alt: "Πράσινος καναπές και καρέκλες μπροστά στον ραβδωτό τοίχο με το LED" },
  { src: stripBar, alt: "Καφές σερβίρεται σε πράσινα ποτήρια Blend στον πάγκο" },
];

// Fact chips. Checked against src/data/business.ts (hours, address) and the
// coffee menu there (every coffee starts at 2,00 €).
const openFrom = business.hours[0].time.split("–")[0].trim();
const CHIPS = [
  { icon: "bi-sunrise", text: `Δευ–Σάβ από τις ${openFrom}` },
  { icon: "bi-geo-alt", text: `${business.street}, ${business.city}` },
  { icon: "bi-cup-hot", text: "Καφές στο χέρι από 2 €" },
];

/** Splits a line so its highlighted phrase can carry the marker sweep. */
function Line({ text, hl, i }: { text: string; hl: string; i: number }) {
  const at = text.indexOf(hl);
  return (
    <span className={styles.line} data-rv style={{ "--d": `${(i * 0.09).toFixed(2)}s` } as CSSProperties}>
      <span className={styles.lineInner}>
        {at < 0 ? (
          text
        ) : (
          <>
            {text.slice(0, at)}
            <span className={styles.hl}>{hl}</span>
            {text.slice(at + hl.length)}
          </>
        )}
      </span>
    </span>
  );
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  // which photo is in front: what the scroll position says, plus the visitor's taps
  const [scrollStep, setScrollStep] = useState(0);
  const [taps, setTaps] = useState(0);
  const [waving, setWaving] = useState(false);
  const front = (scrollStep + taps) % PHOTOS.length;

  /* Reveal on scroll + scroll-driven fan and photo rotation.
     Nothing here runs on the server; base styles are the finished state. */
  useEffect(() => {
    const section = sectionRef.current;
    const stack = stackRef.current;
    if (!section || !stack) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // pause the plants' sway while the section is off screen
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) section.removeAttribute("data-offscreen");
        else section.setAttribute("data-offscreen", "");
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(section);
    if (reduced) return () => io.disconnect();

    // reveals: arm the hidden state only now, so no-JS shows everything
    section.setAttribute("data-motion", "");
    const items = Array.from(section.querySelectorAll<HTMLElement>("[data-rv]"));
    const rv = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "");
            rv.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.15 },
    );
    items.forEach((el) => rv.observe(el));

    // scroll progress through the section -> fan amount and front photo
    let raf = 0;
    let last = -1;
    const update = () => {
      raf = 0;
      const r = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = clamp((vh - r.top) / (vh + r.height));
      // fan opens as the section climbs to the middle of the screen
      stack.style.setProperty("--fan", clamp((p - 0.04) / 0.3).toFixed(3));
      stack.style.setProperty("--p", p.toFixed(3));
      // the front photo changes twice while the story is read
      const step = p < 0.42 ? 0 : p < 0.6 ? 1 : 2;
      if (step !== last) {
        last = step;
        setScrollStep(step);
      }
    };
    // the strip speeds up with scroll velocity and eases back to its base speed
    const track = section.querySelector<HTMLElement>(`.${styles.track}`);
    const anim = track?.getAnimations?.()[0];
    let lastY = window.scrollY;
    let rate = 1;
    let vRaf = 0;
    const settle = () => {
      rate += (1 - rate) * 0.06;
      if (anim) anim.playbackRate = rate;
      vRaf = Math.abs(rate - 1) > 0.01 ? requestAnimationFrame(settle) : 0;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
      const y = window.scrollY;
      const v = Math.abs(y - lastY);
      lastY = y;
      rate = Math.max(rate, Math.min(6, 1 + v * 0.08));
      if (!vRaf) vRaf = requestAnimationFrame(settle);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      io.disconnect();
      rv.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(vRaf);
      section.removeAttribute("data-motion");
    };
  }, []);

  /* Pointer tilt on the photo stack (fine pointers only). */
  const onTilt = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
    el.style.setProperty("--mx", x.toFixed(3));
    el.style.setProperty("--my", y.toFixed(3));
  }, []);
  const onTiltEnd = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    ["--rx", "--ry", "--mx", "--my"].forEach((k) => el.style.removeProperty(k));
  }, []);

  const wave = () => {
    setWaving(false);
    requestAnimationFrame(() => setWaving(true));
  };

  return (
    <section className={styles.aboutSection} id="about" ref={sectionRef} aria-labelledby="about-title">
      {/* plants: the scroll vine on desktop, a hanging strand on phones */}
      <Vine side="right" />
      <PothosStrand length={150} leaves={5} i={3} tone="mid" className={styles.strand} />
      <Foliage kind="monstera" size={260} i={1} tone="back" sway="slow" rotate={-24} parallax="back" className={styles.leafBack} />
      <Foliage kind="kentia" size={150} i={4} tone="front" sway="med" rotate={14} flip className={styles.leafFront} />

      <div className={styles.grid}>
        {/* ---------- Photo stack ---------- */}
        <div className={styles.media}>
          <div className={styles.stackWrap} onPointerMove={onTilt} onPointerLeave={onTiltEnd}>
            <div className={styles.stack} ref={stackRef} data-rv>
              {PHOTOS.map((ph, k) => {
                const pos = (k - front + PHOTOS.length) % PHOTOS.length;
                return (
                  <figure key={k} className={styles.card} data-pos={pos} aria-hidden={pos !== 0 ? true : undefined}>
                    <img
                      src={ph.src}
                      srcSet={ph.srcSet}
                      sizes={ph.srcSet ? "(max-width: 767.98px) 70vw, 420px" : undefined}
                      width={ph.w}
                      height={ph.h}
                      alt={ph.alt}
                      loading="lazy"
                      decoding="async"
                      style={ph.pos ? { objectPosition: ph.pos } : undefined}
                    />
                  </figure>
                );
              })}
            </div>
            <button
              type="button"
              className={styles.next}
              onClick={() => setTaps((t) => t + 1)}
              aria-label={`Επόμενη φωτογραφία (${front + 1} από ${PHOTOS.length})`}
            >
              <span className={styles.dots} aria-hidden="true">
                {PHOTOS.map((_, k) => (
                  <span key={k} className={styles.dot} data-on={k === front ? "" : undefined} />
                ))}
              </span>
              <i className="bi bi-arrow-right" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* ---------- Story ---------- */}
        <div className={styles.copy}>
          <div className={styles.aboutHeader}>
            <h2 className={styles.aboutTitle} id="about-title" aria-label="Our Story" data-rv>
              <span aria-hidden="true">
                {"Our Story".split(" ").map((w, wi) => (
                  <Fragment key={wi}>
                    <span className={styles.word}>
                      {Array.from(w).map((ch, ci) => (
                        <span key={ci} className={styles.ch} style={{ "--d": `${((wi * 3 + ci) * 0.04).toFixed(2)}s` } as CSSProperties}>
                          {ch}
                        </span>
                      ))}
                    </span>
                    {wi === 0 ? " " : null}
                  </Fragment>
                ))}
              </span>
            </h2>
            <img src={kokoi} alt="" aria-hidden="true" className={styles.kokoiIcon} data-rv width={48} height={48} />
          </div>

          <p className={styles.lead}>
            {LEAD.map((s, k) => (
              <span key={k} className={styles.leadPart} data-rv style={{ "--d": `${(k * 0.12).toFixed(2)}s` } as CSSProperties}>
                {s}
                {k < LEAD.length - 1 ? " " : null}
              </span>
            ))}
          </p>

          <p className={styles.aboutText}>
            {STORY.map(([t, hl], k) => (
              <Fragment key={k}>
                <Line text={t} hl={hl} i={k} />
                {k < STORY.length - 1 ? " " : null}
              </Fragment>
            ))}
          </p>

          <p className={`${styles.aboutText} ${styles.greek}`} lang="el" data-rv>
            Καφές στο χέρι στη Λαμία, στην Ταϋγέτου 6. Ανοιχτά κάθε μέρα από νωρίς το πρωί.
          </p>

          <ul className={styles.chips} lang="el">
            {CHIPS.map((c, k) => (
              <li key={k} className={styles.chip} data-rv style={{ "--d": `${(k * 0.1).toFixed(2)}s` } as CSSProperties}>
                <i className={`bi ${c.icon}`} aria-hidden="true" />
                {c.text}
              </li>
            ))}
          </ul>

          <div className={styles.signoff} data-rv>
            <button
              type="button"
              className={styles.mascotBtn}
              data-wave={waving ? "" : undefined}
              onClick={wave}
              onAnimationEnd={(e) => {
                if (e.target instanceof HTMLImageElement) setWaving(false);
              }}
              aria-label="Η μασκότ του Blend Street Espresso: πάτα για να σε χαιρετήσει"
            >
              <span className={styles.bubble} aria-hidden="true" lang="el">
                Γεια!
              </span>
              <img src={logo} alt="" loading="lazy" width={341} height={414} className={styles.aboutLogo} />
            </button>
            <p className={`${styles.aboutText} ${styles.aboutFooter}`}>{`Brewed for your everyday.`}</p>
          </div>
        </div>
      </div>

      {/* ---------- Auto-running image strip ---------- */}
      <div className={styles.strip} data-rv>
        <ul className={styles.track}>
          {[0, 1].map((copy) =>
            STRIP.map((ph, k) => (
              <li key={`${copy}-${k}`} className={styles.tile} aria-hidden={copy === 1 ? true : undefined} data-copy={copy || undefined}>
                <img src={ph.src} alt={copy === 1 ? "" : ph.alt} width={360} height={480} loading="lazy" decoding="async" />
              </li>
            )),
          )}
        </ul>
      </div>
    </section>
  );
}

export default About;
