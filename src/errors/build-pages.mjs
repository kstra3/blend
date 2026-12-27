// Builds the branded system pages from one template:
//   403.html, 404.html, 500.html, maintenance.html  (repo root, Vite inputs)
//   public/offline.html                               (copied as-is, served by public/sw.js)
//
// Every page is self-contained: CSS inlined (errors.css + loader.css), logo and
// mascot as data URIs, foliage as inline SVG. Nothing depends on the app bundle,
// so the pages still render when the server or the build is broken.
// Fonts are the only external files (optional, system fallback); offline.html has none.
//
// Run after changing anything in src/errors/ or the business data:
//   node src/errors/build-pages.mjs
// (Node 22.18+ / 24: it imports src/data/business.ts directly.)

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { business } from "../data/business.ts";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const read = (p) => readFileSync(resolve(here, p));
const dataUri = (p, type) => `data:${type};base64,${read(p).toString("base64")}`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ---------- shared bits ----------
const LOGO = dataUri("assets/logo-360.png", "image/png"); // official wordmark, resized
const MASCOT = dataUri("assets/mascot-240.png", "image/png"); // official mascot, resized (never redrawn)

const minify = (css) =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{};])\s*/g, "$1")
    .trim();
const cssFull = read("loader.css").toString() + "\n" + read("errors.css").toString();
const cssNoFonts = cssFull.replace(/\/\* @font-face[\s\S]*?\/\* \/@font-face \*\//, "");

const address = `${business.street}, ${business.city}`;
const directions =
  "https://www.google.com/maps/dir/?api=1&destination=" +
  encodeURIComponent(`${business.name}, ${business.street}, ${business.postalCode} ${business.city}`);

const ICON = {
  home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h4.5v-5.5h4V20h4.5V9.5"/>',
  cup: '<path d="M4.5 9h12v4.5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M16.5 10.5h1.2a2.4 2.4 0 0 1 0 4.8h-1.6"/><path d="M8.5 3.5c-.8 1 .8 1.8 0 3M12 3.5c-.8 1 .8 1.8 0 3"/>',
  pin: '<path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  phone: '<path d="M6.5 3.5h2.8l1.6 4.4-2 1.3a10.5 10.5 0 0 0 5.9 5.9l1.3-2 4.4 1.6v2.8a1.8 1.8 0 0 1-1.9 1.8A15.5 15.5 0 0 1 4.7 5.4a1.8 1.8 0 0 1 1.8-1.9z"/>',
  bag: '<path d="M5.5 8.5h13l-1 11.5h-11z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
  retry: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4v4.5H15"/>',
};
const icon = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const LINKS = {
  home: { href: "/", label: "Αρχική", icon: "home" },
  menu: { href: "/#menu", label: "Δες το μενού", icon: "cup" },
  retry: { href: "", label: "Δοκίμασε ξανά", icon: "retry" },
  directions: { href: directions, label: "Οδηγίες", icon: "pin" },
  call: { href: business.phoneHref, label: business.phoneDisplay, icon: "phone", aria: `Κάλεσέ μας στο ${business.phoneDisplay}` },
  wolt: { href: business.wolt, label: "Wolt", icon: "bag", aria: "Παράγγειλε από τη Wolt" },
  woltBtn: { href: business.wolt, label: "Παράγγειλε στη Wolt", icon: "bag" },
};
const link = (key, cls) => {
  const l = LINKS[key];
  const ext = /^https?:/.test(l.href) ? ' rel="noopener"' : "";
  const aria = l.aria ? ` aria-label="${esc(l.aria)}"` : "";
  if (key === "retry" && cls.includes("js-retry"))
    return `<button class="${cls}" type="button">${icon(l.icon)}<span>${esc(l.label)}</span></button>`;
  return `<a class="${cls}" href="${esc(l.href)}"${ext}${aria}>${icon(l.icon)}<span>${esc(l.label)}</span></a>`;
};

// ---------- foliage (plant motifs from the site's sprite; not the mascot) ----------
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<g id="pl"><path d="M0 0C-10-6-27 2-25 20C-23 38-7 52 2 64C8 51 26 37 26 19C26 1 10-6 0 0Z" fill="currentColor"/><path class="vein" d="M1 3C-1 22 2 40 2 60"/></g>
<mask id="mcut" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="240"><rect width="200" height="240" fill="#fff"/><g stroke="#000" stroke-width="8" stroke-linecap="round" fill="none"><path d="M2 74Q40 80 76 98"/><path d="M0 114Q38 118 72 130"/><path d="M8 156Q44 154 74 162"/><path d="M36 198Q60 186 82 184"/><path d="M198 74Q160 80 124 98"/><path d="M200 114Q162 118 128 130"/><path d="M192 156Q156 154 126 162"/><path d="M164 198Q140 186 118 184"/></g><g fill="#000"><ellipse cx="84" cy="78" rx="5" ry="9" transform="rotate(-18 84 78)"/><ellipse cx="116" cy="80" rx="5" ry="8" transform="rotate(18 116 80)"/><ellipse cx="88" cy="146" rx="4.5" ry="8" transform="rotate(-24 88 146)"/><ellipse cx="113" cy="148" rx="4.5" ry="7" transform="rotate(24 113 148)"/></g></mask>
<g id="ms"><g mask="url(#mcut)"><path d="M100 42C72 10 14 26 8 92C2 160 54 212 100 236C146 212 198 160 192 92C186 26 128 10 100 42Z" fill="currentColor"/><path d="M100 42C128 10 186 26 192 92C198 160 146 212 100 236Z" fill="#000" fill-opacity=".14"/><path class="vein" d="M100 46L100 228" stroke-width="2.5"/></g></g>
</defs></svg>`;

const LEAF_COLORS = ["#3e594f", "#557a69", "#2c4239", "#4a6b5e"];

/** One pothos strand hanging from the top edge: a wavy stem with alternating leaves. */
function strand(len, seed) {
  const pts = [];
  for (let y = 0; y <= len; y += 6) pts.push([30 + 7 * Math.sin(y / 38 + seed), y]);
  const stem = "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y}`).join("L");
  const leaves = [];
  const step = 30;
  for (let k = 1, y = step; y <= len; k++, y += step) {
    const x = 30 + 7 * Math.sin(y / 38 + seed);
    const side = (k + Math.round(seed * 10)) % 2 ? 1 : -1;
    const t = y / len;
    const last = y + step > len;
    const ang = last ? side * 8 : side * (40 + (k % 3) * 9);
    const s = last ? 0.62 : Math.max(0.5, 0.9 - Math.abs(t - 0.45) * 0.7);
    leaves.push(
      `<use href="#pl" transform="translate(${x.toFixed(1)} ${y}) rotate(${ang}) scale(${s.toFixed(2)})" style="color:${LEAF_COLORS[(k + Math.round(seed * 3)) % LEAF_COLORS.length]}"/>`,
    );
  }
  return `<svg class="__CLS__" viewBox="-30 -4 120 ${len + 64}" style="__STY__" aria-hidden="true" focusable="false"><path class="stem" d="${stem}"/>${leaves.join("")}</svg>`;
}

/** A single monstera leaf on a short stem. */
const monstera = () =>
  `<svg class="__CLS__" viewBox="0 0 200 300" style="__STY__" aria-hidden="true" focusable="false"><path class="stem" d="M100 0C96 20 102 40 100 64" stroke-width="5"/><use href="#ms" transform="translate(0 52)" style="color:#3e594f"/></svg>`;

// side, x, height(px), animation time, delay, base rotation, extra class, kind, length/seed
const VINES = [
  ["l", "1.2%", 300, 7.6, -1.2, 0, "", "s", 300, 0.0],
  ["l", "6.6%", 196, 6.2, -3.1, 0, "", "s", 190, 1.3],
  ["l", "12%", 250, 8.4, -0.4, 0, "is-wide", "s", 250, 2.1],
  ["l", "17%", 168, 9.2, -2.2, 6, "is-wide", "m"],
  ["r", "1%", 270, 7.1, -2.6, 0, "", "s", 270, 0.7],
  ["r", "6.4%", 210, 8.8, -0.9, 0, "", "s", 205, 1.9],
  ["r", "11.8%", 160, 6.6, -4.0, 0, "is-wide", "s", 155, 2.6],
  ["r", "16.5%", 186, 9.6, -1.7, -7, "is-wide", "m"],
];
const vinesHtml = VINES.map(([side, x, h, t, d, r, extra, kind, len, seed]) => {
  const cls = `vine${side === "r" ? " vine--r" : ""}${extra ? " " + extra : ""}`;
  const sty = `--x:${x};--h:${h}px;--t:${t}s;--d:${d}s;--r:${r}deg`;
  return (kind === "m" ? monstera() : strand(len, seed)).replace("__CLS__", cls).replace("__STY__", sty);
}).join("\n    ");

// ---------- pages ----------
const PAGES = [
  {
    out: "404.html",
    mood: "lost",
    title: "Η σελίδα δεν βρέθηκε (404) · Blend Street Espresso",
    code: "404",
    codeSr: "Σφάλμα 404:",
    heading: "Χάθηκες;",
    text: `Η σελίδα που ψάχνεις δεν υπάρχει ή άλλαξε θέση. Ο καφές σου όμως είναι εκεί που τον ξέρεις, στην ${business.street}.`,
    actions: ["home", "menu"],
    chips: ["directions", "call", "wolt"],
  },
  {
    out: "403.html",
    mood: "forbidden",
    title: "Δεν επιτρέπεται η πρόσβαση (403) · Blend Street Espresso",
    code: "403",
    codeSr: "Σφάλμα 403:",
    heading: "Πίσω από τον πάγκο",
    text: "Εδώ μπαίνει μόνο το προσωπικό, οπότε η σελίδα αυτή δεν ανοίγει. Ο κατάλογος όμως είναι ανοιχτός για όλους.",
    actions: ["home", "menu"],
    chips: ["directions", "call", "wolt"],
    foot: '<span class="tag" aria-hidden="true">Μόνο προσωπικό</span>',
  },
  {
    out: "500.html",
    mood: "broken",
    title: "Κάτι πήγε στραβά (500) · Blend Street Espresso",
    code: "500",
    codeSr: "Σφάλμα 500:",
    heading: "Κόλλησε η μηχανή",
    text: "Κάτι πήγε στραβά από τη δική μας μεριά, όχι από τη δική σου. Δοκίμασε ξανά σε λίγα λεπτά ή πάρε μας ένα τηλέφωνο.",
    actions: ["retry", "home"],
    chips: ["directions", "call", "wolt"],
    foot: '<span class="spill" aria-hidden="true"><span class="blend-beans"><i></i><i></i><i></i></span></span>',
  },
  {
    out: "maintenance.html",
    mood: "maint",
    title: "Σε συντήρηση · Blend Street Espresso",
    eyebrow: "Συντήρηση",
    heading: "Γυαλίζουμε τη σελίδα",
    text: "Κάνουμε μερικές βελτιώσεις και η σελίδα επιστρέφει σύντομα. Το μαγαζί δουλεύει κανονικά, με το ωράριο που βλέπεις κάτω.",
    actions: ["retry", "woltBtn"],
    chips: ["directions", "call"],
    foot:
      '<span class="brew blend-loader" aria-hidden="true"><span class="blend-loader__steam"><i></i><i></i><i></i></span><span class="blend-loader__cup"></span></span>',
  },
  {
    out: "public/offline.html",
    mood: "offline",
    offline: true,
    title: "Εκτός σύνδεσης · Blend Street Espresso",
    eyebrow: "Εκτός σύνδεσης",
    heading: "Χάθηκε το σήμα",
    text: "Η συσκευή σου δεν έχει ίντερνετ αυτή τη στιγμή. Μόλις επανέλθει η σύνδεση, η σελίδα θα φορτώσει μόνη της.",
    status: "Περιμένουμε σύνδεση…",
    actions: ["retry"],
    chips: ["call", "directions"],
  },
];

const hours = business.hours.map((h) => `${esc(h.label)} ${esc(h.time)}`).join('<span class="sep" aria-hidden="true">·</span>');

function render(p) {
  const css = minify(p.offline ? cssNoFonts : cssFull);
  const top = p.code
    ? `<p class="code"><span class="sr-only">${esc(p.codeSr)} </span>${esc(p.code)}</p>`
    : `<p class="eyebrow">${esc(p.eyebrow)}</p>`;
  const status = p.status ? `\n      <p class="status" id="net" role="status" aria-live="polite">${esc(p.status)}</p>` : "";
  const actions = p.actions
    .map((k, i) => link(k, `btn${i ? " btn--ghost" : ""}${k === "retry" && p.offline ? " js-retry" : ""}`))
    .join("");
  const chips = p.chips.map((k) => `<li>${link(k, "chip")}</li>`).join("");
  const script = p.offline
    ? `\n    <script>
      (function () {
        var s = document.getElementById("net");
        function back() { s.textContent = "Συνδέθηκες ξανά, φορτώνει…"; s.classList.add("is-online"); setTimeout(function () { location.reload(); }, 700); }
        addEventListener("online", back);
        var b = document.querySelector(".js-retry");
        if (b) b.addEventListener("click", function () { location.reload(); });
      })();
    </script>`
    : "";

  return `<!doctype html>
<!-- Generated by src/errors/build-pages.mjs. Edit there, then run: node src/errors/build-pages.mjs -->
<html lang="el">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>${esc(p.title)}</title>
    <meta name="robots" content="noindex" />
    <meta name="theme-color" content="#3e594f" />
    <meta name="color-scheme" content="light" />
    <link rel="icon" href="/favicon.ico" sizes="48x48" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <style>${css}</style>
  </head>
  <body class="mood-${p.mood}">
    ${DEFS}
    <div class="wall" aria-hidden="true"></div>
    <div class="vines" aria-hidden="true">
    ${vinesHtml}
    </div>
    <main class="main">
      <a class="logo" href="/"><img src="${LOGO}" alt="Blend Street Espresso, αρχική σελίδα" width="360" height="124" /></a>
      ${top}
      <h1 class="title">${esc(p.heading)}</h1>
      <p class="text">${esc(p.text)}</p>${status}
      <div class="actions">${actions}</div>
      <ul class="chips" aria-label="Βρες μας">${chips}</ul>
    </main>
    <footer class="foot">
      <div class="mascot" aria-hidden="true"><img src="${MASCOT}" alt="" width="240" height="291" /></div>${p.foot ? "\n      " + p.foot : ""}
      <div class="counter">
        <p><strong>${esc(business.name)}</strong><span class="sep" aria-hidden="true">·</span><a href="${esc(directions)}" rel="noopener">${esc(address)}</a></p>
        <p>${hours}</p>
      </div>
    </footer>${script}
  </body>
</html>
`;
}

for (const p of PAGES) {
  const html = render(p);
  writeFileSync(resolve(root, p.out), html);
  console.log(`wrote ${p.out}  ${(Buffer.byteLength(html) / 1024).toFixed(1)} KB`);
}
