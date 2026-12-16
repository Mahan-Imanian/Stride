import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const SITE = "https://mahan-imanian.github.io/Stride/";
const BASE = new URL(SITE).pathname;
const MIN_WORDS = 350;

const problems = [];
const fail = (page, text) => problems.push(`${page || "/"}: ${text}`);

if (!existsSync(`${dist}index.html`)) {
  console.error("Run `npm run build` first.");
  process.exit(1);
}

const files = readdirSync(dist, { recursive: true })
  .map((f) => f.replaceAll(path.sep, "/"))
  .filter((f) => f.endsWith(".html"));
const pages = new Map(
  files.map((f) => [
    f.replace(/index\.html$/, ""),
    new JSDOM(readFileSync(dist + f, "utf8")).window.document,
  ]),
);

const sitemap = existsSync(`${dist}sitemap.xml`) ? readFileSync(`${dist}sitemap.xml`, "utf8") : "";
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const indexable = [...pages.keys()].filter((p) => p !== "404.html");
for (const p of indexable) if (!listed.includes(SITE + p)) fail(p, "missing from sitemap.xml");
for (const url of listed)
  if (!url.startsWith(SITE) || !pages.has(url.slice(SITE.length)))
    fail("sitemap.xml", `lists ${url}, which was not built`);
if (new Set(listed).size !== listed.length) fail("sitemap.xml", "lists a URL twice");
for (const [, date] of sitemap.matchAll(/<lastmod>([^<]*)<\/lastmod>/g))
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail("sitemap.xml", `bad lastmod "${date}"`);

const robots = existsSync(`${dist}robots.txt`) ? readFileSync(`${dist}robots.txt`, "utf8") : "";
if (!robots.includes(`Sitemap: ${SITE}sitemap.xml`)) fail("robots.txt", "no sitemap line");
if (/^Disallow: *\/ *$/m.test(robots)) fail("robots.txt", "blocks the whole site");

const seen = { title: new Map(), description: new Map(), h1: new Map() };
const unique = (kind, value, page) => {
  if (seen[kind].has(value)) fail(page, `same ${kind} as ${seen[kind].get(value) || "/"}`);
  seen[kind].set(value, page);
};
const linkedFrom = new Map(indexable.map((p) => [p, new Set()]));

for (const [page, doc] of pages) {
  const meta = (key) =>
    doc.querySelector(`meta[name="${key}"], meta[property="${key}"]`)?.getAttribute("content");
  const is404 = page === "404.html";
  const title = doc.title;
  const description = meta("description") ?? "";
  if (!title || title.length > 65) fail(page, `title is ${title.length} characters`);
  if (doc.querySelectorAll("title").length !== 1) fail(page, "needs exactly one title");
  if (doc.documentElement.lang !== "en") fail(page, "no lang attribute");
  if (!meta("viewport")) fail(page, "no viewport");

  const noindex = /noindex/.test(meta("robots") ?? "");
  if (noindex !== is404) fail(page, is404 ? "404 page can be indexed" : "has noindex");

  if (!is404) {
    unique("title", title, page);
    unique("description", description, page);
    if (description.length < 70 || description.length > 165)
      fail(page, `description is ${description.length} characters`);
    const canonical = [...doc.querySelectorAll('link[rel="canonical"]')].map((l) => l.href);
    if (canonical.length !== 1 || canonical[0] !== SITE + page)
      fail(page, `canonical is ${canonical.join(", ") || "missing"}`);
    if (meta("og:url") !== SITE + page) fail(page, "og:url differs from the canonical");
    for (const key of ["og:title", "og:description", "og:image:alt", "twitter:card"])
      if (!meta(key)) fail(page, `no ${key}`);
    const image = meta("og:image") ?? "";
    if (!image.startsWith(SITE) || !existsSync(dist + image.slice(SITE.length)))
      fail(page, `og:image ${image || "is missing"} was not built`);
  }

  const headings = [...doc.querySelectorAll("h1, h2, h3, h4, h5, h6")];
  const h1 = headings.filter((h) => h.tagName === "H1");
  if (h1.length !== 1) fail(page, `${h1.length} h1 elements`);
  else if (!is404) unique("h1", h1[0].textContent, page);
  let level = 0;
  for (const h of headings) {
    const next = Number(h.tagName[1]);
    if (next > level + 1) fail(page, `heading "${h.textContent}" jumps from h${level} to h${next}`);
    if (!h.textContent.trim()) fail(page, "empty heading");
    level = next;
  }

  const copy = doc.body.cloneNode(true);
  copy.querySelectorAll("script, noscript, style").forEach((el) => el.remove());
  const walker = doc.createTreeWalker(copy, 4);
  let words = 0;
  while (walker.nextNode()) words += walker.currentNode.data.split(/\s+/).filter(Boolean).length;
  if (!is404 && words < MIN_WORDS) fail(page, `only ${words} words in the HTML`);

  for (const img of doc.querySelectorAll("img")) {
    if (!img.hasAttribute("alt")) fail(page, `image ${img.src} has no alt`);
    if (!img.width || !img.height) fail(page, `image ${img.src} has no size`);
  }
  for (const svg of doc.querySelectorAll('svg[role="img"]'))
    if (!svg.getAttribute("aria-label") && !svg.querySelector("title"))
      fail(page, "figure has no text alternative");

  const ids = [...doc.querySelectorAll("[id]")].map((el) => el.id);
  for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i)))
    fail(page, `id "${id}" repeats`);

  for (const a of doc.querySelectorAll("a[href]")) {
    const url = new URL(a.getAttribute("href"), SITE + page);
    if (!a.textContent.trim() && !a.getAttribute("aria-label"))
      fail(page, `unnamed link to ${url}`);
    if (url.origin !== new URL(SITE).origin) continue;
    if (!url.pathname.startsWith(BASE)) {
      fail(page, `link ${url.pathname} leaves the site folder`);
      continue;
    }
    const target = url.pathname.slice(BASE.length);
    if (!pages.has(target)) {
      if (!existsSync(dist + target)) fail(page, `broken link ${url.pathname}`);
      continue;
    }
    if (
      url.hash &&
      !url.hash.startsWith("#/") &&
      !pages.get(target).getElementById(url.hash.slice(1))
    )
      fail(page, `link ${url.pathname}${url.hash} has no target`);
    if (target !== page) linkedFrom.get(target)?.add(page);
  }

  const nodes = [];
  for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const data = JSON.parse(script.textContent);
      if (data["@context"] !== "https://schema.org")
        fail(page, "JSON-LD has no schema.org context");
      nodes.push(...data["@graph"]);
    } catch (error) {
      fail(page, `JSON-LD does not parse: ${error.message}`);
    }
  }
  if (!is404) {
    const types = nodes.flatMap((n) => n["@type"]);
    const expected = page === "" ? ["WebSite", "WebApplication"] : ["BreadcrumbList"];
    for (const type of expected) if (!types.includes(type)) fail(page, `no ${type} in JSON-LD`);
    if (/aggregateRating|"review"|"offers"/.test(JSON.stringify(nodes)))
      fail(page, "JSON-LD claims ratings, reviews or offers");
    const trail = nodes.find((n) => n["@type"] === "BreadcrumbList");
    const shown = [...doc.querySelectorAll('nav[aria-label="Breadcrumb"] li')].map((li) =>
      li.textContent.replace(/^\//, ""),
    );
    if (trail) {
      if (trail.itemListElement.map((i) => i.name).join() !== shown.join())
        fail(page, "JSON-LD breadcrumb differs from the visible one");
      if (trail.itemListElement.at(-1).item !== SITE + page)
        fail(page, "breadcrumb ends elsewhere");
    }
  }
}

for (const [page, from] of linkedFrom)
  if (page && from.size === 0) fail(page, "no other page links here");

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problems on ${pages.size} pages`);
  process.exit(1);
}
console.log(`${pages.size} pages, ${listed.length} sitemap entries: no problems`);
