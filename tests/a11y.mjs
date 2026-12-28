// Checks the built site in out/: axe rules, keyboard behaviour, overflow and touch targets.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import http from "node:http";

import { AxeBuilder } from "@axe-core/playwright";
import { chromium } from "playwright-core";
import handler from "serve-handler";

const server = http.createServer((req, res) => handler(req, res, { public: "out", trailingSlash: true }));
await new Promise((resolve) => server.listen(0, resolve));
const base = `http://localhost:${server.address().port}`;
const local = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(existsSync(local) ? { executablePath: local } : {});

try {
  for (const path of ["/", "/en/", "/404.html"]) {
    for (const theme of ["dark", "light"]) {
      for (const width of [320, 768, 1280]) {
        const name = `${path} ${theme} ${width}px`;
        const context = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: "reduce" });
        await context.addInitScript((value) => localStorage.setItem("theme", value), theme);
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
        await page.goto(base + path, { waitUntil: "networkidle" });

        const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`), [], name);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: horizontal overflow`);
        const small = await page.$$eval("a, button", (nodes) =>
          nodes.filter((n) => !n.matches(".sr-only") && n.offsetParent && (n.offsetHeight < 44 || n.offsetWidth < 44)).map((n) => n.textContent),
        );
        assert.deepEqual(small, [], `${name}: targets under 44px`);
        assert.deepEqual(errors, [], `${name}: console errors`);
        await context.close();
      }
    }
  }

  const page = await browser.newPage({ viewport: { width: 375, height: 800 } });
  await page.goto(base, { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute("href")), "#main", "skip link comes first");
  const menu = page.locator("[aria-controls=site-nav]");
  await menu.focus();
  await page.keyboard.press("Enter");
  assert.ok(await page.locator("#site-nav").isVisible(), "menu opens");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  assert.ok(!(await page.locator("#site-nav").isVisible()), "Escape closes the menu");
  assert.ok(await menu.evaluate((node) => node === document.activeElement), "focus returns to the menu button");
  await page.locator("[aria-pressed]").click();
  await page.reload();
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), "light", "theme is remembered");
  console.log("All accessibility checks passed.");
} finally {
  await browser.close();
  server.close();
}
