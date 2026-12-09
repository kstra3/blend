import { useEffect, useState } from "react";
import { openingMinutes } from "../data/business";

export type OpenState = {
  /** null until mounted, so the prerendered HTML never shows a stale status */
  isOpen: boolean | null;
  /** 0 = Sunday, in Greek local time */
  today: number | null;
  /** short line such as "κλείνει 21:00" or "ανοίγει 05:00" */
  note: string;
};

const fmt = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

function athensNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Athens",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return {
    day: days.indexOf(get("weekday")),
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export function computeOpenState(): OpenState {
  const { day, minutes } = athensNow();
  const [open, close] = openingMinutes[day] ?? [0, 0];
  if (minutes >= open && minutes < close) {
    return { isOpen: true, today: day, note: `κλείνει ${fmt(close)}` };
  }
  const nextDay = minutes < open ? day : (day + 1) % 7;
  const nextOpen = openingMinutes[nextDay]?.[0] ?? 0;
  const when = nextDay === day ? "" : "αύριο ";
  return { isOpen: false, today: day, note: `ανοίγει ${when}${fmt(nextOpen)}` };
}

export function useOpenNow(): OpenState {
  const [state, setState] = useState<OpenState>({ isOpen: null, today: null, note: "" });

  useEffect(() => {
    const update = () => setState(computeOpenState());
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);

  return state;
}
