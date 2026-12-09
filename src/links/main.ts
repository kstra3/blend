import "./links.css";

// Open/closed badge, computed in Greek local time.
// Hours mirror the Visit section of the main site.
const HOURS: Record<number, [number, number]> = {
  0: [7 * 60, 21 * 60], // Sunday
  1: [5 * 60, 21 * 60],
  2: [5 * 60, 21 * 60],
  3: [5 * 60, 21 * 60],
  4: [5 * 60, 21 * 60],
  5: [5 * 60, 21 * 60],
  6: [5 * 60, 21 * 60],
};

function athensNow(): { day: number; minutes: number } {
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

const status = document.getElementById("status");
if (status) {
  const { day, minutes } = athensNow();
  const [open, close] = HOURS[day] ?? [0, 0];
  const isOpen = minutes >= open && minutes < close;
  status.textContent = isOpen ? "Ανοιχτά τώρα" : "Κλειστά τώρα";
  status.classList.add(isOpen ? "status--open" : "status--closed");
  status.hidden = false;
}
