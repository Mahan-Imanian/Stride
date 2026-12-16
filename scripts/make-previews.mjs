import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const BASE = process.env.BASE ?? "http://localhost:4173/Stride/";
const CHROME = process.env.CHROME_PATH;
const out = fileURLToPath(new URL("../public/", import.meta.url));

if (!CHROME) {
  console.error("Set CHROME_PATH to a Chrome or Chromium executable.");
  process.exit(1);
}

const html = await (await fetch(`${BASE}sitemap.xml`)).text();
const slugs = [...html.matchAll(/\/algorithms\/([^/<]+)\/<\/loc>/g)].map((m) => m[1]);
const SITE_FIGURE = "dijkstra-vs-a-star";
const jobs = [
  ...slugs.map((slug) => ({ from: slug, file: `og/${slug}.png` })),
  { from: SITE_FIGURE, file: "og/algorithms.png", title: "18 algorithms you can step through" },
  {
    from: SITE_FIGURE,
    file: "og.png",
    title: "See the queue, heap or call stack behind every step",
  },
];

mkdirSync(`${out}og`, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630 });
await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]);
// The picture in the HTML is what gets drawn, so the live player must not replace it.
await page.setRequestInterception(true);
page.on("request", (r) => (/\/assets\/.*\.js$/.test(r.url()) ? r.abort() : r.continue()));
for (const job of jobs) {
  await page.goto(`${BASE}algorithms/${job.from}/`, { waitUntil: "networkidle0" });
  await page.evaluate((title) => {
    const card = document.createElement("div");
    card.style.cssText =
      "width:1200px;height:630px;display:flex;flex-direction:column;padding:44px 56px 48px;gap:30px";
    const head = document.createElement("div");
    head.style.cssText = "display:flex;align-items:center;gap:18px";
    const logo = document.querySelector("header svg").cloneNode(true);
    logo.style.cssText = "width:56px;height:56px;flex:none";
    const name = document.createElement("strong");
    name.textContent =
      title ?? document.querySelector('[aria-current="page"]:is(span)').textContent;
    name.style.cssText = "font-size:44px;line-height:1.1;letter-spacing:-0.01em;flex:1";
    const brand = document.createElement("span");
    brand.textContent = "Stride";
    brand.style.cssText = "font-size:32px;font-weight:700";
    head.append(name, logo, brand);
    logo.style.marginRight = "-6px";
    const row = document.createElement("div");
    row.style.cssText = "flex:1;min-height:0;display:flex;gap:40px";
    const figures = document.querySelectorAll("[data-player] svg");
    for (const svg of figures) {
      const box = document.createElement("div");
      box.style.cssText = "flex:1;min-width:0";
      svg.style.cssText = "width:100%;height:100%";
      box.append(svg);
      row.append(box);
    }
    card.append(head, row);
    document.body.replaceChildren(card);
  }, job.title);
  await page.screenshot({ path: `${out}${job.file}` });
}
await browser.close();
console.log(`${jobs.length} previews written`);
