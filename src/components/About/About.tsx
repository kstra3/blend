import styles from "./About.module.css";
import logo from "../../assets/logos/mascot-dark.webp";
import kokoi from "../../assets/icons/kokoi-icon.webp";
import palmBench600 from "../../assets/images/about-palm-bench-600.webp";
import palmBench900 from "../../assets/images/about-palm-bench-900.webp";
import Reveal from "../Reveal/Reveal";
import { PothosStrand, Vine } from "../Foliage/Foliage";
import { useOffscreen } from "../../hooks/useInView";

function About() {
  const { ref, offscreenProps } = useOffscreen<HTMLElement>();

  return (
    <section className={styles.aboutSection} id="about" ref={ref} {...offscreenProps}>
      <span className={styles.wall} aria-hidden="true" />
      {/* the pothos vine grows down the right edge with scroll (desktop) */}
      <Vine side="right" />
      <PothosStrand i={9} length={140} leaves={4} sway="none" className={styles.mobileStrand} />
      <div className={styles.grid}>
        <Reveal direction="left">
          <figure className={`${styles.photo} photo-frame`}>
            <img
              src={palmBench900}
              srcSet={`${palmBench600} 600w, ${palmBench900} 900w`}
              sizes="(max-width: 767.98px) 80vw, 442px"
              width={900}
              height={1200}
              loading="lazy"
              decoding="async"
              alt="Πράσινος βελούδινος καναπές και φοίνικας σε γλάστρα δίπλα στον ραβδωτό τοίχο του Blend"
            />
            <figcaption className={styles.caption}>Ταϋγέτου 6 · μέσα στο Blend</figcaption>
          </figure>
        </Reveal>

        <Reveal direction="up" delay={120}>
          <div className={styles.aboutContent}>
            <div className={styles.aboutHeader}>
              <h2 className={styles.aboutTitle}>Our Story</h2>
              <img src={kokoi} width={275} height={222} alt="" aria-hidden="true" loading="lazy" className={styles.kokoiIcon} />
            </div>
            <p className={styles.aboutLead}>Good coffee. Good energy. Good moments.</p>
            <p className={styles.aboutText}>
              Blend was born from a simple idea: coffee should fit naturally into everyday life. A
              place for a quick espresso on the go, a slow morning coffee, or a moment to pause
              between everything else.
            </p>
            <p className={styles.aboutText}>
              We keep things simple — quality coffee, a relaxed atmosphere, and a little bit of
              character in every cup. At Blend, coffee is more than a drink. It’s part of the
              rhythm of the day.
            </p>
            <div className={styles.signoff}>
              <img
                src={logo}
                alt="Η μασκότ του Blend Street Espresso"
                loading="lazy"
                width={341}
                height={414}
                className={styles.aboutLogo}
              />
              <p className={styles.aboutFooter}>Brewed for your everyday.</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default About;
