import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ALGOS } from "@/core/info";
import { decode, encode } from "@/core/share";
import { ALGO_PAGES } from "../content";
import { COMPARISONS } from "../content/compare";
import { STRUCTURES } from "../content/structures";
import { DEMOS, workedExample } from "../experiments";
import { ALGO_SLUG, HOME_TITLE, SITE_URL } from "../routes";
import { run, traceTable } from "../trace";

const slugs = [...Object.values(ALGO_SLUG), ...COMPARISONS.map((c) => c.slug)];

describe("algorithm pages", () => {
  it("cover every algorithm once and link only to pages that exist", () => {
    expect(ALGO_PAGES.map((p) => p.id).sort()).toEqual(ALGOS.map((a) => a.id).sort());
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const page of [...ALGO_PAGES, ...COMPARISONS])
      for (const r of page.related) expect(slugs).toContain(r.slug);
    for (const s of STRUCTURES) expect(s.usedBy.length).toBeGreaterThan(0);
  });

  it.each(slugs)("%s has a demo that survives its own share code", (slug) => {
    const exp = DEMOS[slug]();
    const result = decode(encode(exp));
    if (!result.ok) throw new Error(`${slug} does not decode`);
    expect(run(result.exp).trace.events.length).toBe(run(exp).trace.events.length);
  });

  it.each(ALGOS.map((a) => a.id))("%s has a worked example with a full trace", (id) => {
    const { rows, total } = traceTable(workedExample(id));
    expect(rows.length).toBeGreaterThan(1);
    expect(total).toBeGreaterThanOrEqual(rows.length);
    for (const r of rows) expect(r.action).not.toMatch(/undefined|NaN/);
  });

  it("index.html carries the title and address the app uses", () => {
    const html = readFileSync("index.html", "utf8");
    expect(html).toContain(`<title>${HOME_TITLE}</title>`);
    expect(html).toContain(`<link rel="canonical" href="${SITE_URL}" />`);
  });
});
