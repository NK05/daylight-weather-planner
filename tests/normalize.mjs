import test from "node:test";
import assert from "node:assert/strict";
import { normalize } from "../src/lib/normalize.ts";

test("End-of-hour probabilities, nulls, local date and invalid inputs", () => {
  const start = Date.parse("2026-01-01T22:00Z") / 1000;
  const series = (value) => Array(168).fill(value);
  const raw = {
    timezone: "Africa/Harare",
    current: {
      time: start,
      temperature_2m: 21,
      wind_speed_10m: 9,
      weather_code: 2,
      apparent_temperature: 22,
      relative_humidity_2m: 40,
      cloud_cover: 30,
      is_day: 0,
    },
    daily: {
      time: Array.from({ length: 7 }, (_, i) => start + i * 86400),
      temperature_2m_min: series(13),
      temperature_2m_max: series(28),
      weather_code: series(2),
    },
    hourly: {
      time: series(0).map((_, i) => start + i * 3600),
      temperature_2m: series(21),
      wind_speed_10m: series(9),
      weather_code: series(2),
      is_day: series(1),
      precipitation_probability: series(15),
    },
  };
  raw.hourly.precipitation_probability[1] = 40;
  raw.hourly.precipitation_probability[2] = null;
  const report = normalize(raw, {});
  assert.equal(report.days[0].date, "2026-01-02");
  assert.equal(report.hours[0].time, "2026-01-02T00:00");
  assert.equal(report.hours[0].rain, 40);
  assert.equal(report.hours[1].rain, null);
  assert.equal(report.hours.at(-1).rain, null);
  raw.hourly.wind_speed_10m[0] = -1;
  assert.throws(() => normalize(raw, {}));
});
