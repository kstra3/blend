import styles from "./Hero.module.css";
import hero1400 from "../../assets/images/hero-1400.webp";
import hero2400 from "../../assets/images/hero-2400.webp";
import heroMobile828 from "../../assets/images/hero-mobile-828.webp";
import heroMobile1242 from "../../assets/images/hero-mobile-1242.webp";

function Hero() {
  return (
    <section className={styles.hero} id="home">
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
    </section>
  );
}

export default Hero;
