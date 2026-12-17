import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: 1350, height: 950 } });
  p.setDefaultTimeout(15000);
  p.on("pageerror", (e) => console.error(e.message));
  const url = process.argv[2];
  await p.goto(url, { waitUntil: "networkidle" });
  assert.equal(await p.locator(".line b").count(), 5);
  assert.equal(await p.locator("html").getAttribute("data-theme"), null);
  await p.screenshot({ path: "../../work/light.png" });
  await p.getByLabel("Toggle theme").click();
  await p.getByText("Explore opportunities").click();
  await p.waitForURL("**/dashboard");
  await p.waitForLoadState("networkidle");
  assert.equal(await p.locator("html").getAttribute("data-theme"), "dark");
  console.log("rows", await p.locator(".line b").count());
  await p.getByLabel("Source", { exact: true }).selectOption("Hacker News");
  assert((await p.locator(".line b").count()) > 0);
  await p.getByLabel("Source", { exact: true }).selectOption("GitHub");
  await p.getByPlaceholder("Search opportunities").fill("worktree");
  assert.equal(await p.locator(".line b").count(), 1);
  await p.locator(".line b").first().click();
  await p.waitForLoadState("networkidle");
  assert.equal(await p.locator(".factor").count(), 6);
  await p.getByLabel("Save opportunity").click();
  await p.getByText("All opportunities", { exact: false }).first().click();
  await p.getByText("Saved 1").click();
  assert.equal(await p.locator(".line b").count(), 1);
  await p.setViewportSize({ width: 375, height: 812 });
  await p.screenshot({ path: "../../work/dark.png" });
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= 375));
  await p.getByText("Sign in", { exact: true }).first().click();
  await p.getByText("Create account").click();
  await p.locator("dialog input").first().waitFor();
  for (const link of ["/method", "/legal", "/sitemap.xml", "/robots.txt"])
    assert.equal((await p.request.get(url + link)).status(), 200);
  console.log("PASS");
} finally {
  await b.close();
}
