import { useEffect, useState } from "react";
import { business } from "../data/business";

/**
 * "Open now" status in Greek time, read from business.hours.
 * The hook returns null until the component has mounted, so the prerendered
 * HTML never contains a status that is stale by the time someone reads it.
 */

const DAYS = ["Κυριακή", "Δευτέρα", "Τρίτη", "Τετάρτη", "Πέμπτη", "Παρασκευή", "Σάββατο"];
const toMin = (t: string) => {
  const [h, m] = t.trim().split(":").map(Number);
  return h * 60 + (m || 0);
};
const fmt = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** [open, close] in minutes for each weekday, 0 = Sunday; null = closed all day */
export const openingMinutes: ([number, number] | null)[] = (() => {
  const week: ([number, number] | null)[] = Array(7).fill(null);
  for (const { label, time } of business.hours) {
    const [from, to = from] = label.split(/\s*[–-]\s*/).map((d) => DAYS.indexOf(d.trim()));
    const [open, close] = time.split(/\s*[–-]\s*/).map(toMin);
    if (from < 0 || to < 0) continue;
    for (let d = from; ; d = (d + 1) % 7) {
      week[d] = [open, close];
      if (d === to) break;
    }
  }
  return week;
})();

export type OpenState = { open: boolean; text: string };

export function computeOpenState(now: Date = new Date()): OpenState {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Athens",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  const minutes = Number(get("hour")) * 60 + Number(get("minute"));

  const today = openingMinutes[day];
  if (today && minutes >= today[0] && minutes < today[1]) {
    return { open: true, text: `κλείνει ${fmt(today[1])}` };
  }
  // next opening: later today, or the first day after that has hours
  if (today && minutes < today[0]) return { open: false, text: `ανοίγει ${fmt(today[0])}` };
  for (let k = 1; k <= 7; k++) {
    const next = openingMinutes[(day + k) % 7];
    if (next) {
      const when = k === 1 ? "αύριο" : DAYS[(day + k) % 7];
      return { open: false, text: `ανοίγει ${when} ${fmt(next[0])}` };
    }
  }
  return { open: false, text: "" };
}

export function useOpenNow(): OpenState | null {
  const [state, setState] = useState<OpenState | null>(null);
  useEffect(() => {
    const update = () => setState(computeOpenState());
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);
  return state;
}
