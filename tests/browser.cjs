const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.BASE_URL || "http://localhost:3000";
const live = process.argv.includes("--capture");
const start = Date.parse("2026-01-01T06:15Z");
const stamp = (t) => new Date(t).toISOString().slice(0, 16);
function fixture(t) {
  const zero = Date.parse(stamp(t).slice(0, 10) + "T00:00Z");
  const hours = Array.from({ length: 168 }, (_, i) => {
    const epoch = zero + i * 3600000;
    return {
      time: stamp(epoch),
      epoch,
      day: true,
      code: 1,
      temp: 20,
      rain: 20,
      wind: 10,
    };
  });
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = hours[i * 24].time.slice(0, 10);
    return {
      date,
      rise: date + "T05:10",
      set: date + "T18:33",
      code: 1,
      low: 12,
      high: 24,
      rain: 20,
    };
  });
  return {
    weather: {
      place: { name: "Harare", country: "Zimbabwe", id: 1 },
      zone: "UTC",
      days,
      hours,
      now: { ...hours[6], epoch: t, time: stamp(t) },
      feels: 20,
      humidity: 60,
      cloud: 30,
    },
  };
}
(async () => {
  const b = await chromium.launch(process.env.CI ? {} : { channel: "chrome" });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    let offline = false,
      t = start;
    if (!live) {
      await p.clock.install({ time: new Date(start) });
      await p.route("**/api/weather?*", (r) =>
        offline
          ? r.fulfill({ status: 503, json: { error: "Offline" } })
          : r.fulfill({ json: fixture(t) }),
      );
    }
    await p.goto(base);
    await p.waitForSelector("h1", { timeout: 60000 });
    await p.evaluate(() => document.fonts.ready);
    const shot = (name) =>
      p.screenshot({ path: "docs/" + name + ".png", fullPage: true });
    if (live) {
      await shot("today");
      await p.locator(".week button").nth(1).click();
      await shot("dashboard");
    }
    for (const width of [320, 390, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: 900 });
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "overflow at " + width,
      );
      if (width === 320 || width === 390) {
        const day = p.locator(".days button");
        await day.nth(1).click();
        assert.match(await p.innerText(".planner"), /Tomorrow/);
        await day.first().click();
      }
      if (width === 390 && live) {
        await p.locator(".days button").nth(1).click();
        await shot("mobile");
      }
    }
    await p.locator(".week button").nth(1).click();
    await p.locator(".picker button").nth(2).click();
    await p.getByRole("button", { name: "Wind", exact: true }).click();
    await p.locator(".planner summary").click();
    if (live) {
      await p.check(".distinct input");
      await shot("planner");
      console.log(await p.innerText(".result"));
    } else {
      assert.equal(await p.locator(".chosen").count(), 3);
      await p.check(".distinct input");
      assert.match(
        await p.locator(".ranks button").nth(1).innerText(),
        /09:00/,
      );
      await p.locator(".ranks button").nth(1).click();
      assert.match(await p.innerText(".result"), /Alternative/);
      await p.locator(".limits select").first().selectOption("10");
      assert.equal(await p.locator(".chosen").count(), 0);
      await p.locator(".limits select").first().selectOption("20");
      await p.locator(".units button").last().click();
      await p.click(".refresh");
      await p.waitForSelector(".refresh:enabled");
      assert.match(await p.innerText(".planner"), /Tomorrow/);
      assert.match(await p.innerText(".result"), /mph/);
      offline = true;
      await p.clock.fastForward(3600000);
      await p.getByText(/Outdated forecast/).waitFor();
      assert.equal(await p.locator(".chosen").count(), 0);
      await p.waitForSelector(".refresh:enabled");
      offline = false;
      t = start + 86400000;
      await p.clock.fastForward(23 * 3600000);
      await p.getByText(/Outdated forecast/).waitFor({ state: "hidden" });
      assert.match(await p.innerText(".planner"), /Today/);
    }
    assert.deepEqual(errors, []);
    console.log("Browser checks passed");
  } finally {
    await b.close();
  }
})();
