import { boundedCache } from "@/lib/cache";
import { localTime, isStale, type Report, type Location } from "@/lib/planner";
const locations = boundedCache<Location[]>(
  3600000,
  128,
  (items) => items.length > 0,
);
const forecasts = boundedCache<Report>(
  300000,
  64,
  (r, now) =>
    !isStale(now, r.now.epoch) &&
    localTime(now, r.zone).slice(0, 10) === r.days[0].date,
);
import { places, report } from "@/lib/openMeteo";
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const city = params.get("city")?.trim().replace(/\s+/g, " ") || "";
  const id = params.get("id");
  if (city.length < 2 || city.length > 100)
    return Response.json(
      { error: "Enter a city name with 2 to 100 characters." },
      { status: 400 },
    );
  try {
    const matches = await locations(city.toLowerCase(), () => places(city));
    if (!matches.length)
      return Response.json(
        { error: "No matching places. Try another spelling." },
        { status: 404 },
      );
    if (params.has("search")) return Response.json({ matches });
    const place = id ? matches.find((x) => String(x.id) === id) : matches[0];
    if (!place)
      return Response.json(
        { error: "Search again to select this location." },
        { status: 404 },
      );
    // Render handles city selection. The browser fetches the public forecast
    // directly because upstream forecast requests fail from this service.
    if (process.env.RENDER === "true")
      return Response.json({ place, source: "browser" });
    try {
      return Response.json({
        weather: await forecasts(
          String(place.id),
          () => report(place),
          params.get("fresh") === "1",
        ),
      });
    } catch {
      return Response.json(
        { place, error: "The server could not retrieve the forecast." },
        { status: 502, headers: { "Cache-Control": "no-store" } },
      );
    }
  } catch {
    return Response.json(
      { error: "Forecast unavailable. Please try again." },
      { status: 502 },
    );
  }
}
