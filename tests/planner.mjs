import test from "node:test";
import assert from "node:assert/strict";
import {
  rank,
  defaults,
  isStale,
  localTime,
  selectedDay,
  focusOffset,
} from "../src/lib/planner.ts";
const date = "2026-01-01",
  at = (h) => date + "T" + String(h).padStart(2, "0") + ":00";
const day = { date, rise: date + "T05:12", set: date + "T18:33" };
const hours = Array.from({ length: 24 }, (_, i) => ({
  time: at(i),
  epoch: Date.parse(at(i) + "Z"),
  day: true,
  rain: 20,
  wind: 8,
  code: 2,
}));
const plan = (options = {}, data = hours, d = day, now = 0) =>
  rank(data, d, now, { ...defaults, ...options });
test("sunrise rounds up and sunset rounds down", () => {
  for (let duration = 1; duration <= 6; duration++) {
    const slots = plan({ duration });
    assert.equal(slots.length, 13 - duration);
    assert.equal(slots[0].start, at(6));
    assert.equal(slots.at(-1).end, at(18));
  }
  assert.equal(plan({}, hours, { ...day, set: at(18) }).at(-1).end, at(18));
  assert.equal(plan({}, hours, { ...day, rise: null }).length, 0);
});
test("limits include exact boundaries and exclude ongoing hours", () => {
  assert.equal(plan({ from: 10, until: 12, rain: 20, wind: 8 }).length, 1);
  for (const limits of [
    { duration: 7 },
    { duration: 0 },
    { wind: 7 },
    { rain: 19 },
    { from: 11, until: 12 },
  ])
    assert.deepEqual(plan(limits), []);
  assert.equal(plan({}, hours, day, hours[7].epoch + 1)[0].start, at(8));
});
test("missing, storm, clock jumps and repeated times", () => {
  for (const patch of [
    { rain: null },
    { code: 95 },
    { day: false },
    { time: at(8) },
    { time: at(10) },
    { epoch: 0 },
  ]) {
    assert.deepEqual(
      plan(
        { from: 8, until: 10 },
        hours.map((h, i) => (i === 9 ? { ...h, ...patch } : h)),
      ),
      [],
    );
  }
});
test("peak then wind then start, chart stays in range", () => {
  const data = hours.map((h, i) => ({
    ...h,
    wind: i === 16 ? 3 : 8,
    rain: i >= 15 ? 10 : 20,
  }));
  const slots = plan({ duration: 1 }, data);
  assert.deepEqual(
    slots.slice(0, 3).map((s) => s.start),
    [16, 15, 17].map(at),
  );
  assert.equal(focusOffset(hours, slots[0]), 15);
  assert.equal(focusOffset(hours.slice(15), slots[0]), 0);
});
test("local date rollover and stale forecasts", () => {
  assert.equal(
    localTime(Date.parse(at(23) + "Z"), "Africa/Harare"),
    "2026-01-02T01:00",
  );
  const tomorrow = { date: "2026-01-02" };
  assert.equal(selectedDay([day, tomorrow], date, tomorrow.date), tomorrow);
  assert.equal(isStale(2700000, 0), false);
  assert.equal(isStale(2700001, 0), true);
  assert.equal(isStale(0, 900001), true);
});

import { separateSlots } from "../src/lib/planner.ts";
test("distinct blocks retain the top pick and allow adjacent endpoints", () => {
  const options = plan({ duration: 3 });
  assert.deepEqual(
    separateSlots(options).map((s) => s.start),
    [6, 9, 12].map(at),
  );
  assert.deepEqual(separateSlots([]), []);
  const middle = options.find((s) => s.start === at(10));
  assert.deepEqual(
    separateSlots([middle, ...options]).map((s) => s.start),
    [10, 6, 13].map(at),
  );
});

import { wind } from "../src/lib/planner.ts";
import { boundedCache } from "../src/lib/cache.ts";
test("wind limits use original speed and show tenths", () => {
  const breezy = hours.map((h) => ({ ...h, wind: 10.4 }));
  assert.equal(wind(10.4, false), "10.4 km/h");
  assert.equal(wind(10, false), "10.0 km/h");
  assert.equal(wind(10.4, true), "6.5 mph");
  assert.equal(wind(10, true), "6.2 mph");
  assert.equal(plan({ wind: 10 }, breezy).length, 0);
  assert.ok(plan({ wind: 10.4 }, breezy).length);
});
test("cache shares pending loads, expires and respects manual refresh", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: 1000 });
  let count = 0;
  const run = async () => ++count,
    get = boundedCache(300000, 2);
  assert.deepEqual(await Promise.all([get("A", run), get("A", run)]), [1, 1]);
  t.mock.timers.tick(299999);
  assert.equal(await get("A", run), 1);
  t.mock.timers.tick(1);
  assert.equal(await get("A", run), 2);
  assert.equal(await get("A", run, true), 3);
  await get("B", run);
  await get("C", run);
  assert.equal(await get("A", run), 6);
});
test("failed or stale responses cannot poison retries", async () => {
  const get = boundedCache(300000, 3, (n) => n > 0);
  await assert.rejects(
    get("A", async () => {
      throw Error("offline");
    }),
  );
  assert.equal(await get("A", async () => 0), 0);
  assert.equal(await get("A", async () => 4), 4);
});
