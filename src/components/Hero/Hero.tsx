import { useRef } from "react";
import styles from "./Hero.module.css";
import hero1400 from "../../assets/images/hero-1400.webp";
import hero2400 from "../../assets/images/hero-2400.webp";
import heroMobile828 from "../../assets/images/hero-mobile-828.webp";
import heroMobile1242 from "../../assets/images/hero-mobile-1242.webp";
import { useMotion } from "../../motion/useMotion";

function Hero() {
  const ref = useRef<HTMLElement>(null);

  // The hero stays still on load (it is the LCP image). As the page scrolls,
  // the photo pins (CSS sticky, see .pinned) while the gallery rises from
  // below; the section's own edge cuts the photo where the gallery begins.
  // While it is held, the photo drifts up a touch and pushes in, and a veil
  // in the page colour deepens, so it closes into the page as it is covered.
  useMotion(ref, ({ q, scope, scrub, cleanup }) => {
    const img = q(`.${styles.heroImage}`)[0];
    const veil = q(`.${styles.veil}`)[0];
    if (!img || !veil) return;
    scope.classList.add(styles.pinned);
    cleanup(() => scope.classList.remove(styles.pinned));
    scrub(
      scope,
      (tl) =>
        tl
          .fromTo(img, { yPercent: 0, scale: 1 }, { yPercent: -6, scale: 1.08 }, 0)
          .fromTo(veil, { opacity: 0 }, { opacity: 0.6, ease: "power2.in" }, 0),
      { start: ["top", 0], end: ["bottom", 0], smooth: 0.18 },
    );
  });

  return (
    <section className={styles.hero} id="home" ref={ref}>
      <h1 className="visually-hidden">
        Blend Street Espresso: καφές στο χέρι στη Λαμία, Ταϋγέτου 6
      </h1>
      <div className={styles.stage}>
        <div className={styles.pin}>
          <div className={styles.heroWrapper}>
            <picture>
              <source
                media="(max-width: 767.98px)"
                srcSet={`${heroMobile828} 828w, ${heroMobile1242} 1242w`}
                sizes="100vw"
                width={1242}
                height={1983}
              />
              <img
                src={hero2400}
                srcSet={`${hero1400} 1400w, ${hero2400} 2400w`}
                sizes="100vw"
                width={2400}
                height={1452}
                alt="Ποτήρια καφέ Blend Street Espresso με τη μασκότ, στοιβαγμένα από χέρια"
                className={styles.heroImage}
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </div>
          <div className={styles.veil} aria-hidden="true"></div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
