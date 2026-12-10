import styles from "./Menu.module.css";
import foodMenuImg from "../../assets/images/menu-fagita.webp";
import drinkMenuImg from "../../assets/images/menu-kafedes.webp";
import { business, coffeeMenu, foodMenu, type MenuSection } from "../../data/business";
import Reveal from "../Reveal/Reveal";
import { PothosStrand, Vine } from "../Foliage/Foliage";
import { useOffscreen } from "../../hooks/useInView";

// The menus are designed images. The same items are listed as text for
// search engines, AI assistants and screen readers (from src/data/business.ts).
function MenuText({ section }: { section: MenuSection }) {
  return (
    <figcaption className="visually-hidden">
      <h3>{section.title}</h3>
      <ul>
        {section.items.map((item) => (
          <li key={item.name}>
            {item.name}: {item.price}
          </li>
        ))}
      </ul>
    </figcaption>
  );
}

function Menu() {
  const { ref, offscreenProps } = useOffscreen<HTMLElement>();

  return (
    <section className={styles.menuSection} id="menu" ref={ref} {...offscreenProps}>
      {/* the vine continues down the left edge; menus stay clear of foliage */}
      <Vine side="left" />
      <PothosStrand i={10} length={140} leaves={4} sway="none" className={styles.mobileStrand} />
      <div className={styles.menuHeader}>
        <h2 className={styles.menuTitle}>Our Menu</h2>
        <p className={styles.menuSubtitle}>[Grab. Sip. Go]</p>
      </div>
      <div className={styles.menuContent}>
        <Reveal direction="left">
        <figure className={`${styles.menuImage} ${styles.drinkMenu}`}>
          <img
            src={drinkMenuImg}
            alt="Μενού καφέδων Blend: espresso, freddo, cappuccino, americano και filter από 2 €"
            width={1200}
            height={1681}
            loading="lazy"
            decoding="async"
          />
          <MenuText section={coffeeMenu} />
        </figure>
        </Reveal>
        <Reveal direction="right" delay={120}>
        <figure className={`${styles.menuImage} ${styles.foodMenu}`}>
          <img
            src={foodMenuImg}
            alt="Μενού φαγητού Blend: μπαγκέτες, τορτίγιες, κρουασάν, κουλούρι και μάφινς"
            width={1200}
            height={1562}
            loading="lazy"
            decoding="async"
          />
          <MenuText section={foodMenu} />
        </figure>
        </Reveal>
      </div>

      <div className={styles.order}>
        <span className={styles.counter} aria-hidden="true" />
        <p className={styles.orderText}>
          Δεν προλαβαίνεις να περάσεις; <strong>Σου τον φέρνουμε.</strong>
        </p>
        <div className={styles.orderButtons}>
          <a
            className={styles.woltBtn}
            href={business.woltUrl}
            target="_blank"
            rel="noopener"
            data-track="wolt"
            data-track-loc="menu"
          >
            <i className="bi bi-bicycle" aria-hidden="true" /> Παράγγειλε στη Wolt
          </a>
          <a className={styles.callBtn} href={business.phoneHref} data-track="phone" data-track-loc="menu">
            <i className="bi bi-telephone" aria-hidden="true" /> {business.phoneDisplay}
          </a>
        </div>
      </div>
    </section>
  );
}

export default Menu;
