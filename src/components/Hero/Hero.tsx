import styles from "./Hero.module.css";
import heroMobile828 from "../../assets/images/hero-mobile-828.webp";
import heroMobile1242 from "../../assets/images/hero-mobile-1242.webp";
import { business } from "../../data/business";
import { ActionButtons, Leaf, OpenBadge } from "../ui/ui";

function Hero() {
  return (
    <section className={styles.hero} id="home">
      {/* The shop, abstracted: ribbed white wall, warm LED wash, sage tile counter */}
      <div className={styles.wall} aria-hidden="true">
        <span className={styles.ledLine} />
        <span className={styles.counter} />
      </div>

      {/* Black globe pendants, like the ones over the counter */}
      <div className={styles.pendants} aria-hidden="true">
        <span style={{ ["--h" as string]: "18vh", ["--s" as string]: "46px" }} />
        <span style={{ ["--h" as string]: "9vh", ["--s" as string]: "34px" }} />
        <span style={{ ["--h" as string]: "24vh", ["--s" as string]: "28px" }} />
      </div>

      <Leaf className={styles.leafTop} width={190} rotate={160} duration={8} />
      <Leaf className={styles.leafBottom} width={230} rotate={-28} duration={9} delay={2} />

      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={`${styles.eyebrow} ${styles.rise}`}>
            Street espresso <span aria-hidden="true">·</span> Λαμία
          </p>
          <h1 className={`${styles.title} ${styles.rise}`}>
            <span className={styles.titleDisplay}>
              Grab. Sip. <em>Go.</em>
            </span>
            <span className="visually-hidden">
              {" "}
              Blend Street Espresso: καφές στο χέρι στη Λαμία, {business.street}
            </span>
          </h1>
          <p className={`${styles.lead} ${styles.rise}`}>
            Καφές στο χέρι από <strong>2&nbsp;€</strong>, μπαγκέτες και κρουασάν.
            <br className={styles.brDesktop} /> Στην {business.street}, από τις 05:00 το πρωί.
          </p>

          <div className={`${styles.status} ${styles.rise}`}>
            <OpenBadge />
          </div>

          <div className={`${styles.actionsWrap} ${styles.rise}`}>
            <ActionButtons location="hero" />
          </div>

          <p className={`${styles.call} ${styles.rise}`}>
            ή πάρε τηλέφωνο{" "}
            <a href={business.phoneHref} data-track="phone" data-track-loc="hero">
              {business.phoneDisplay}
            </a>
          </p>
        </div>

        <figure className={styles.arch}>
          <img
            src={heroMobile1242}
            srcSet={`${heroMobile828} 828w, ${heroMobile1242} 1242w`}
            sizes="(max-width: 767.98px) 88vw, 40vw"
            width={1242}
            height={1983}
            alt="Ποτήρια καφέ Blend Street Espresso με τη μασκότ, στοιβαγμένα από χέρια"
            fetchPriority="high"
            decoding="async"
          />
          <span className={styles.archGlow} aria-hidden="true" />
        </figure>
      </div>
    </section>
  );
}

export default Hero;
