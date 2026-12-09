import styles from "./Menu.module.css";
import foodMenuImg from "../../assets/images/menu-fagita.webp";
import drinkMenuImg from "../../assets/images/menu-kafedes.webp";
import { coffeeMenu, foodMenu, type MenuSection } from "../../data/business";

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
  return (
    <section className={styles.menuSection} id="menu">
      <div className={styles.menuHeader}>
        <h2 className={styles.menuTitle}>Our Menu</h2>
        <p className={styles.menuSubtitle}>[Grab. Sip. Go]</p>
      </div>
      <div className={styles.menuContent}>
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
      </div>
    </section>
  );
}

export default Menu;
