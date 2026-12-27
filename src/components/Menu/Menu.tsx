import { useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import styles from "./Menu.module.css";
import { useMotion } from "../../motion/useMotion";
import { Letters } from "../../motion/Split";
import foodMenuImg from "../../assets/images/menu-fagita.webp";
import drinkMenuImg from "../../assets/images/menu-kafedes.webp";
// full-resolution artwork for the full-screen viewer, fetched only on demand
import foodMenuFull from "../../assets/images/menu-fagita-full.webp";
import drinkMenuFull from "../../assets/images/menu-kafedes-full.webp";
import { coffeeMenu, foodMenu, type MenuSection } from "../../data/business";
import MenuViewer, { type MenuCard } from "./MenuViewer";
// the shop's own potted snake plant, cut out of a photo of the Blend interior;
// two aligned layers so the leaves can sway while the pot stays planted
import plantLeaves from "../../assets/plants/snake-plant-leaves.webp";
import plantLeavesSm from "../../assets/plants/snake-plant-leaves-sm.webp";
import plantPot from "../../assets/plants/snake-plant-pot.webp";
import plantPotSm from "../../assets/plants/snake-plant-pot-sm.webp";

const CARDS: (MenuCard & { section: MenuSection; className: string; width: number; height: number })[] = [
  {
    src: drinkMenuImg,
    full: drinkMenuFull,
    width: 1200,
    height: 1681,
    fullWidth: 1875,
    fullHeight: 2627,
    alt: "Μενού καφέδων Blend: espresso, freddo, cappuccino, americano και filter από 2 €",
    name: "Μενού καφέδων",
    section: coffeeMenu,
    className: styles.drinkMenu,
  },
  {
    src: foodMenuImg,
    full: foodMenuFull,
    width: 1200,
    height: 1562,
    fullWidth: 2026,
    fullHeight: 2637,
    alt: "Μενού φαγητού Blend: μπαγκέτες, τορτίγιες, κρουασάν, κουλούρι και μάφινς",
    name: "Μενού φαγητού",
    section: foodMenu,
    className: styles.foodMenu,
  },
];

// false while prerendering and hydrating, true once the page runs on the client
const noSubscribe = () => () => {};

const preloaded = new Set<string>();
function preload(src: string) {
  if (preloaded.has(src)) return;
  preloaded.add(src);
  const img = new Image();
  img.decoding = "async";
  img.src = src;
}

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
  const ref = useRef<HTMLElement>(null);
  const openers = useRef<(HTMLButtonElement | null)[]>([]);
  // the tap-to-enlarge buttons exist only once React runs, so without JS
  // the cards stay plain images (the text list is there either way)
  const enhanced = useSyncExternalStore(noSubscribe, () => true, () => false);
  const [open, setOpen] = useState<number | null>(null);
  const lastOpen = useRef(0);
  // opened with a tap/click: hand focus back quietly (no ring) on close
  const viaPointer = useRef(false);

  // the tapped card grows into the full-screen viewer (View Transitions where
  // the browser has them; otherwise the viewer's own fade-in runs)
  const openCard = (i: number) => {
    lastOpen.current = i;
    const img = openers.current[i]?.parentElement?.querySelector("img");
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
    if (!doc.startViewTransition || !img || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOpen(i);
      return;
    }
    img.style.viewTransitionName = "menu-card";
    const t = doc.startViewTransition(() => {
      img.style.viewTransitionName = "";
      flushSync(() => setOpen(i));
    });
    t.finished.finally(() => {
      img.style.viewTransitionName = "";
    });
  };

  const restore = () => {
    const btn = openers.current[lastOpen.current];
    if (!btn) return;
    if (viaPointer.current) {
      btn.dataset.quiet = "";
      const wake = () => delete btn.dataset.quiet;
      window.addEventListener("keydown", wake, { once: true });
      btn.addEventListener("blur", wake, { once: true });
    }
    btn.focus({ preventScroll: true });
  };

  useMotion(ref, ({ gsap, q, scope, scrub, reveal, on }, c) => {
    const title = q(`.${styles.menuTitle}`)[0];
    reveal(title, (tl) =>
      tl
        .from(title.querySelectorAll(".split-c"), { yPercent: 115, rotate: 8, duration: 1, ease: "expo.out", stagger: 0.045, clearProps: "transform" })
        .from(q(`.${styles.menuSubtitle}`), { y: 14, opacity: 0, duration: 0.7, ease: "expo.out", clearProps: "transform,opacity" }, 0.3),
    );

    // the two menu cards are dealt onto the counter, one after the other.
    // The images move, not the figures, so the food card keeps its tilt.
    const [drink, food] = q<HTMLImageElement>(`.${styles.menuImage} img`);
    if (!drink || !food) return;
    const deal = { duration: 1.3, ease: "expo.out", opacity: 0 };
    reveal(q(`.${styles.menuContent}`)[0], (tl) =>
      tl
        .from(drink, { ...deal, ...(c.desktop ? { x: -120, rotate: -8 } : { y: 60, rotate: -4 }) })
        .from(food, { ...deal, ...(c.desktop ? { x: 120, rotate: 10 } : { y: 60, rotate: 4 }) }, 0.14),
    );

    // the cards drift at slightly different depths as the section passes
    if (c.desktop) {
      const figs = q(`.${styles.menuImage}`);
      // a CSS variable feeding the independent `translate` property, so the
      // food card's rotate/translateY transform from the stylesheet stays intact
      scrub(
        scope,
        (tl) => tl.fromTo(figs[0], { "--dy": "24px" }, { "--dy": "-24px" }, 0).fromTo(figs[1], { "--dy": "56px" }, { "--dy": "-56px" }, 0),
        { smooth: 0.4 },
      );
    }

    if (c.fine) {
      // hover: the card lifts toward the pointer and tilts like a paper menu in the hand.
      // translate/rotate live on the image, the figure's own transform is untouched.
      // The pointer is read on the figure, which also holds the full-screen button.
      [drink, food].forEach((img) => {
        const fig = img.parentElement ?? img;
        gsap.set(img, { transformPerspective: 900 });
        const rx = gsap.quickTo(img, "rotationX", { duration: 0.6, ease: "power3.out" });
        const ry = gsap.quickTo(img, "rotationY", { duration: 0.6, ease: "power3.out" });
        const lift = gsap.quickTo(img, "y", { duration: 0.6, ease: "power3.out" });
        let rect: DOMRect | null = null;
        on(fig, "pointerenter", () => {
          rect = img.getBoundingClientRect();
          lift(-14);
        });
        on(fig, "pointermove", (e) => {
          if (!rect) return;
          ry(((e.clientX - rect.left) / rect.width - 0.5) * 9);
          rx(((e.clientY - rect.top) / rect.height - 0.5) * -7);
        });
        on(fig, "pointerleave", () => {
          rect = null;
          rx(0);
          ry(0);
          lift(0);
        });
      });
    }
  });

  return (
    <section className={styles.menuSection} id="menu" ref={ref}>
      {/* a real potted snake plant standing on the floor beside the food card */}
      <div className={styles.plant} aria-hidden="true">
        <span className={styles.plantShadow} />
        <img
          className={styles.plantLeaves}
          src={plantLeaves}
          srcSet={`${plantLeavesSm} 320w, ${plantLeaves} 502w`}
          sizes="(max-width: 1199.98px) 200px, 290px"
          width={502}
          height={760}
          alt=""
          loading="lazy"
          decoding="async"
        />
        <img
          className={styles.plantPot}
          src={plantPot}
          srcSet={`${plantPotSm} 320w, ${plantPot} 502w`}
          sizes="(max-width: 1199.98px) 200px, 290px"
          width={502}
          height={760}
          alt=""
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className={styles.menuHeader}>
        <h2 className={styles.menuTitle} aria-label="Our Menu" lang="en">
          <Letters text="Our Menu" />
        </h2>
        <p className={styles.menuSubtitle}>[Grab. Sip. Go]</p>
      </div>
      <div className={styles.menuContent}>
        {CARDS.map((card, i) => (
          <figure key={card.src} className={`${styles.menuImage} ${card.className}`}>
            <img
              src={card.src}
              alt={card.alt}
              width={card.width}
              height={card.height}
              loading="lazy"
              decoding="async"
            />
            {enhanced && (
              <button
                type="button"
                ref={(el) => {
                  openers.current[i] = el;
                }}
                className={styles.openButton}
                aria-label={`Άνοιγμα μενού σε πλήρη οθόνη: ${card.name}`}
                aria-haspopup="dialog"
                onPointerEnter={() => preload(card.full)}
                onFocus={() => preload(card.full)}
                onPointerDown={() => {
                  viaPointer.current = true;
                }}
                onKeyDown={() => {
                  viaPointer.current = false;
                }}
                onClick={(e) => {
                  // a click with no pointer down (Enter/Space) is a keyboard open
                  if (e.detail === 0) viaPointer.current = false;
                  openCard(i);
                }}
              />
            )}
            <MenuText section={card.section} />
          </figure>
        ))}
      </div>
      {enhanced && (
        <MenuViewer
          card={open === null ? null : CARDS[open]}
          onClose={() => setOpen(null)}
          restoreFocus={restore}
        />
      )}
    </section>
  );
}

export default Menu;
