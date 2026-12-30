import type { Location, Report, Day, Hour } from "./planner";
type Raw = {
  timezone: string;
  current: Record<string, number>;
  daily: Record<string, number[]>;
  hourly: Record<string, number[]>;
};
function num(x: unknown, min = -Infinity, max = Infinity) {
  if (typeof x !== "number" || !Number.isFinite(x) || x < min || x > max)
    throw Error("Incomplete forecast");
  return x;
}
const pct = (x: unknown) => (x == null ? null : num(x, 0, 100));
export function normalize(raw: Raw, place: Location): Report {
  const { timezone: zone, current: c, hourly: h, daily: d } = raw;
  if (
    !zone ||
    !Array.isArray(d.time) ||
    d.time.length !== 7 ||
    !Array.isArray(h.time) ||
    h.time.length < 160 ||
    h.time.length > 180
  )
    throw Error("Incomplete week");
  const formatter = new Intl.DateTimeFormat("sv-SE", {
    timeZone: zone,
    dateStyle: "short",
    timeStyle: "short",
    hourCycle: "h23",
  });
  const stamp = (seconds: number) =>
    formatter.format(num(seconds) * 1000).replace(" ", "T");
  const days: Day[] = d.time.map((seconds, i) => ({
    date: stamp(num(seconds) + 43200).slice(0, 10),
    low: num(d.temperature_2m_min[i]),
    high: num(d.temperature_2m_max[i]),
    code: num(d.weather_code[i]),
    rise: d.sunrise?.[i] ? stamp(d.sunrise[i]) : null,
    set: d.sunset?.[i] ? stamp(d.sunset[i]) : null,
    rain: pct(d.precipitation_probability_max?.[i]),
  }));
  if (
    days[0].date !== stamp(c.time).slice(0, 10) ||
    days.some(
      (d, i) =>
        d.low > d.high ||
        (i > 0 &&
          Date.parse(d.date) - Date.parse(days[i - 1].date) !== 86400000),
    )
  )
    throw Error("Inconsistent dates");
  const hours: Hour[] = h.time.map((seconds, i) => {
    if (i && seconds <= h.time[i - 1]) throw Error("Unordered forecast");
    return {
      time: stamp(seconds),
      epoch: seconds * 1000,
      temp: num(h.temperature_2m[i]),
      code: num(h.weather_code[i]),
      wind: num(h.wind_speed_10m[i], 0),
      day: num(h.is_day[i], 0, 1) === 1,
      // The provider labels precipitation probability at the end of the interval.
      rain:
        h.time[i + 1] - seconds === 3600
          ? pct(h.precipitation_probability?.[i + 1])
          : null,
    };
  });
  return {
    place,
    zone,
    days,
    hours,
    now: {
      time: stamp(c.time),
      epoch: c.time * 1000,
      temp: num(c.temperature_2m),
      wind: num(c.wind_speed_10m, 0),
      code: num(c.weather_code),
      day: num(c.is_day, 0, 1) === 1,
      rain: null,
    },
    cloud: num(c.cloud_cover, 0, 100),
    feels: num(c.apparent_temperature),
    humidity: num(c.relative_humidity_2m, 0, 100),
  };
}
