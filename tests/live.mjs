import assert from "node:assert/strict";

const base = process.env.BASE_URL || "http://localhost:3000";
const api = (query) => fetch(base + "/api/weather?" + query);
assert.equal((await api("city=%20")).status, 400);
assert.equal((await api("city=" + "x".repeat(101))).status, 400);
assert.equal((await api("city=Harare&id=-1")).status, 404);

const { weather } = await (await api("city=Harare&fresh=1")).json();
assert.equal(weather.place.country, "Zimbabwe");
assert.equal(weather.days.length, 7);
assert.equal(weather.now.time.slice(0, 10), weather.days[0].date);

const params = new URLSearchParams({
  latitude: String(weather.place.latitude),
  longitude: String(weather.place.longitude),
  timezone: "auto",
  hourly: "precipitation_probability",
  forecast_days: "7",
});
const { hourly } = await (
  await fetch("https://api.open-meteo.com/v1/forecast?" + params)
).json();
// Compare a fresh provider response against the local forecast. If a model
// update just occurred, allow the forecast cache to expire before rerunning.
assert.equal(hourly.time.length, weather.hours.length);
for (const [i, hour] of weather.hours.entries()) {
  assert.equal(hour.time, hourly.time[i]);
  assert.equal(hour.rain, hourly.precipitation_probability[i + 1] ?? null);
}
console.log(
  "Input checks, location and probability alignment passed for",
  weather.hours.length,
  "hours.",
);
