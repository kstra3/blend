// Business details for the legal pages (/privacy/, /cookies/, /terms/).
//
// ┌──────────────────────────────────────────────────────────────────────────┐
// │ Συμπλήρωσε τα παρακάτω με τα πραγματικά στοιχεία της επιχείρησης.        │
// │ Όσο μια τιμή ξεκινά με "[", εμφανίζεται στις σελίδες ως κίτρινη ένδειξη  │
// │ «[...]», ώστε να φαίνεται ότι λείπει. Μετά τρέξε `npm run build`.        │
// └──────────────────────────────────────────────────────────────────────────┘
//
// The values are written into the HTML at build time by the `legalOwner`
// plugin in vite.config.ts (tokens like {{owner.entity}}), so the pages stay
// static and readable without JavaScript.
export const OWNER = {
  /** Νόμιμη επωνυμία (π.χ. «Ιωάννης Παπαδόπουλος» ή «ΧΧΧ Ι.Κ.Ε.») */
  entity: "[ΕΠΩΝΥΜΙΑ ΕΠΙΧΕΙΡΗΣΗΣ]",
  /** ΑΦΜ */
  vat: "[ΑΦΜ]",
  /** ΔΟΥ */
  taxOffice: "[ΔΟΥ]",
  /** Email επικοινωνίας για θέματα απορρήτου και όρων */
  email: "[EMAIL]",
  /** Διάρκεια διατήρησης δεδομένων στο GA4 (Admin → Data retention): «2 μήνες» ή «14 μήνες» */
  gaRetention: "[ΔΙΑΡΚΕΙΑ ΔΙΑΤΗΡΗΣΗΣ GA4]",
} as const;

export type OwnerKey = keyof typeof OWNER;
