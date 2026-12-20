import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 950 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  p.setDefaultTimeout(5000);
  const errors = [];
  p.on("pageerror", (err) => errors.push(err.message));
  await p.goto(process.env.APP_URL || "http://localhost:5173");
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  await p.waitForSelector("article");
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "test-home.png" });
  assert.equal(await p.locator("article").count(), 18);
  await click("Save Pixel Art");
  await click("Add Pixel Art to prompt builder");
  await p.reload();
  await click("Prompt builder");
  await p.locator("dialog .primary").click();
  assert.match(
    await p.evaluate(() => navigator.clipboard.readText()),
    /16-bit/,
  );
  await click("Close");
  await p.locator("nav button").nth(1).click();
  assert.equal(await p.locator("article").count(), 1);
  await p.locator(".search input").fill("blurry background");
  await click("Depth of Field");
  await click("Close");
  await click("Clear search");
  await p.locator("nav button").first().click();
  console.log("Total", await p.locator("article").count());
  await p.evaluate(async () =>
    Promise.all(
      Array.from(document.images, (img) => {
        img.loading = "eager";
        return img.decode();
      }),
    ),
  );
  assert.equal(await p.locator("img").count(), 36);
  const audio = p.locator("article .audio");
  assert.equal(await audio.count(), 25);
  for (const button of await audio.all()) {
    await button.click();
    assert.match(await button.getAttribute("aria-label"), /^Stop/);
  }
  await click("List view");
  await p.locator("nav").getByText("Art Styles").click();
  await click("Grid view");
  await click("3D");
  assert.equal(await p.locator("article").count(), 5);
  await p.setViewportSize({ width: 375, height: 812 });
  await p.screenshot({ path: "test-mobile.png" });
  await click("Open navigation");
  await click("Lighting");
  await click("Spotlight");
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    375,
  );
  assert.deepEqual(errors, []);
  console.log("Passed");
} finally {
  await browser.close();
}
