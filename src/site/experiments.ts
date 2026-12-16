import {
  defaultExperiment,
  runVariant,
  type Experiment,
  type GraphExp,
  type GridExp,
  type KMeansExp,
  type SearchExp,
  type SortExp,
} from "@/core/experiment";
import { makeGraph } from "@/core/graph/graph";
import type { GridInput } from "@/core/grid/model";
import { makeGrid } from "@/core/grid/terrain";
import type { AlgoId } from "@/core/info";
import { makeClusters } from "@/core/learn/kmeans";
import { getScenario } from "@/core/scenarios";
import { makeSortInput } from "@/core/sort/input";

const scenario = (id: string) => () => getScenario(id)!.build(false);

const gridRun = (algo: AlgoId, input: GridInput): GridExp => ({
  ...(defaultExperiment(algo) as GridExp),
  input,
});

/** The run shown on each article page, keyed by the page's slug. */
export const DEMOS: Record<string, () => Experiment> = {
  bfs: scenario("bfs-maze"),
  dfs: () => defaultExperiment("dfs"),
  dijkstra: () => gridRun("dijkstra", makeGrid("M", "weighted", 15, true)),
  "a-star": () => gridRun("astar", makeGrid("M", "scatter", 31)),
  "greedy-best-first-search": () => gridRun("greedy", makeGrid("M", "trap", 4)),
  "insertion-sort": () => defaultExperiment("insertion"),
  "selection-sort": () => defaultExperiment("selection"),
  "bubble-sort": () => defaultExperiment("bubble"),
  quicksort: () => defaultExperiment("quick"),
  "merge-sort": () => defaultExperiment("merge"),
  heapsort: () => defaultExperiment("heap"),
  "linear-search": () => defaultExperiment("linear"),
  "binary-search": () => defaultExperiment("binary"),
  "jump-search": () => defaultExperiment("jump"),
  prim: () => ({ ...(defaultExperiment("prim") as GraphExp), input: makeGraph(20, 14) }),
  kruskal: () => ({ ...(defaultExperiment("kruskal") as GraphExp), input: makeGraph(20, 14) }),
  "k-means": () => ({
    ...(defaultExperiment("kmeans") as KMeansExp),
    input: makeClusters("overlap", 200, 2),
    a: { algo: "kmeans", params: { k: 3, init: "random", manual: [] } },
  }),
  "gradient-descent": () => defaultExperiment("gradient"),
  "bfs-vs-dfs": () => {
    const bfs = getScenario("bfs-maze")!.build(false) as GridExp;
    return { ...bfs, b: { ...bfs.a, algo: "dfs" } };
  },
  "dijkstra-vs-a-star": scenario("astar-vs-dijkstra"),
  "prim-vs-kruskal": scenario("mst"),
  "merge-sort-vs-quicksort": () => ({
    ...(defaultExperiment("merge") as SortExp),
    b: (defaultExperiment("quick") as SortExp).a,
  }),
  "linear-search-vs-binary-search": scenario("binary-search"),
};

/** `S` start, `T` target, `#` wall, a digit is that cell's cost, anything else costs 1. */
export function gridFrom(rows: string[]): GridInput {
  const w = rows[0].length;
  const text = rows.join("");
  return {
    w,
    h: rows.length,
    cells: Uint8Array.from(text, (ch) => (ch === "#" ? 0 : /\d/.test(ch) ? Number(ch) : 1)),
    start: text.indexOf("S"),
    target: text.indexOf("T"),
    diagonal: false,
    terrain: "custom",
    seed: 0,
    size: "S",
  };
}

const SMALL_SORT = { values: [5, 2, 8, 1, 9, 3], preset: "custom" as const, seed: 0 };
const SMALL_SEARCH = {
  values: [3, 7, 11, 15, 19, 24, 28, 33, 37, 42, 46, 51, 55, 60, 64, 69],
  target: 46,
  mode: "random" as const,
  seed: 0,
};
const WALLED = ["S.#..", ".....", ".##.T", "....."];
const MUDDY = ["S13..", ".#5..", "..1.T"];

/** A run small enough to print in full, so a reader can check it by hand. */
export function workedExample(id: AlgoId): Experiment {
  const exp = defaultExperiment(id);
  switch (exp.family) {
    case "grid":
      return {
        ...exp,
        input: gridFrom(id === "dijkstra" || id === "astar" ? MUDDY : WALLED),
      };
    case "sort":
      return { ...exp, input: SMALL_SORT } satisfies SortExp;
    case "search":
      return { ...exp, input: SMALL_SEARCH } satisfies SearchExp;
    case "graph":
      return { ...exp, input: makeGraph(6, 10) } satisfies GraphExp;
    default:
      return id === "kmeans" ? DEMOS["k-means"]() : exp;
  }
}

/** The example's input as plain text, or null when the prose already gives it. */
export function describeInput(exp: Experiment): string | null {
  switch (exp.family) {
    case "grid": {
      const g = exp.input;
      const mark = (i: number) =>
        i === g.start ? "S" : i === g.target ? "T" : g.cells[i] === 0 ? "#" : g.cells[i];
      const rows = Array.from({ length: g.h }, (_, y) =>
        Array.from({ length: g.w }, (_, x) => mark(y * g.w + x)).join(" "),
      );
      return rows.join("\n").replace(/1/g, ".");
    }
    case "sort":
    case "search":
      return exp.input.values.join(" ");
    case "graph": {
      const run = runVariant(exp, "a")!;
      if (run.family !== "graph") return null;
      const { edges } = run.player.at(0).state;
      return edges.map(([a, b, w]) => `${a}–${b} (${w})`).join(", ");
    }
    default:
      return null;
  }
}

export const sortOf = (
  algo: "insertion" | "selection" | "bubble" | "quick" | "merge" | "heap",
  preset: Parameters<typeof makeSortInput>[0],
  n = 32,
  pivot: "last" | "median3" | "random" = "last",
): SortExp => ({
  ...(defaultExperiment(algo) as SortExp),
  input: makeSortInput(preset, n, 7),
  a: { algo, params: { pivot } },
});
