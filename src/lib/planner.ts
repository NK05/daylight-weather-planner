export type Hour = {
  time: string;
  epoch: number;
  temp: number;
  code: number;
  wind: number;
  rain: number | null;
  day: boolean;
};
export type Day = {
  date: string;
  low: number;
  high: number;
  code: number;
  rise: string | null;
  set: string | null;
  rain: number | null;
};
export type Location = {
  id: number;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
};
export type Report = {
  place: Location;
  zone: string;
  now: Hour;
  feels: number;
  humidity: number;
  cloud: number;
  days: Day[];
  hours: Hour[];
};
export type Limits = {
  duration: number;
  rain: number;
  wind: number;
  from: number;
  until: number;
};
export const defaults: Limits = {
  duration: 2,
  rain: 100,
  wind: Infinity,
  from: 0,
  until: 24,
};
export type Slot = { start: string; end: string; peak: number; wind: number };
export function localTime(epoch: number, zone: string) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: zone,
    dateStyle: "short",
    timeStyle: "short",
    hourCycle: "h23",
  })
    .format(epoch)
    .replace(" ", "T");
}
export function dayLabel(date: string, today: string) {
  const diff = (Date.parse(date) - Date.parse(today)) / 86400000;
  return diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : dateLabel(date);
}
export function selectedDay(days: Day[], selected: string, today: string) {
  return (
    days.find((d) => d.date === selected && selected >= today) ??
    days.find((d) => d.date >= today)
  );
}
export function isStale(now: number, forecast: number) {
  return now - forecast > 45 * 60000 || forecast - now > 15 * 60000;
}
const timeOf = (date: string, hour: number) =>
  date + "T" + String(hour).padStart(2, "0") + ":00";
export function rank(hours: Hour[], d: Day, now: number, limits: Limits) {
  const { duration, from, until } = limits;
  const all: Slot[] = [];
  if (
    !d.rise ||
    !d.set ||
    !Number.isInteger(duration) ||
    duration < 1 ||
    duration > 6 ||
    from >= until
  )
    return all;
  const earliest = timeOf(d.date, from),
    latest = timeOf(d.date, until);
  for (let i = 0; i + duration < hours.length; i++) {
    const first = hours[i],
      end = hours[i + duration].time;
    if (
      first.epoch < now ||
      first.time < d.rise ||
      first.time < earliest ||
      end > d.set ||
      end > latest
    )
      continue;
    const block = hours.slice(i, i + duration);
    // Both absolute time and wall time must be consecutive. Skip a DST change.
    if (
      block.some((h, j) => {
        const next = hours[i + j + 1];
        return (
          !h.day ||
          h.rain === null ||
          !Number.isFinite(h.rain) ||
          h.code >= 95 ||
          !Number.isFinite(h.wind) ||
          h.rain > limits.rain ||
          h.wind > limits.wind ||
          next.epoch - h.epoch !== 3600000 ||
          Date.parse(next.time + "Z") - Date.parse(h.time + "Z") !== 3600000
        );
      })
    )
      continue;
    all.push({
      start: first.time,
      end,
      peak: Math.max(...block.map((h) => h.rain ?? 0)),
      wind: Math.max(...block.map((h) => h.wind)),
    });
  }
  return all.sort(
    (a, b) =>
      a.peak - b.peak || a.wind - b.wind || a.start.localeCompare(b.start),
  );
}
export function focusOffset(hours: Hour[], slot: Slot | undefined, count = 8) {
  if (!slot) return 0;
  const index = hours.findIndex((h) => h.time === slot.start);
  return Math.max(0, Math.min(index - 1, hours.length - count));
}
export const temp = (v: number, imperial: boolean) =>
  Math.round(imperial ? v * 1.8 + 32 : v) + "°";
export const wind = (v: number, imperial: boolean) =>
  (imperial ? v / 1.609344 : v).toFixed(1) + (imperial ? " mph" : " km/h");
export const chance = (x: number | null) => (x === null ? "—" : x + "%");
export const clock = (x: string | null) => x?.slice(11, 16) || "—";
export function dateLabel(date: string, full = false) {
  return new Date(date + "T12:00Z").toLocaleDateString("en-GB", {
    timeZone: "UTC",
    weekday: full ? "long" : "short",
    day: "numeric",
    month: "short",
  });
}

export function separateSlots(ranked: Slot[]) {
  const result: Slot[] = [];
  for (const slot of ranked) {
    if (
      result.every(
        (other) => slot.start >= other.end || slot.end <= other.start,
      )
    )
      result.push(slot);
    if (result.length === 3) break;
  }
  return result;
}
