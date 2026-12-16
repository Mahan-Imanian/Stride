import type { GridExp } from "@/core/experiment";
import { round2 } from "@/core/grid/model";
import { makeGrid } from "@/core/grid/terrain";
import { DEMOS, sortOf } from "../experiments";
import { graphEnd, gridEnd, searchEnd, sortEnd } from "../trace";
import type { CompareContent } from "./types";

const moves = (s: { path: number[] }) => String(s.path.length - 1);

const maze = DEMOS["bfs-vs-dfs"]();
const bfs = gridEnd(maze);
const dfs = gridEnd(maze, "b");
const open = { ...(maze as GridExp), input: makeGrid("M", "open", 12) };
const openBfs = gridEnd(open);
const openDfs = gridEnd(open, "b");
const heur = DEMOS["dijkstra-vs-a-star"]();
const dijkstra = gridEnd(heur);
const astar = gridEnd(heur, "b");
const mst = DEMOS["prim-vs-kruskal"]();
const prim = graphEnd(mst);
const kruskal = graphEnd(mst, "b");
const sorts = DEMOS["merge-sort-vs-quicksort"]();
const merge = sortEnd(sorts);
const quick = sortEnd(sorts, "b");
const searches = DEMOS["linear-search-vs-binary-search"]();
const linear = searchEnd(searches);
const binary = searchEnd(searches, "b");

const mergeSorted = sortEnd(sortOf("merge", "sorted"));
const quickSorted = sortEnd(sortOf("quick", "sorted"));
const n = (x: number) => String(round2(x));

export const COMPARISONS: CompareContent[] = [
  {
    slug: "bfs-vs-dfs",
    a: "bfs",
    b: "dfs",
    title: "BFS vs DFS: One Maze, a Queue and a Stack · Stride",
    description:
      "Run BFS and DFS on the same maze and compare path length, cells expanded and memory. See how swapping a queue for a stack changes the whole search.",
    h1: "BFS vs DFS, side by side on one maze",
    lead: "Breadth-first and depth-first search share almost all of their code. One takes the oldest discovered cell next, and the other takes the newest. Run them on the same maze and that single choice leads to two very different searches.",
    updated: "2026-12-16",
    rows: [
      ["Takes next", "Oldest entry, from a queue", "Newest entry, from a stack"],
      ["Moves in the path found", moves(bfs), moves(dfs)],
      ["Cells expanded", n(bfs.expanded), n(dfs.expanded)],
      ["Largest queue or stack", n(bfs.maxFrontier), n(dfs.maxFrontier)],
      ["Fewest moves guaranteed", "Yes", "No"],
      ["Time", "O(V + E)", "O(V + E)"],
    ],
    sections: [
      {
        heading: "Why the paths differ",
        text: [
          "[BFS](bfs) finishes everything at distance 10 before it touches distance 11. When it reaches the target, no shorter path can be left.",
          "[DFS](dfs) follows one corridor to its end. If that corridor happens to lead to the target by a long way round, the long way round is what you get.",
          `Mazes hide part of this difference, because there are few alternative routes. On an open map of the same size, BFS finds a path of ${moves(openBfs)} moves and DFS wanders through ${moves(openDfs)}.`,
        ],
      },
      {
        heading: "Memory use",
        text: [
          "BFS has to remember a whole ring of cells. On a wide graph the ring is large, and memory often runs out before time does.",
          "DFS remembers the choices it has not taken along the current branch. On a deep, narrow graph that can be a long list too. Neither one always wins.",
        ],
      },
    ],
    chooseA:
      "Choose BFS when you need the fewest steps, or when the target is likely to be close to the start.",
    chooseB:
      "Choose DFS when you only need to know that a path exists, or when finishing order matters, as in cycle detection and topological sorting.",
    faq: [
      {
        q: "Are BFS and DFS the same except for the queue?",
        a: "Nearly. There is one more difference in the versions shown here: BFS marks a cell when it is added, and DFS marks it when it is taken out. That keeps the DFS visiting order the same as the recursive form.",
      },
      {
        q: "Which uses less memory, BFS or DFS?",
        a: "DFS usually does on wide, shallow graphs, because it only tracks the current branch and its open choices. On long, thin graphs BFS can use less.",
      },
    ],
    related: [
      { slug: "bfs", why: "The full explanation, with a small worked trace." },
      { slug: "dfs", why: "How the stack drives backtracking." },
      { slug: "dijkstra-vs-a-star", why: "The next question: searching with costs." },
    ],
    sources: [
      ["Sedgewick and Wayne, Undirected graphs", "https://algs4.cs.princeton.edu/41graph/"],
    ],
  },
  {
    slug: "dijkstra-vs-a-star",
    a: "dijkstra",
    b: "astar",
    title: "Dijkstra vs A*: Same Path, Fewer Cells · Stride",
    description:
      "Compare Dijkstra and A* on one grid. Both find a path of the same cost. See which cells only Dijkstra expanded and what the heuristic really saves.",
    h1: "Dijkstra vs A*, side by side on one grid",
    lead: `Both algorithms find a cheapest path. On this grid each returns a cost of ${n(dijkstra.pathCost)}, but Dijkstra expands ${dijkstra.expanded} cells and A* expands ${astar.expanded}. The picture shows which cells the heuristic let A* skip.`,
    updated: "2026-12-16",
    rows: [
      ["Heap ordered by", "Cost so far, g", "Cost so far plus estimate, g + h"],
      ["Cost of the path found", n(dijkstra.pathCost), n(astar.pathCost)],
      ["Cells expanded", n(dijkstra.expanded), n(astar.expanded)],
      ["Largest heap", n(dijkstra.maxFrontier), n(astar.maxFrontier)],
      [
        "Cheapest path guaranteed",
        "Yes, if costs are not negative",
        "Yes, if h never overestimates",
      ],
      ["Works without a known target", "Yes", "No"],
    ],
    sections: [
      {
        heading: "What the heuristic changes",
        text: [
          "[Dijkstra](dijkstra) settles every cell that is closer to the start than the target is. It spreads in all directions, including away from the goal.",
          "[A*](a-star) adds an estimate of the distance left. Cells that lead away from the target get a higher total and sink in the heap. Many of them never reach the top before the search is over.",
          "With `h` set to zero the two algorithms are identical. Dijkstra is A* with no information.",
        ],
      },
      {
        heading: "When the saving disappears",
        text: [
          "In a maze, the cell that looks closest is often a dead end, so A* has to explore nearly as much as Dijkstra does. If the target cannot be reached at all, both explore everything they can reach.",
          "The estimate also has a cost. If computing `h` is slow, a smaller number of expansions may not save any time.",
        ],
      },
    ],
    chooseA:
      "Choose Dijkstra when you need distances to many targets, or when you have no reliable estimate of the distance left.",
    chooseB: "Choose A* when there is one target and a cheap estimate that never overshoots.",
    faq: [
      {
        q: "Is A* always better than Dijkstra?",
        a: "For one target with a good heuristic, it usually does less work. For distances to every node, A* has nothing to aim at and Dijkstra is the right choice.",
      },
      {
        q: "Do Dijkstra and A* return the same path?",
        a: "They return paths of the same cost. When several cheapest paths exist, they may pick different ones.",
      },
    ],
    related: [
      { slug: "dijkstra", why: "How the heap and stale entries work." },
      { slug: "a-star", why: "Heuristics, weights and f, g and h." },
      { slug: "greedy-best-first-search", why: "What you get from the estimate alone." },
    ],
    sources: [
      [
        "Red Blob Games, Introduction to the A* algorithm",
        "https://www.redblobgames.com/pathfinding/a-star/introduction.html",
      ],
      ["Sedgewick and Wayne, Shortest paths", "https://algs4.cs.princeton.edu/44sp/"],
    ],
  },
  {
    slug: "prim-vs-kruskal",
    a: "prim",
    b: "kruskal",
    title: "Prim vs Kruskal: Two Ways to Build an MST · Stride",
    description:
      "Run Prim and Kruskal on the same weighted graph. One grows a tree, the other merges fragments, and both end at the same total weight. Compare them step by step.",
    h1: "Prim vs Kruskal, side by side on one graph",
    lead: `Both algorithms build a minimum spanning tree, and on this graph both reach a total weight of ${prim.total}. Step through to see how differently they get there. Prim's tree is always in one piece, and Kruskal's only comes together at the end.`,
    updated: "2026-12-16",
    rows: [
      ["Total weight", n(prim.total), n(kruskal.total)],
      ["Edges kept", n(prim.treeEdges), n(kruskal.treeEdges)],
      ["Edges rejected", n(prim.rejected), n(kruskal.rejected)],
      ["Partial result", "One connected tree", "Several fragments"],
      ["Main structure", "Min-heap of edges", "Sorted edges and union-find"],
      ["Time", "O(E log V)", "O(E log E)"],
      ["Disconnected graph", "Spans the root's component", "Gives a spanning forest"],
    ],
    sections: [
      {
        heading: "The same rule, applied in two places",
        text: [
          "Both algorithms rely on the cut property: a lightest edge between two separate groups of nodes is always safe to take.",
          "[Prim](prim) applies it to one split, the tree against everything else. [Kruskal](kruskal) takes the lightest edge that joins any two fragments, wherever they are.",
        ],
      },
      {
        heading: "The time bounds are closer than they look",
        text: [
          "A simple graph has fewer than V² edges, so log E is less than 2 log V. That makes O(E log E) and O(E log V) the same order of growth.",
          "What separates them in practice is how the graph is stored and how dense it is. Prim with an array takes O(V²), which wins on dense graphs. Kruskal is very quick when the edges are already sorted.",
        ],
      },
    ],
    chooseA:
      "Choose Prim for dense graphs, or when the graph is stored as neighbour lists and explored as you go.",
    chooseB:
      "Choose Kruskal for sparse graphs stored as a list of edges, and when the graph may not be connected.",
    faq: [
      {
        q: "Do Prim and Kruskal always give the same tree?",
        a: "They give the same total weight. If every edge weight is different, there is only one minimum spanning tree, so the trees match too. With ties they may differ.",
      },
      {
        q: "Can they handle negative edge weights?",
        a: "Yes. Both only compare weights, so negative values cause no trouble.",
      },
    ],
    related: [
      { slug: "prim", why: "The cut property and candidate edges." },
      { slug: "kruskal", why: "How union-find rejects cycles." },
    ],
    sources: [
      ["Sedgewick and Wayne, Minimum spanning trees", "https://algs4.cs.princeton.edu/43mst/"],
    ],
  },
  {
    slug: "merge-sort-vs-quicksort",
    a: "merge",
    b: "quick",
    title: "Merge Sort vs Quicksort on the Same Data · Stride",
    description:
      "Compare merge sort and quicksort on one shuffled list: comparisons, data movement, memory, stability and worst case. Run both and step through each split.",
    h1: "Merge sort vs quicksort on the same list",
    lead: "Both sorts divide the list and conquer the parts. Merge sort splits without looking and does its work while joining. Quicksort does its work while splitting and has nothing left to join.",
    updated: "2026-12-16",
    rows: [
      ["Comparisons, 32 shuffled values", n(merge.compares), n(quick.compares)],
      ["Comparisons, 32 sorted values", n(mergeSorted.compares), n(quickSorted.compares)],
      ["Data movement, shuffled", `${merge.writes} writes`, `${quick.swaps} swaps`],
      ["Average time", "O(n log n)", "O(n log n)"],
      ["Worst time", "O(n log n)", "O(n²)"],
      ["Extra memory", "O(n) buffer", "O(log n) stack on average"],
      ["Stable", "Yes", "No"],
    ],
    sections: [
      {
        heading: "Where each one does its work",
        text: [
          "[Merge sort](merge-sort) always cuts the range in the middle, so its recursion has the same shape for every input. The comparisons happen on the way back up.",
          "[Quicksort](quicksort) compares everything with a pivot on the way down. The shape of its recursion depends on how lucky the pivots are, and the sorted row in the table shows what happens when a last-element pivot is unlucky every time. Median-of-three or a random pivot avoids that case.",
        ],
      },
      {
        heading: "Why quicksort is common anyway",
        text: [
          "Fewer comparisons do not always mean less time. Quicksort works in place and scans memory in order, which suits processor caches. For plain numbers that often outweighs the extra comparisons.",
          "When a comparison is expensive, or equal records have to keep their order, merge sort has the advantage.",
        ],
      },
    ],
    chooseA:
      "Choose merge sort when you need stability or a guaranteed bound, or when you are sorting linked lists or files.",
    chooseB: "Choose quicksort for in-memory arrays of simple values, with a sensible pivot rule.",
    faq: [
      {
        q: "Which is faster, merge sort or quicksort?",
        a: "Quicksort is often faster on arrays of numbers in memory. The counts here measure comparisons and moves. Real running time also depends on the machine and the data.",
      },
      {
        q: "Why is quicksort not stable?",
        a: "Partitioning swaps values across long distances, and that can move one record past another with the same key.",
      },
    ],
    related: [
      { slug: "merge-sort", why: "The merge buffer, one value at a time." },
      { slug: "quicksort", why: "Pivot rules and the quadratic case." },
      { slug: "heapsort", why: "A guaranteed bound without the buffer." },
    ],
    sources: [
      ["Sedgewick and Wayne, Mergesort", "https://algs4.cs.princeton.edu/22mergesort/"],
      ["Sedgewick and Wayne, Quicksort", "https://algs4.cs.princeton.edu/23quicksort/"],
    ],
  },
  {
    slug: "linear-search-vs-binary-search",
    a: "linear",
    b: "binary",
    title: "Linear vs Binary Search: 128 Probes or 8 · Stride",
    description:
      "Search the same 128 sorted values with linear and binary search. Compare probes step by step and learn when a plain scan is still the better choice.",
    h1: "Linear search vs binary search",
    lead: `The list holds ${linear.values.length} sorted values and the target is the last one. Linear search needs ${linear.probes} probes to reach it. Binary search needs ${binary.probes}.`,
    updated: "2026-12-16",
    rows: [
      ["Probes for the last of 128 values", n(linear.probes), n(binary.probes)],
      ["Removed by each probe", "One candidate", "Half of them"],
      ["Worst time", "O(n)", "O(log n)"],
      ["Needs sorted data", "No", "Yes"],
      ["Needs random access", "No", "Yes"],
      ["If the list doubles", "Twice the probes", "One more probe"],
    ],
    sections: [
      {
        heading: "What sorted order buys you",
        text: [
          "When [linear search](linear-search) looks at a value that does not match, it learns something about that one position. In a sorted list, [binary search](binary-search) learns that everything on one side is also wrong.",
          "The last position is the worst case for the scan. If the target is the first value, linear search finds it on its first probe and binary search does not.",
        ],
      },
      {
        heading: "Counting the cost of sorting",
        text: [
          "Binary search needs its data sorted, and sorting takes O(n log n). For one lookup in unsorted data, scanning is cheaper.",
          "The balance tips when you search the same data repeatedly. For lookups by exact key, a hash table is often a better answer than either.",
        ],
      },
    ],
    chooseA:
      "Choose linear search for short lists, unsorted data, linked lists and one-off lookups.",
    chooseB: "Choose binary search for repeated lookups in sorted arrays.",
    faq: [
      {
        q: "How many probes does binary search need for a million values?",
        a: "At most 20, because 2²⁰ is just over a million.",
      },
      {
        q: "Should I sort a list just to use binary search once?",
        a: "No. Sorting costs more than a single scan. Sort when you expect many searches.",
      },
    ],
    related: [
      { slug: "linear-search", why: "When a scan is the right tool." },
      { slug: "binary-search", why: "Boundaries, overflow and duplicates." },
      { slug: "jump-search", why: "A middle way that takes √n steps." },
    ],
    sources: [
      [
        "NIST Dictionary of Algorithms, binary search",
        "https://xlinux.nist.gov/dads/HTML/binarySearch.html",
      ],
      [
        "NIST Dictionary of Algorithms, linear search",
        "https://xlinux.nist.gov/dads/HTML/linearSearch.html",
      ],
    ],
  },
];
