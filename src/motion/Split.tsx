import { Fragment } from "react";

/**
 * Splits a heading into words and letters for the motion layer. The split
 * copy is aria-hidden; the parent element carries the real text in its
 * aria-label, and the plain text stays in the DOM for crawlers.
 */
export function Letters({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <span className="split" aria-hidden="true">
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="split-w">
            {Array.from(w).map((ch, j) => (
              <span key={j} className="split-c">
                {ch}
              </span>
            ))}
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );
}

/** Word-level split (each word rises inside its own mask). */
export function Words({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="split-w">
            <span className="split-c">{w}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}
