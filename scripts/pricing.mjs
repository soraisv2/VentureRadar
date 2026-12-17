import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: 1360, height: 960 } });
  p.setDefaultTimeout(9000);
  await p.goto(process.argv[2] + "/pricing", { waitUntil: "networkidle" });
  assert.equal(await p.locator(".offer").count(), 3);
  await p.screenshot({ path: "../../work/plans.png" });
  await p.locator(".offer").first().locator("button").click();
  await p.locator("dialog input[type=email]").waitFor();
  await p.keyboard.press("Escape");
  await p.locator(".switch button").first().click();
  assert.match(await p.locator(".feature").innerText(), /42 less/);
  await p.setViewportSize({ width: 360, height: 800 });
  await p.locator(".switch button").last().click();
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= 360));
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    p.getByText("Download notebook").click(),
  ]);
  await file.saveAs("../../work/test-offline.html");
  await p.goto(
    new URL("../../../work/test-offline.html", import.meta.url).href,
  );
  await p.fill("#topic", "Invoicing");
  await p.fill("#note", "Delayed reconciliation");
  await p.getByText("Save note").click();
  await p.reload();
  await p.getByText("Prepare AI prompt").click();
  assert.match(
    await p.locator("article textarea").inputValue(),
    /Delayed reconciliation/,
  );
  console.log("Pricing and offline notebook OK");
} finally {
  await b.close();
}
