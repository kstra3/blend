import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App";

// Used at build time only (scripts/prerender.mjs) to write the page's HTML
// into dist/index.html, so search engines and AI crawlers that do not run
// JavaScript still see the full content.
export function render() {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
