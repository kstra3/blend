# Blend Street Espresso · blendstreetespresso.gr

Vite + React + TypeScript site for Blend Street Espresso, Ταϋγέτου 6, Λαμία.

## Build and deploy

- `npm run dev` for local work.
- `npm run build` builds into `dist/` and prerenders the home page into
  `dist/index.html` (so Google and AI crawlers see the content without JavaScript).
- Live site: Hostinger deploys the branch `hostinger-dist`, which holds only the
  contents of `dist/`. After a build, push `dist/` to that branch and redeploy in
  hPanel > Advanced > Git. `main` does not deploy by itself.

## Business info, hours and menu (keep in sync with Google Business Profile)

The name, address, phone, hours and menu prices live in `src/data/business.ts`.
When any of them changes, also update:

- the JSON-LD in `index.html` and `links/index.html`
- `public/llms.txt`
- the Google Business Profile, so everything says the same thing

## Icons

Favicons and app icons are in `public/` (favicon.ico, favicon.svg,
apple-touch-icon.png, icon-192/512, maskable). The source vector of the mascot
icon is `design/blend-mascot-icon.svg`.
