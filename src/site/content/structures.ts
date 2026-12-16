import type { AlgoId } from "@/core/info";
import { workedExample } from "../experiments";
import { run, sortEnd, traceTable } from "../trace";

interface Snapshot {
  label: string;
  step: number;
  action: string;
  state: string;
}

/** The first moment in the small sorting example that satisfies a condition. */
function sortMoment(
  id: "quick" | "merge",
  label: string,
  read: (s: ReturnType<typeof sortEnd>) => string | null,
): Snapshot {
  const r = run(workedExample(id));
  if (r.family !== "sort") throw new Error(`${id} is not a sort`);
  const { events, groupEnds } = r.trace;
  for (let at = 1; at <= events.length; at++) {
    const state = read(r.player.at(at).state);
    if (state)
      return {
        label,
        step: groupEnds.findIndex((end) => end >= at) + 1,
        action: events[at - 1].note,
        state,
      };
  }
  throw new Error(`No such moment in ${id}`);
}

export interface StructureContent {
  id: string;
  name: string;
  text: string[];
  operations: [name: string, cost: string][];
  usedBy: AlgoId[];
  snapshot: { from: AlgoId; row: number | (() => Snapshot) };
}

export const STRUCTURES: StructureContent[] = [
  {
    id: "queue",
    name: "Queue",
    text: [
      "A queue gives things back in the order they arrived. New items join at the back, and the next item always comes from the front.",
      "That order is what makes breadth-first search work. Cells are discovered in order of distance, so they also leave the queue in order of distance.",
    ],
    operations: [
      ["Add to the back", "O(1)"],
      ["Take from the front", "O(1)"],
      ["Find an item", "O(n)"],
    ],
    usedBy: ["bfs"],
    snapshot: { from: "bfs", row: 8 },
  },
  {
    id: "stack",
    name: "Stack",
    text: [
      "A stack gives back the newest item first. Both adding and removing happen at the top.",
      "Depth-first search uses one to remember the turns it has not taken yet. The freshest choice is on top, so a dead end sends the search back to the nearest open branch.",
    ],
    operations: [
      ["Push", "O(1)"],
      ["Pop", "O(1)"],
      ["Find an item", "O(n)"],
    ],
    usedBy: ["dfs"],
    snapshot: { from: "dfs", row: 5 },
  },
  {
    id: "priority-queue",
    name: "Min-heap and priority queue",
    text: [
      "A priority queue gives back the item with the smallest key, whenever it was added. A binary min-heap is the usual way to build one. Each parent is no larger than its children, so the smallest key sits at the root.",
      "Dijkstra, A*, greedy search and Prim all run on one. They differ only in the key. Dijkstra uses the distance so far, A* adds an estimate, greedy search uses the estimate alone, and Prim uses the weight of a single edge.",
      "When a shorter route to a cell turns up, the old entry stays in the heap and is skipped when it surfaces. Stride draws those stale entries struck through.",
    ],
    operations: [
      ["Read the smallest", "O(1)"],
      ["Push", "O(log n)"],
      ["Pop the smallest", "O(log n)"],
      ["Build from n items", "O(n)"],
    ],
    usedBy: ["dijkstra", "astar", "greedy", "prim"],
    snapshot: { from: "dijkstra", row: 8 },
  },
  {
    id: "max-heap",
    name: "Max-heap inside an array",
    text: [
      "A max-heap turns the rule around: each parent is at least as large as its children. Heapsort stores it in the array being sorted, where the children of index i are at 2i + 1 and 2i + 2.",
      "The heap shrinks from the right as sorted values take its place. Only the root has a known rank. The rest is loosely ordered, which keeps repairs cheap.",
    ],
    operations: [
      ["Read the largest", "O(1)"],
      ["Sift down after an extraction", "O(log n)"],
      ["Heapify the whole array", "O(n)"],
    ],
    usedBy: ["heap"],
    snapshot: { from: "heap", row: 3 },
  },
  {
    id: "call-stack",
    name: "Call stack",
    text: [
      "Recursive sorts leave their unfinished work on the program's call stack. Each frame is a range that still has to be sorted or joined.",
      "Its depth tells you how even the splits are. Merge sort always halves the range, so the depth stays near log₂ n. Quicksort's depth depends on its pivots, and sorted input with a last-element pivot makes it grow to n.",
    ],
    operations: [
      ["Depth in merge sort", "O(log n)"],
      ["Depth in quicksort, average", "O(log n)"],
      ["Depth in quicksort, worst", "O(n)"],
    ],
    usedBy: ["quick", "merge"],
    snapshot: {
      from: "quick",
      row: () =>
        sortMoment("quick", "Call stack, current call last", (s) =>
          s.stack.length === 2 && s.stack.every((f) => f.lo < f.hi)
            ? s.stack.map((f) => `(${f.lo}, ${f.hi})`).join(" → ")
            : null,
        ),
    },
  },
  {
    id: "merge-buffer",
    name: "Merge buffer",
    text: [
      "Merge sort copies two sorted halves into a spare array before joining them. Without the copy, it would overwrite values that it still has to read.",
      "Only the front value of each half is ever compared. The smaller one goes back into the array, and on a tie the left one goes first, which keeps equal values in order.",
    ],
    operations: [
      ["Merge two runs of total length n", "O(n)"],
      ["Extra memory", "O(n)"],
    ],
    usedBy: ["merge"],
    snapshot: {
      from: "merge",
      row: () =>
        sortMoment("merge", "Buffer, left run before the bar", (s) =>
          s.buffer?.length === s.values.length
            ? [s.buffer.slice(0, 3), s.buffer.slice(3)]
                .map((half) => half.map((item) => s.values[item]).join(" "))
                .join(" | ")
            : null,
        ),
    },
  },
  {
    id: "union-find",
    name: "Union-find",
    text: [
      "Union-find, also called a disjoint set, answers one question quickly: are these two items in the same group? It can also merge two groups into one.",
      "Kruskal's algorithm asks it about every edge. If both ends are already in one group, the edge would close a cycle and is skipped.",
    ],
    operations: [
      ["Find, with union by size", "O(log n)"],
      ["Union, with union by size", "O(log n)"],
      ["Either one with path compression as well", "Nearly O(1), amortised"],
    ],
    usedBy: ["kruskal"],
    snapshot: { from: "kruskal", row: 4 },
  },
];

/** Which entry on the data structures page explains what an algorithm keeps. */
export const structureOf = (id: AlgoId) => STRUCTURES.find((s) => s.usedBy.includes(id));

export function snapshotOf(s: StructureContent): Snapshot {
  if (typeof s.snapshot.row === "function") return s.snapshot.row();
  const table = traceTable(workedExample(s.snapshot.from));
  return { label: table.stateLabel, ...table.rows[s.snapshot.row] };
}
