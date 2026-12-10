import styles from "./Banner.module.css";
import { Clump, Foliage, PothosStrand } from "../Foliage/Foliage";
import { useOffscreen } from "../../hooks/useInView";

/** "Through the plants": the page's greenest moment, framed by a three-layer canopy. */
function Banner() {
  const { ref, offscreenProps } = useOffscreen<HTMLElement>();

  return (
    <section className={styles.banner} aria-label="Blend Street Espresso" ref={ref} {...offscreenProps}>
      <div className={styles.overlay} aria-hidden="true"></div>

      <div className={styles.canopy} aria-hidden="true">
        {/* back layer */}
        <Foliage i={11} kind="monstera" size={300} rotate={-28} tone="back" dark parallax="back" className={styles.tl} />
        <Clump className={styles.leftClump}>
          <Foliage i={12} kind="kentia" size={300} rotate={28} tone="back" dark sway="slow" parallax="back" className={styles.kl1} />
          <Foliage i={13} kind="kentia" size={250} rotate={52} tone="mid" dark parallax="mid" className={styles.kl2} />
        </Clump>
        {/* mid layer */}
        <Foliage i={14} kind="monstera" size={250} rotate={24} tone="mid" dark sway="med" parallax="mid" className={styles.tr} />
        <Foliage i={15} kind="monstera" size={320} rotate={200} tone="mid" dark parallax="mid" className={styles.bl} />
        <Foliage i={16} kind="kentia" size={280} rotate={-40} flip tone="mid" dark sway="slow" parallax="mid" className={styles.kr} />
        {/* front layer */}
        <Foliage i={17} kind="monstera" size={280} rotate={160} tone="front" dark sway="med" parallax="front" className={styles.br} />
        <PothosStrand i={18} length={240} leaves={6} tone="front" dark parallax="front" className={styles.strand} />
      </div>

      <h2 className={styles.bannerText}>
        Coffee tastes better
        <br />
        when we <span className={styles.highlight}>blend</span> together.
      </h2>
    </section>
  );
}

export default Banner;
