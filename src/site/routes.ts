import type { AlgoId } from "@/core/info";

export const HOME_TITLE = "Stride · Interactive Algorithm Visualizer, Step by Step";
export const SITE_URL = "https://mahan-imanian.github.io/Stride/";
export const REPO_URL = "https://github.com/Mahan-Imanian/Stride";

export const ALGO_SLUG: Record<AlgoId, string> = {
  bfs: "bfs",
  dfs: "dfs",
  dijkstra: "dijkstra",
  astar: "a-star",
  greedy: "greedy-best-first-search",
  insertion: "insertion-sort",
  selection: "selection-sort",
  bubble: "bubble-sort",
  quick: "quicksort",
  merge: "merge-sort",
  heap: "heapsort",
  linear: "linear-search",
  binary: "binary-search",
  jump: "jump-search",
  prim: "prim",
  kruskal: "kruskal",
  kmeans: "k-means",
  gradient: "gradient-descent",
};

/** The extension ships without the article pages, so its links go to the lab instead. */
export const HAS_PAGES = import.meta.env.MODE !== "extension";

const BASE = import.meta.env.BASE_URL;
export const HOME_HREF = BASE;
export const ALGORITHMS_HREF = `${BASE}algorithms/`;
export const STRUCTURES_HREF = `${BASE}data-structures/`;

export const pageHref = (slug: string) => `${ALGORITHMS_HREF}${slug}/`;

export const algoHref = (id: AlgoId) => (HAS_PAGES ? pageHref(ALGO_SLUG[id]) : `#/lab?algo=${id}`);
