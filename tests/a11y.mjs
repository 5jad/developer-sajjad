// Checks the built site in out/: axe rules, keyboard behaviour, overflow and touch targets,
// with the 3D scene running and without WebGL.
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
const browser = await chromium.launch({
  ...(existsSync(local) && { executablePath: local }),
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});

async function open(path, width, scene) {
  const context = await browser.newContext({ viewport: { width, height: 700 }, reducedMotion: "reduce" });
  if (!scene) await context.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => message.type() === "error" && !/WebGL/.test(message.text()) && errors.push(message.text()));
  await page.goto(base + path, { waitUntil: "networkidle" });
  if (scene) await page.waitForSelector("[data-mode=world]", { timeout: 60000 });
  return { context, page, errors };
}

async function audit(page, name) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`), [], name);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: horizontal overflow`);
  const cut = await page.$$eval("header a, header button", (nodes) =>
    nodes.filter((n) => n.offsetWidth && (n.getBoundingClientRect().left < 0 || n.getBoundingClientRect().right > innerWidth)).map((n) => n.textContent));
  assert.deepEqual(cut, [], `${name}: header item cut off`);
  const small = await page.$$eval("a, button", (nodes) =>
    nodes.filter((n) => !n.matches(".sr-only") && n.offsetWidth && (n.offsetHeight < 44 || n.offsetWidth < 44)).map((n) => n.textContent),
  );
  assert.deepEqual(small, [], `${name}: targets under 44px`);
}

async function checkPage(path, width, scene) {
  const name = `${path} ${width}px ${scene ? "scene" : "plain"}`;
  const { context, page, errors } = await open(path, width, scene);
  await audit(page, name);
  if (path !== "/404.html") {
    // Every heading must be readable when nothing draws the titles.
    if (!scene) assert.ok(await page.$$eval("main h1, main h2", (nodes) => nodes.every((n) => n.checkVisibility({ opacityProperty: true }))), `${name}: hidden heading`);
    for (const id of ["kashad", "certificates"]) {
      const dialog = page.locator(`#${id} dialog`);
      await page.locator(`#${id} button`).first().focus();
      await page.keyboard.press("Enter");
      assert.ok(await dialog.isVisible(), `${name}: ${id} opens`);
      await audit(page, `${name} ${id}`);
      await page.keyboard.press("Escape");
      assert.ok(!(await dialog.isVisible()), `${name}: Escape closes ${id}`);
      assert.ok(await page.evaluate((id) => document.activeElement.closest(`#${id}`) !== null, id), `${name}: focus returns to ${id}`);
    }
  }
  assert.deepEqual(errors, [], `${name}: console errors`);
  await context.close();
}

async function checkKeyboard() {
  const { context, page } = await open("/", 800, true);
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute("href")), "#awj", "skip link comes first");
  await page.locator(".hold").focus();
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => scrollY > 300, null, { timeout: 15000 });
  const motion = page.locator("header button");
  const before = await motion.textContent();
  await motion.click();
  await page.waitForFunction((text) => document.querySelector("header button").textContent !== text, before);
  await context.close();
}

/** Stopping anywhere between two chapters must settle on one, with its caption in place. */
async function checkRest() {
  const { context, page } = await open("/", 390, true);
  for (const part of [0.3, 0.5, 0.7]) {
    await page.evaluate((f) => scrollTo({ top: document.getElementById("questguard").offsetTop - innerHeight * (1 - f), behavior: "instant" }), part);
    await page.waitForFunction((id) => {
      const shown = document.querySelectorAll("main section:not([data-away])");
      const box = shown[0]?.firstElementChild.getBoundingClientRect();
      return shown.length === 1 && shown[0].id === id && box.top === 0 && box.bottom === innerHeight;
    }, part < 0.5 ? "kashad" : "questguard", { timeout: 15000 });
  }
  await context.close();
}

/** On a phone, only the button opens the door: dragging on the scene must not. It works again on return. */
async function checkDoor() {
  const context = await browser.newContext({ viewport: { width: 390, height: 690 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  const session = await context.newCDPSession(page);
  const touch = (type, x, y) => session.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  await page.goto(base);
  await page.waitForSelector("[data-mode=world]", { timeout: 60000 });
  await page.waitForTimeout(500);
  await touch("touchStart", 195, 420);
  for (let y = 390; y > 90; y -= 30) await touch("touchMove", 195, y);
  await touch("touchEnd");
  await page.waitForTimeout(800);
  assert.equal(await page.evaluate(() => scrollY), 0, "dragging on the scene does not enter");
  for (const visit of ["first", "second"]) {
    const box = await page.locator(".hold").boundingBox();
    await touch("touchStart", box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForFunction(() => scrollY > 300, null, { timeout: 45000 }).catch(() => assert.fail(`${visit} hold does not enter`));
    await touch("touchEnd");
    await page.waitForTimeout(1500);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForFunction(() => scrollY === 0 && !document.querySelector("#start[data-away]") && Number(document.querySelector(".hold").style.getPropertyValue("--p")) === 0, null, { timeout: 30000 });
  }
  await context.close();
}

try {
  const plain = [], scenes = [checkDoor, checkKeyboard, checkRest];
  for (const width of [320, 768, 1280]) {
    for (const path of ["/", "/en/"]) {
      plain.push(() => checkPage(path, width, false));
      scenes.push(() => checkPage(path, width, true));
    }
    plain.push(() => checkPage("/404.html", width, false));
  }
  // Software rendering is heavy, so scenes run two at a time.
  const run = async (queue) => { while (queue.length) await queue.shift()(); };
  await Promise.all([run(plain), run(scenes), run(scenes)]);
  console.log("All accessibility checks passed.");
} finally {
  await browser.close();
  server.close();
}
