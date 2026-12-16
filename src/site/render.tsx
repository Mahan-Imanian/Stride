import type { ReactElement } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { getAlgo } from "@/core/info";
import App, { ErrorBoundary } from "@/ui/App";
import { ALGO_PAGES } from "./content";
import { COMPARISONS } from "./content/compare";
import { headFor, homeLd, type PageMeta } from "./head";
import { AlgoPage, compareName, ComparePage, HubPage, NotFoundPage, StructuresPage } from "./Pages";
import {
  ALGORITHMS_HREF,
  ALGO_SLUG,
  HOME_HREF,
  HOME_TITLE,
  pageHref,
  SITE_URL,
  STRUCTURES_HREF,
} from "./routes";
import { Shell, type Crumb } from "./Shell";

const HOME: Crumb = { name: "Stride", href: HOME_HREF };
const HUB: Crumb = { name: "Algorithms", href: ALGORITHMS_HREF };

interface Page {
  meta: PageMeta;
  node: ReactElement;
}

function allPages(): Page[] {
  const pages: Page[] = [
    {
      meta: {
        path: "algorithms/",
        title: "Algorithm Visualizations: 18 You Can Step Through · Stride",
        description:
          "Step through 18 algorithms with their queue, heap or call stack on screen. Pathfinding, sorting, searching, spanning trees, k-means and gradient descent.",
        image: "og/algorithms.png",
        crumbs: [HOME, HUB],
        kind: "CollectionPage",
      },
      node: <HubPage />,
    },
    {
      meta: {
        path: "data-structures/",
        title: "Queue, Stack, Heap and Union-Find, Visualized · Stride",
        description:
          "See the data structures behind common algorithms: queue, stack, heap, call stack, merge buffer and union-find, with operation costs and real run snapshots.",
        image: "og/algorithms.png",
        crumbs: [HOME, { name: "Data structures", href: STRUCTURES_HREF }],
        kind: "Article",
        updated: "2026-12-16",
        about: ["Data structures"],
      },
      node: <StructuresPage />,
    },
  ];
  for (const p of ALGO_PAGES) {
    const slug = ALGO_SLUG[p.id];
    const { name } = getAlgo(p.id);
    pages.push({
      meta: {
        path: `algorithms/${slug}/`,
        title: p.title,
        description: p.description,
        image: `og/${slug}.png`,
        crumbs: [HOME, HUB, { name, href: pageHref(slug) }],
        kind: "Article",
        updated: p.updated,
        about: [name],
      },
      node: <AlgoPage p={p} />,
    });
  }
  for (const c of COMPARISONS)
    pages.push({
      meta: {
        path: `algorithms/${c.slug}/`,
        title: c.title,
        description: c.description,
        image: `og/${c.slug}.png`,
        crumbs: [HOME, HUB, { name: compareName(c), href: pageHref(c.slug) }],
        kind: "Article",
        updated: c.updated,
        about: [getAlgo(c.a).name, getAlgo(c.b).name],
      },
      node: <ComparePage c={c} />,
    });
  return pages;
}

const lastUpdate = (pages: Page[]) =>
  pages.reduce((latest, p) => ((p.meta.updated ?? "") > latest ? p.meta.updated! : latest), "");

export interface RenderedPage {
  path: string;
  head: string;
  body: string;
}

const render = ({ meta, node }: Page): RenderedPage => ({
  path: meta.path,
  head: headFor(meta),
  body: renderToStaticMarkup(<Shell crumbs={meta.crumbs}>{node}</Shell>),
});

export const renderPages = () => allPages().map(render);

export const renderPath = (path: string) => {
  const page = allPages().find((p) => p.meta.path === path);
  return page && render(page);
};

export const renderNotFound = () =>
  render({
    meta: {
      path: "404.html",
      title: "Page not found · Stride",
      description: "This page does not exist. Find every algorithm on the Algorithms page.",
      image: "og.png",
      crumbs: [],
      kind: "NotFound",
    },
    node: <NotFoundPage />,
  });

export const renderHome = () => ({
  ld: homeLd(),
  title: HOME_TITLE,
  body: renderToString(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>,
  ),
});

export function sitemap(): string {
  const pages = allPages();
  const latest = lastUpdate(pages);
  const urls = [
    { loc: SITE_URL, lastmod: latest },
    ...pages.map((p) => ({ loc: SITE_URL + p.meta.path, lastmod: p.meta.updated ?? latest })),
  ];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`),
    "</urlset>",
    "",
  ].join("\n");
}

export const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`;
