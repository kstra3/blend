import { useEffect, useRef, useState } from "react";
import styles from "./VisitMedia.module.css";
import counterMp4 from "../../assets/visit/visit-counter.mp4";
import counterPoster from "../../assets/visit/visit-counter-poster.webp";
import couch from "../../assets/visit/visit-couch.webp";
import day from "../../assets/visit/visit-day.webp";
import night from "../../assets/visit/visit-night.webp";

const PHOTOS = [
  { src: couch, w: 900, h: 1200, alt: "Ο καναπές με τα τραπεζάκια και την κέντια στο Blend", caption: "Κάτσε λίγο", cls: "couch" },
  { src: day, w: 810, h: 540, alt: "Η πράσινη ριγέ τέντα της βεράντας μια ηλιόλουστη μέρα", caption: "Πρωί στη βεράντα", cls: "day" },
  { src: night, w: 720, h: 720, alt: "Η τέντα και η φωτισμένη βιτρίνα του Blend το βράδυ", caption: "Βράδυ στη βεράντα", cls: "night" },
] as const;

/**
 * A small bento under the map: one short looping clip of the bar and three
 * photos of the shop. The clip has no source until it nears the viewport, so
 * it costs nothing on load; with reduced motion it never loads and the poster
 * stays. Without JS the poster is what shows.
 */
function VisitMedia() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  // play only while on screen, so an off-screen loop does not keep decoding
  useEffect(() => {
    const v = videoRef.current;
    if (!load || !v) return;
    v.load();
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [load]);

  return (
    <ul className={styles.media} aria-label="Στιγμές από το Blend">
      <li className={`${styles.tile} ${styles.clip}`}>
        <video
          ref={videoRef}
          className={styles.img}
          poster={counterPoster}
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          width={720}
          height={576}
          aria-label="Ο barista ετοιμάζει espresso στον πάγκο"
        >
          {load && <source src={counterMp4} type="video/mp4" />}
        </video>
        <span className={styles.caption} aria-hidden="true">
          Πρωί στον πάγκο
        </span>
      </li>
      {PHOTOS.map((p) => (
        <li key={p.cls} className={`${styles.tile} ${styles[p.cls]}`}>
          <img className={styles.img} src={p.src} alt={p.alt} width={p.w} height={p.h} loading="lazy" decoding="async" />
          <span className={styles.caption} aria-hidden="true">
            {p.caption}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default VisitMedia;
