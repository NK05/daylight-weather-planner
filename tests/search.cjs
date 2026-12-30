// Optional live check. Requires Chrome and a running production server.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(60000);
    await page.goto(process.env.BASE_URL || "http://localhost:3000");
    await page.waitForSelector("h1");
    await page.fill("input", "Springfield");
    await page.press("input", "Enter");
    await page.waitForSelector(".results > button");
    const matches = page.locator(".results > button");
    assert.ok((await matches.count()) > 1);
    const name = (await matches.first().innerText()).split(",")[0];
    await matches.first().click();
    await page.locator("h1").filter({ hasText: name }).waitFor();
    await page.reload();
    await page.locator("h1").filter({ hasText: name }).waitFor();
    console.log(
      "City selection and persistence passed",
      await page.innerText("h1"),
    );
  } finally {
    await browser.close();
  }
})();
