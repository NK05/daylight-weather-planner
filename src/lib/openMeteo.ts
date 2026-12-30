import { normalize } from "./normalize";
import type { Report, Location } from "./planner";
const geo = "https://geocoding-api.open-meteo.com/v1/search";
const forecast = "https://api.open-meteo.com/v1/forecast";
async function read(
  base: string,
  params: Record<string, string>,
  seconds: number,
) {
  const url = base + "?" + new URLSearchParams(params);
  const res = await fetch(url, {
    signal: AbortSignal.timeout(15000),
    ...(seconds
      ? { next: { revalidate: seconds } }
      : { cache: "no-store" as const }),
  });
  if (!res.ok) throw Error("Provider unavailable");
  return res.json();
}
function number(v: unknown, min = -Infinity, max = Infinity) {
  if (typeof v !== "number" || !Number.isFinite(v) || v < min || v > max)
    throw Error("Invalid observation");
  return v;
}
export async function places(city: string): Promise<Location[]> {
  const data = await read(
    geo,
    { name: city, count: "6", language: "en" },
    86400,
  );
  if (!data.results) return [];
  return data.results.map((x: Location) => {
    if (typeof x.name !== "string" || typeof x.country !== "string")
      throw Error("Invalid place");
    return {
      id: number(x.id),
      name: x.name,
      country: x.country,
      admin1: typeof x.admin1 === "string" ? x.admin1 : undefined,
      latitude: number(x.latitude, -90, 90),
      longitude: number(x.longitude, -180, 180),
    };
  });
}
export async function report(place: Location): Promise<Report> {
  const common = "temperature_2m,wind_speed_10m,weather_code,is_day";
  const raw = await read(
    forecast,
    {
      latitude: String(place.latitude),
      longitude: String(place.longitude),
      timezone: "auto",
      forecast_days: "7",
      timeformat: "unixtime",
      current:
        common + ",apparent_temperature,relative_humidity_2m,cloud_cover",
      hourly: common + ",precipitation_probability",
      daily:
        "temperature_2m_min,temperature_2m_max,sunrise,sunset,weather_code,precipitation_probability_max",
    },
    0,
  );
  return normalize(raw, place);
}
