import type { Experiment, Run } from "@/core/experiment";
import { runVariant } from "@/core/experiment";
import { frontierKind } from "@/core/grid/algorithms";
import { orderedFrontier } from "@/core/grid/machine";
import { fmtCell, round2 } from "@/core/grid/model";
import { findRoot } from "@/core/graph/graph";

export interface TraceRow {
  step: number;
  action: string;
  state: string;
}

export interface TraceTable {
  stateLabel: string;
  rows: TraceRow[];
  total: number;
}

type RunOf<F extends Run["family"]> = Extract<Run, { family: F }>;

export function run(exp: Experiment, which: "a" | "b" = "a"): Run {
  const r = runVariant(exp, which);
  if (!r) throw new Error(`No run ${which} in this experiment`);
  return r;
}

function finalOf<F extends Run["family"]>(family: F, exp: Experiment, which: "a" | "b") {
  const r = run(exp, which);
  if (r.family !== family) throw new Error(`Expected a ${family} run, got ${r.family}`);
  return (r as RunOf<F>).player.at(r.trace.events.length).state;
}

export const gridEnd = (e: Experiment, w: "a" | "b" = "a") =>
  finalOf("grid", e, w) as ReturnType<RunOf<"grid">["player"]["at"]>["state"];
export const sortEnd = (e: Experiment, w: "a" | "b" = "a") =>
  finalOf("sort", e, w) as ReturnType<RunOf<"sort">["player"]["at"]>["state"];
export const searchEnd = (e: Experiment, w: "a" | "b" = "a") =>
  finalOf("search", e, w) as ReturnType<RunOf<"search">["player"]["at"]>["state"];
export const graphEnd = (e: Experiment, w: "a" | "b" = "a") =>
  finalOf("graph", e, w) as ReturnType<RunOf<"graph">["player"]["at"]>["state"];
export const kmeansEnd = (e: Experiment, w: "a" | "b" = "a") =>
  finalOf("kmeans", e, w) as ReturnType<RunOf<"kmeans">["player"]["at"]>["state"];
export const gradientEnd = (e: Experiment, w: "a" | "b" = "a") =>
  finalOf("gradient", e, w) as ReturnType<RunOf<"gradient">["player"]["at"]>["state"];

export const STATE_LABEL: Record<string, string> = {
  bfs: "Queue, front first",
  dfs: "Stack, top first",
  dijkstra: "Heap, smallest distance first",
  astar: "Open set, smallest f first",
  greedy: "Open set, smallest h first",
  insertion: "Array, sorted prefix before the bar",
  selection: "Array, final values before the bar",
  bubble: "Array, final values after the bar",
  quick: "Array, with [final] values",
  merge: "Array",
  heap: "Array, heap before the bar",
  linear: "Still to check",
  binary: "Candidate range",
  jump: "Candidate range",
  prim: "Candidate edges, lightest first",
  kruskal: "Fragments",
  kmeans: "Inertia",
  gradient: "Loss",
};

function bar(values: number[], at: number): string {
  if (at <= 0 || at >= values.length) return values.join(" ");
  return `${values.slice(0, at).join(" ")} | ${values.slice(at).join(" ")}`;
}

export function stateAt(r: Run, cursor: number): string {
  switch (r.family) {
    case "grid": {
      const s = r.player.at(cursor).state;
      const list = orderedFrontier(s.frontier, frontierKind(r.algo));
      if (!list.length) return "empty";
      const priority = r.algo === "bfs" || r.algo === "dfs" ? null : "pri";
      return list
        .map((f) => fmtCell(f.cell, r.input.w) + (priority ? ` ${round2(f.pri)}` : ""))
        .join(priority ? ", " : " ");
    }
    case "sort": {
      const s = r.player.at(cursor).state;
      const values = s.order.map((item) => s.values[item]);
      const final = s.sorted.reduce((n, x) => n + x, 0);
      if (r.algo === "quick") return values.map((v, i) => (s.sorted[i] ? `[${v}]` : v)).join(" ");
      if (r.algo === "merge") return values.join(" ");
      if (r.algo === "insertion" || r.algo === "selection") return bar(values, final);
      return bar(values, values.length - final);
    }
    case "search": {
      const s = r.player.at(cursor).state;
      if (s.found >= 0) return `index ${s.found}`;
      const left = Math.max(0, s.hi - s.lo + 1);
      return left ? `${s.lo} to ${s.hi} (${left} left)` : "none";
    }
    case "graph": {
      const s = r.player.at(cursor).state;
      if (r.algo === "prim") {
        const list = [...s.candidates].sort((a, b) => s.edges[a][2] - s.edges[b][2] || a - b);
        return list.length
          ? list.map((e) => `${s.edges[e][0]}–${s.edges[e][1]} (${s.edges[e][2]})`).join(", ")
          : "empty";
      }
      const groups = new Map<number, number[]>();
      r.input.nodes.forEach((_, n) => {
        const root = findRoot(s.uf, n);
        groups.set(root, [...(groups.get(root) ?? []), n]);
      });
      return [...groups.values()].map((g) => `{${g.join(", ")}}`).join(" ");
    }
    case "kmeans": {
      const s = r.player.at(cursor).state;
      return s.inertia === null ? "not measured yet" : s.inertia.toFixed(3);
    }
    case "gradient":
      return r.player.at(cursor).state.loss.toFixed(4);
  }
}

const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

function describeSort(r: RunOf<"sort">, from: number, to: number): string {
  const events = r.trace.events.slice(from, to);
  const compares = events.filter((e) => e.k === "compare").length;
  const swaps = events.filter((e) => e.k === "swap").length;
  const work = [compares && count(compares, "comparison"), swaps && count(swaps, "swap")]
    .filter(Boolean)
    .join(", ");
  const keep: Record<string, (e: (typeof events)[number]) => boolean> = {
    insertion: (e) => e.op === "outer",
    selection: (e) => e.k === "sorted",
    bubble: (e) => e.k === "sorted",
    quick: (e) => /lands at|alone/.test(e.note),
    merge: (e) => e.op === "sorted",
    heap: (e) => e.op === "heapify" || (e.op === "extract" && /Swap|stays/.test(e.note)),
  };
  const notes = events.filter(keep[r.algo]).map((e) => e.note);
  return notes.join(". ") + (work ? ` (${work})` : "");
}

function describeAction(r: Run, from: number, to: number): string {
  const events = r.trace.events.slice(from, to);
  if (r.family === "sort") return describeSort(r, from, to);
  if (r.family === "grid") {
    const main = events.filter((e) => e.k !== "push" || e.op === "init").map((e) => e.note);
    const added = r.trace.events
      .slice(from, to)
      .flatMap((e) => (e.k === "push" && e.op !== "init" ? [fmtCell(e.cell, r.input.w)] : []));
    return main.join(". ") + (added.length ? `. Add ${added.join(" ")}` : "");
  }
  if (r.family === "graph" && r.algo === "prim") {
    const main = r.trace.events.slice(from, to).filter((e) => e.k !== "push");
    const added = r.trace.events.slice(from, to).filter((e) => e.k === "push").length;
    return main.map((e) => e.note).join(". ") + (added ? `. ${count(added, "new candidate")}` : "");
  }
  if (r.family === "graph") {
    const decided = events.filter((e) => e.op !== "consider");
    return decided.map((e) => e.note).join(". ");
  }
  if (r.family === "kmeans" && from === 0) return "Place the starting centroids with k-means++";
  return events.map((e) => e.note).join(". ");
}

export function traceTable(exp: Experiment, maxRows = 18): TraceTable {
  const r = run(exp);
  const ends = r.trace.groupEnds;
  const rows = ends.slice(0, maxRows).map((end, i) => ({
    step: i + 1,
    action: describeAction(r, i ? ends[i - 1] : 0, end),
    state: stateAt(r, end),
  }));
  return { stateLabel: STATE_LABEL[r.algo], rows, total: ends.length };
}
