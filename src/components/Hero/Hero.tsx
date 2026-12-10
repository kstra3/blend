import styles from "./Hero.module.css";
import heroPalm800 from "../../assets/images/hero-palm-800.webp";
import heroPalm1200 from "../../assets/images/hero-palm-1200.webp";
import { business } from "../../data/business";
import { ActionButtons, OpenBadge } from "../ui/ui";
import { Clump, Foliage, PothosStrand } from "../Foliage/Foliage";
import { useOffscreen } from "../../hooks/useInView";

function Hero() {
  const { ref, offscreenProps } = useOffscreen<HTMLElement>();

  return (
    <section className={`${styles.hero} heroIntro`} id="home" ref={ref} {...offscreenProps}>
      {/* The shop's own wall: ribs, track-spot pools, the plants' shadows, LED line, sage tile counter */}
      <div className={styles.wall} aria-hidden="true">
        <svg className={styles.gobo} viewBox="0 0 900 700" focusable="false" aria-hidden="true">
          <use href="#f-kentia" x="40" y="40" width="300" height="400" transform="rotate(-24 190 440)" />
          <use href="#f-kentia" x="180" y="10" width="280" height="373" transform="rotate(8 320 383)" />
          <use href="#f-monstera" x="480" y="60" width="230" height="276" transform="rotate(24 595 60)" />
        </svg>
        <span className={styles.ledGlow} />
        <span className={styles.ledLine} />
        <span className={styles.counter} />
      </div>

      {/* heroHang: a pothos strand hanging from the top edge (desktop) */}
      <PothosStrand i={5} length={220} leaves={5} rotate={4} tone="mid" className={`${styles.hang} ${styles.settle}`} />

      {/* heroFloor: a monstera standing on the counter band */}
      <Foliage
        i={4}
        kind="monstera"
        size={260}
        rotate={165}
        tone="mid"
        sway="med"
        className={`${styles.floor} ${styles.settle}`}
      />

      <div className={styles.inner}>
        <div className={styles.copy}>
          <h1 className={`${styles.title} ${styles.rise}`}>
            <span className={styles.titleDisplay}>
              Grab. Sip. <em>Go.</em>
            </span>
            <span className="visually-hidden">
              {" "}
              Blend Street Espresso: καφές στο χέρι στη Λαμία, {business.street}
            </span>
          </h1>
          <p className={`${styles.place} ${styles.rise}`}>
            Street espresso <span aria-hidden="true">·</span> Λαμία
          </p>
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

        <div className={styles.paneWrap}>
          <figure className={`${styles.pane} photo-frame`}>
            <img
              src={heroPalm1200}
              srcSet={`${heroPalm800} 800w, ${heroPalm1200} 1200w`}
              sizes="(max-width: 767.98px) 92vw, 40vw"
              width={1200}
              height={1500}
              alt="Φοίνικας σε γλάστρα, πράσινες καρέκλες και κίτρινο τραπέζι μέσα στο Blend στη Λαμία"
              fetchPriority="high"
              decoding="async"
            />
          </figure>

          {/* heroBreakout: the drawn twin of the real palm, growing from the pane's corner */}
          <Clump className={styles.breakout}>
            <Foliage i={0} kind="kentia" size={280} rotate={-22} flip tone="back" sway="slow" className={`${styles.frond} ${styles.frond1}`} />
            <Foliage i={1} kind="kentia" size={240} rotate={-4} flip tone="mid" sway="slow" className={`${styles.frond} ${styles.frond2}`} />
            <Foliage i={2} kind="kentia" size={200} rotate={14} flip tone="front" sway="slow" className={`${styles.frond} ${styles.frond3}`} />
            <Foliage i={3} kind="monstera" size={150} rotate={24} tone="front" sway="med" className={`${styles.frond} ${styles.cornerLeaf}`} />
          </Clump>
        </div>
      </div>
    </section>
  );
}

export default Hero;
