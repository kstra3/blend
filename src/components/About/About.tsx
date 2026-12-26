import styles from "./About.module.css";
import logo from "../../assets/logos/mascot-dark.webp";
import kokoi from "../../assets/icons/kokoi-icon.webp";

function About() {
  return (
    <section className={styles.aboutSection} id="about">
      <div className={styles.aboutContent}>
        <div className={styles.aboutHeader}>
          <h2 className={styles.aboutTitle}>Our Story</h2>
          <img src={kokoi} alt="" aria-hidden="true" className={styles.kokoiIcon} />
        </div>
        <p
          className={styles.aboutText}
        >{`Good coffee. Good energy. Good moments.`}</p>
        <p
          className={styles.aboutText}
        >{`Blend was born from a simple idea: coffee should fit naturally into everyday life.
A place for a quick espresso on the go, a slow morning coffee, or a moment to pause between everything else.
We keep things simple — quality coffee, a relaxed atmosphere, and a little bit of character in every cup.
At Blend, coffee is more than a drink. It’s part of the rhythm of the day.`}</p>
        <p className={styles.aboutText} lang="el">
          Καφές στο χέρι στη Λαμία, στην Ταϋγέτου 6. Ανοιχτά κάθε μέρα από νωρίς το πρωί.
        </p>
        <p
          className={`${styles.aboutText} ${styles.aboutFooter}`}
        >{`Brewed for your everyday.`}</p>
        <img src={logo} alt="Η μασκότ του Blend Street Espresso" loading="lazy" width={341} height={414} className={styles.aboutLogo} />
      </div>
    </section>
  );
}

export default About;
