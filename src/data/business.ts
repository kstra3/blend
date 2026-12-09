// Single source of truth for NAP (name, address, phone), hours and menu.
// Keep it identical to the Google Business Profile. If you change something
// here, also update public/llms.txt and the JSON-LD in index.html / links/index.html.

export const business = {
  name: "Blend Street Espresso",
  url: "https://blendstreetespresso.gr/",
  street: "Ταϋγέτου 6",
  city: "Λαμία",
  postalCode: "35100",
  phoneDisplay: "22310 42200",
  phoneHref: "tel:+302231042200",
  mapsUrl: "https://maps.google.com/?cid=10681557245944897703",
  instagram: "https://www.instagram.com/blend_street_espresso_/",
  tiktok: "https://www.tiktok.com/@blend_street_espresso_",
  // TODO(Dimo): βάλε το ακριβές link του καταστήματος στη Wolt
  // (π.χ. https://wolt.com/el/grc/lamia/restaurant/blend-street-espresso).
  // Μέχρι τότε ανοίγει τη Wolt στη Λαμία.
  woltUrl: "https://wolt.com/el/grc/lamia",
  directionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=Blend+Street+Espresso,+%CE%A4%CE%B1%CF%8B%CE%B3%CE%AD%CF%84%CE%BF%CF%85+6,+%CE%9B%CE%B1%CE%BC%CE%AF%CE%B1",
  hours: [
    { label: "Δευτέρα – Σάββατο", time: "05:00 – 21:00" },
    { label: "Κυριακή", time: "07:00 – 21:00" },
  ],
};

export type MenuItem = { name: string; price: string };
export type MenuSection = { title: string; items: MenuItem[] };

export const coffeeMenu: MenuSection = {
  title: "Καφέδες & ροφήματα (Quick)",
  items: [
    { name: "Double Espresso", price: "2,00 €" },
    { name: "Freddo Espresso", price: "2,00 €" },
    { name: "Freddo Cappuccino", price: "2,00 €" },
    { name: "Double Cappuccino", price: "2,20 €" },
    { name: "Cappuccino Classico", price: "2,00 €" },
    { name: "Double Americano", price: "2,00 €" },
    { name: "Filter Coffee", price: "2,00 €" },
    { name: "Σοκολάτα ζεστή / κρύα", price: "2,50 €" },
    { name: "Καθιστικό (επιπλέον)", price: "+0,50 €" },
  ],
};

export const foodMenu: MenuSection = {
  title: "Φαγητό (Picks)",
  items: [
    { name: "Μπαγκέτα λευκή", price: "2,50 €" },
    { name: "Μπαγκέτα ολικής", price: "2,50 €" },
    { name: "Τορτίγια κοτόπουλο", price: "2,50 €" },
    { name: "Τορτίγια γαλοπούλα", price: "2,50 €" },
    { name: "Κρουασάν αλμυρό", price: "2,50 €" },
    { name: "Κρουασάν γλυκό", price: "2,50 €" },
    { name: "Κουλούρι Θεσσαλονίκης", price: "1,00 €" },
    { name: "Μάφινς", price: "1,50 €" },
    { name: "Σνακς", price: "1,50 €" },
  ],
};

// Opening hours in minutes after midnight, Greek local time. 0 = Sunday.
// Mirrors business.hours above and the JSON-LD in index.html.
export const openingMinutes: Record<number, [number, number]> = {
  0: [7 * 60, 21 * 60],
  1: [5 * 60, 21 * 60],
  2: [5 * 60, 21 * 60],
  3: [5 * 60, 21 * 60],
  4: [5 * 60, 21 * 60],
  5: [5 * 60, 21 * 60],
  6: [5 * 60, 21 * 60],
};
