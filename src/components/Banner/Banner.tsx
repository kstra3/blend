import { Fragment, useRef, type ReactNode } from "react";
import styles from "./Banner.module.css";
import { useMotion } from "../../motion/useMotion";

const LINE_1 = ["Coffee", "tastes", "better"];
const LINE = "Coffee tastes better when we blend together.";

/** One word of the line; the motion layer lifts these in one by one. */
function W({ children }: { children: ReactNode }) {
  return <span className={`split-free ${styles.word}`}>{children}</span>;
}

function Banner() {
  const ref = useRef<HTMLElement>(null);

  useMotion(ref, ({ q, scope, scrub, reveal }) => {
    // the photo eases out of a slow zoom and drifts against the scroll
    const bg = q(`.${styles.bg}`)[0];
    if (bg) {
      scrub(scope, (tl) => tl.fromTo(bg, { scale: 1.18, yPercent: -6 }, { scale: 1.02, yPercent: 6 }), { smooth: 0.45 });
    }

    // the line rises word by word; "blend" keeps its neon (it only moves, it never loses the glow)
    const text = q(`.${styles.bannerText}`)[0];
    reveal(text, (tl) =>
      tl.from(q(`.${styles.word}`), {
        y: 46,
        rotate: 4,
        opacity: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.09,
        clearProps: "transform,opacity",
      }),
    );
  });

  return (
    <section className={styles.banner} aria-label="Blend Street Espresso" ref={ref}>
      <div className={styles.bg} aria-hidden="true"></div>
      <div className={styles.overlay} aria-hidden="true"></div>
      <h2 className={styles.bannerText} aria-label={LINE} lang="en">
        <span aria-hidden="true">
          {LINE_1.map((w, i) => (
            <Fragment key={w}>
              <W>{w}</W>
              {i < LINE_1.length - 1 ? " " : null}
            </Fragment>
          ))}
          <br />
          <W>when</W> <W>we</W> <W>
            <span className={styles.highlight}>blend</span>
          </W> <W>together.</W>
        </span>
      </h2>
    </section>
  );
}

export default Banner;
