import "./legal.css";
import { analyticsEnabled, setConsent, storedConsent } from "../lib/analytics";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const desktop = window.matchMedia("(min-width: 960px)");

/* ---------- Table of contents: open on desktop, folded on phones ---------- */
const toc = document.querySelector<HTMLDetailsElement>(".toc");
if (toc) {
  const sync = () => {
    toc.open = desktop.matches;
  };
  sync();
  desktop.addEventListener("change", sync);
  // On desktop the list is always visible, so the summary is only a heading.
  toc.querySelector("summary")?.addEventListener("click", (e) => {
    if (desktop.matches) e.preventDefault();
  });
  // Fold it again after a jump on phones, so the section is in view.
  toc.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      if (!desktop.matches) toc.open = false;
    }),
  );
}

/* ---------- Active section in the TOC + gentle reveal ---------- */
const sections = Array.from(document.querySelectorAll<HTMLElement>(".doc section[id]"));
const tocLinks = new Map<string, HTMLAnchorElement>();
document.querySelectorAll<HTMLAnchorElement>(".toc a[href^='#']").forEach((a) => {
  tocLinks.set(a.hash.slice(1), a);
});

function setCurrent(id: string) {
  tocLinks.forEach((a, key) => {
    const on = key === id;
    a.classList.toggle("is-active", on);
    if (on) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
  sections.forEach((s) => s.classList.toggle("is-current", s.id === id));
}

if ("IntersectionObserver" in window && sections.length) {
  if (!reduceMotion) {
    document.documentElement.classList.add("reveal-ready");
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          // reveal on entry, and also anything already scrolled past (e.g. after a jump)
          if (en.isIntersecting || en.boundingClientRect.top < 0) {
            en.target.classList.add("is-in");
            reveal.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    sections.forEach((s) => reveal.observe(s));
  }

  // The current section is the last one whose top has passed 30% of the viewport.
  let ticking = false;
  const pick = () => {
    ticking = false;
    const line = window.innerHeight * 0.3;
    let current = sections[0].id;
    for (const s of sections) {
      if (s.getBoundingClientRect().top - line <= 0) current = s.id;
    }
    // at the very bottom, light up the last item
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = sections[sections.length - 1].id;
    }
    setCurrent(current);
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(pick);
      }
    },
    { passive: true },
  );
  pick();
}

/* ---------- Reading progress + back-to-top ---------- */
const bar = document.querySelector<HTMLElement>(".progress span");
const toTop = document.querySelector<HTMLElement>(".to-top");
let raf = 0;
const onScroll = () => {
  raf = 0;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
  if (bar) bar.style.setProperty("--p", p.toFixed(4));
  toTop?.classList.toggle("is-shown", window.scrollY > window.innerHeight * 0.8);
};
window.addEventListener(
  "scroll",
  () => {
    if (!raf) raf = requestAnimationFrame(onScroll);
  },
  { passive: true },
);
onScroll();

/* ---------- Cookie choice panel (only on /cookies/) ---------- */
const panel = document.getElementById("cookie-choice");
if (panel) {
  const status = panel.querySelector<HTMLElement>(".choice-status");
  const statusText = panel.querySelector<HTMLElement>("[data-status-text]");
  const note = panel.querySelector<HTMLElement>("[data-note]");
  const live = panel.querySelector<HTMLElement>(".choice-live");
  const accept = panel.querySelector<HTMLButtonElement>("[data-action='accept']");
  const deny = panel.querySelector<HTMLButtonElement>("[data-action='deny']");
  const reset = panel.querySelector<HTMLButtonElement>("[data-action='reset']");
  const enabled = analyticsEnabled();

  // Removes the Google Analytics cookies (_ga, _ga_<ID>) from this site.
  const clearGaCookies = () => {
    const host = location.hostname;
    const domains = ["", host, `.${host}`, `.${host.replace(/^www\./, "")}`];
    document.cookie.split(";").forEach((c) => {
      const name = c.split("=")[0].trim();
      if (!/^_ga(_|$)/.test(name)) return;
      domains.forEach((d) => {
        document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`;
      });
    });
  };

  const render = () => {
    const choice = storedConsent();
    const state = choice ?? "none";
    status?.setAttribute("data-state", state);
    if (statusText) {
      statusText.textContent =
        choice === "granted"
          ? "Έχεις αποδεχτεί τα cookies στατιστικών."
          : choice === "denied"
            ? "Έχεις αρνηθεί τα cookies στατιστικών."
            : "Δεν έχεις κάνει ακόμη επιλογή σε αυτή τη συσκευή.";
    }
    if (note) {
      note.textContent = enabled
        ? "Το Google Analytics είναι ενεργό στον ιστότοπο. Οτιδήποτε επιλέξεις ισχύει αμέσως."
        : "Αυτή τη στιγμή το Google Analytics δεν είναι ενεργό στον ιστότοπο, οπότε δεν μπαίνουν cookies στατιστικών σε καμία περίπτωση.";
    }
    if (accept) accept.hidden = !enabled || choice === "granted";
    if (deny) deny.hidden = !enabled || choice === "denied";
    if (reset) reset.hidden = choice === null;
  };

  accept?.addEventListener("click", () => {
    setConsent("granted");
    render();
    if (live) live.textContent = "Έγινε. Ευχαριστούμε!";
  });
  deny?.addEventListener("click", () => {
    setConsent("denied");
    clearGaCookies();
    render();
    if (live) live.textContent = "Έγινε. Δεν θα μετράμε την επίσκεψή σου.";
  });
  // "Αλλαγή επιλογής cookies": forget the choice and reload, so the banner asks again.
  reset?.addEventListener("click", () => {
    try {
      localStorage.removeItem("blend-consent");
    } catch {
      /* private mode */
    }
    clearGaCookies();
    location.reload();
  });

  render();
}

/* ---------- Live Google Analytics state in the text ---------- */
if (analyticsEnabled()) {
  document.querySelectorAll<HTMLElement>("[data-ga-state]").forEach((el) => {
    el.textContent = "είναι ενεργό";
  });
}
