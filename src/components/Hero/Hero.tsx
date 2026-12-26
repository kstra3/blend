import { useRef } from "react";
import styles from "./Hero.module.css";
import hero1400 from "../../assets/images/hero-1400.webp";
import hero2400 from "../../assets/images/hero-2400.webp";
import heroMobile828 from "../../assets/images/hero-mobile-828.webp";
import heroMobile1242 from "../../assets/images/hero-mobile-1242.webp";
import { useMotion } from "../../motion/useMotion";

function Hero() {
  const ref = useRef<HTMLElement>(null);

  // The hero stays still on load (it is the LCP image). As it scrolls away,
  // the photo slides up a little faster than the page and a shutter in the
  // page colour rises from its lower edge, so it closes as the gallery arrives.
  useMotion(ref, ({ q, scope, scrub }) => {
    const img = q(`.${styles.heroImage}`)[0];
    const shutter = q(`.${styles.shutter}`)[0];
    if (!img || !shutter) return;
    scrub(
      scope,
      (tl) =>
        tl
          .fromTo(img, { yPercent: 0, scale: 1 }, { yPercent: -10, scale: 1.06 }, 0)
          .fromTo(shutter, { scaleY: 0 }, { scaleY: 0.5 }, 0),
      { start: ["top", 0], end: ["bottom", 0], smooth: 0.18 },
    );
  });

  return (
    <section className={styles.hero} id="home" ref={ref}>
      <h1 className="visually-hidden">
        Blend Street Espresso: καφές στο χέρι στη Λαμία, Ταϋγέτου 6
      </h1>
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
      <div className={styles.shutter} aria-hidden="true"></div>
    </section>
  );
}

export default Hero;
