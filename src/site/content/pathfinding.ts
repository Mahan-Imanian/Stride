import type { GridExp } from "@/core/experiment";
import { round2 } from "@/core/grid/model";
import { makeGrid } from "@/core/grid/terrain";
import { getScenario } from "@/core/scenarios";
import { DEMOS, workedExample } from "../experiments";
import { gridEnd } from "../trace";
import type { AlgoContent } from "./types";

const bfs = gridEnd(DEMOS.bfs());
const dfs = gridEnd(DEMOS.dfs());
const dfsMazeBfs = gridEnd({
  ...(DEMOS.dfs() as GridExp),
  a: (DEMOS.bfs() as GridExp).a,
});
const dijkstra = gridEnd(DEMOS.dijkstra());
const astar = gridEnd(DEMOS["a-star"]());
const greedy = gridEnd(DEMOS["greedy-best-first-search"]());

const mud = getScenario("weights")!.build(false);
const mudBfs = gridEnd(mud);
const mudDijkstra = gridEnd(mud, "b");
const heuristicRun = getScenario("astar-vs-dijkstra")!.build(false);
const plain = gridEnd(heuristicRun);
const weighted = getScenario("weighted-astar")!.build(false);
const w1 = gridEnd(weighted);
const w3 = gridEnd(weighted, "b");
const trap = getScenario("greedy-trap")!.build(false);
const trapAstar = gridEnd(trap);
const openField = { ...(DEMOS["greedy-best-first-search"]() as GridExp) };
openField.input = makeGrid("M", "open", 1);
const openGreedy = gridEnd(openField);
const openDijkstra = gridEnd({ ...openField, a: (DEMOS.dijkstra() as GridExp).a });

const smallBfs = gridEnd(workedExample("bfs"));
const smallDfs = gridEnd(workedExample("dfs"));
const smallDijkstra = gridEnd(workedExample("dijkstra"));
const smallAstar = gridEnd(workedExample("astar"));
const moves = (s: { path: number[] }) => s.path.length - 1;

export const PATHFINDING: AlgoContent[] = [
  {
    id: "bfs",
    title: "BFS Visualization: Watch the Queue Step by Step · Stride",
    description:
      "Step through breadth-first search in a maze and see the FIFO queue after every move. Learn why BFS finds the fewest moves, with pseudocode and a full trace.",
    h1: "Breadth-first search (BFS) visualization",
    lead: "Breadth-first search explores a graph in rings. It visits everything one move away from the start, then everything two moves away, and keeps going until it reaches the target. The queue decides that order, so this page shows the queue next to the maze at every step.",
    updated: "2026-12-16",
    demo: `BFS searching a 41 by 25 maze. It expands ${bfs.expanded} cells, never holds more than ${bfs.maxFrontier} in the queue, and returns a path of ${moves(bfs)} moves.`,
    problem: {
      heading: "What problem BFS solves",
      text: [
        "BFS answers two questions about a graph. Which nodes can I reach from here? And what is the smallest number of edges between the start and each of them? The second answer is only a shortest path when every edge costs the same.",
        "On a grid, an edge is one move to a neighbouring cell. In a social network it is one friendship, and in a web crawl it is one link.",
      ],
    },
    how: {
      heading: "How breadth-first search works",
      steps: [
        {
          title: "Put the start in the queue",
          text: "Mark the start as discovered and add it to an empty queue. The mark matters as much as the queue, because it stops a cell from being added twice.",
        },
        {
          title: "Take the cell at the front",
          text: "Remove the cell that has waited longest. If it is the target, the search is over.",
        },
        {
          title: "Add its undiscovered neighbours to the back",
          text: "Mark each new neighbour, remember which cell it was found from, and add it behind everything already waiting.",
        },
        {
          title: "Repeat, then walk back along the parents",
          text: "When the target leaves the queue, follow the parent links back to the start. If the queue runs empty first, no path exists.",
        },
      ],
    },
    structure: {
      heading: "What the queue holds, and why it works",
      text: [
        "At any moment the queue holds cells from at most two rings: the ring being expanded and the next one out. Cells at distance 5 always sit in front of cells at distance 6.",
        "That is the whole argument for correctness. The first time the target reaches the front, every cell that is closer to the start has already been expanded, so no path with fewer moves can exist.",
        "In the player above, step forward and watch the State panel. New cells always join at the back, and the search always takes from the front.",
      ],
    },
    worked: `A 5 by 4 grid with three walls. Coordinates are (row, column). Each row of the table is one expansion, and the last column is the real queue afterwards. The path found has ${moves(smallBfs)} moves.`,
    complexity: [
      "Each vertex enters the queue once and each edge is looked at a constant number of times, which gives O(V + E) time. On a four-way grid a cell has at most four edges, so the cost grows in line with the number of cells.",
      "Space is O(V) for the discovered marks and parent links. The queue itself can also grow to O(V) on wide graphs. The best case of O(1) is when the start is the target.",
    ],
    edges: [
      "**Marking on dequeue.** If you mark a cell when it leaves the queue, the same cell can be queued many times. Mark it when it is added.",
      "**Weighted edges.** BFS ignores cost. It returns the fewest moves, which may be an expensive route.",
      "**Disconnected target.** The queue empties and the answer is that no path exists. BFS always notices this on a finite graph.",
    ],
    uses: [
      "Shortest routes where every step costs the same, such as puzzle states or unweighted maps",
      "Level-order traversal of a tree",
      "Finding everything within a given number of hops in a network",
      "Testing whether a graph is bipartite",
      "Finding augmenting paths in the Edmonds–Karp maximum flow algorithm",
    ],
    limits: [
      `On weighted terrain the fewest moves can be a poor route. On the same mud field, BFS takes ${moves(mudBfs)} moves at a cost of ${round2(mudBfs.pathCost)}, while Dijkstra takes ${moves(mudDijkstra)} moves at a cost of ${round2(mudDijkstra.pathCost)}.`,
      "It spreads in every direction, so it can expand most of the map before it reaches a target that a guided search such as A* would head straight for.",
    ],
    faq: [
      {
        q: "Does BFS always find the shortest path?",
        a: "It always finds a path with the fewest edges. That is the cheapest path only when all edges cost the same. For different non-negative costs, use [Dijkstra's algorithm](dijkstra).",
      },
      {
        q: "Why does BFS use a queue?",
        a: "A queue hands back cells in the order they were discovered, and discovery order is distance order. Swap the queue for a stack and the same loop becomes a [depth-first search](dfs).",
      },
      {
        q: "Can BFS be written recursively?",
        a: "It can, but it is awkward. Recursion gives you a stack, and BFS needs a queue, so a loop with an explicit queue is the natural form.",
      },
    ],
    related: [
      { slug: "bfs-vs-dfs", why: "The same maze searched with a queue and with a stack." },
      { slug: "dijkstra", why: "What BFS becomes when moves have different costs." },
      { slug: "a-star", why: "Adds a sense of direction to the search." },
    ],
    sources: [
      ["Sedgewick and Wayne, Undirected graphs", "https://algs4.cs.princeton.edu/41graph/"],
      [
        "NIST Dictionary of Algorithms, breadth-first search",
        "https://xlinux.nist.gov/dads/HTML/breadthfirst.html",
      ],
    ],
  },
  {
    id: "dfs",
    title: "DFS Visualization: Follow the Stack Step by Step · Stride",
    description:
      "Watch depth-first search run through a maze with its stack beside it. See when it commits to a branch, when it backtracks, and why its path is rarely shortest.",
    h1: "Depth-first search (DFS) visualization",
    lead: "Depth-first search picks a direction and keeps going until it can go no further. Then it backs up to the last place it had a choice and tries again. Its memory of those choices is a stack, shown here beside the maze.",
    updated: "2026-12-16",
    demo: `DFS in a 41 by 25 maze. It expands ${dfs.expanded} cells and returns a path of ${moves(dfs)} moves. The shortest route through the same maze has ${moves(dfsMazeBfs)}.`,
    problem: {
      heading: "What problem DFS solves",
      text: [
        "DFS visits everything that can be reached from a starting point, and it follows each branch to its end before starting another. That makes it the natural fit for questions about structure: is there any route at all, does this graph contain a cycle, in what order do these tasks depend on each other?",
        "It is a poor fit for shortest routes. DFS reports the first path it happens to complete.",
      ],
    },
    how: {
      heading: "How depth-first search works",
      steps: [
        {
          title: "Push the start onto a stack",
          text: "Nothing is visited yet. The stack is the to-do list.",
        },
        {
          title: "Pop the newest entry",
          text: "Take the cell that was added last. If it has already been visited by another branch, throw the entry away and pop again.",
        },
        {
          title: "Visit it and push its unvisited neighbours",
          text: "The neighbour pushed last will be the next one explored, so the search dives deeper instead of widening.",
        },
        {
          title: "Backtrack when a branch runs out",
          text: "At a dead end nothing is pushed, so the next pop returns to the most recent unexplored choice. Backtracking is what popping the stack looks like from outside.",
        },
      ],
    },
    structure: {
      heading: "What the stack holds",
      text: [
        "The stack holds every turn the search has seen and not yet taken. The top is the freshest, and the oldest choices near the start wait at the bottom.",
        "This version marks a cell as visited when it is popped, so one cell can sit on the stack more than once. Only its first pop counts. In the table below, (1, 0) and (1, 4) both appear twice for that reason.",
        "The recursive version of DFS hides the same stack inside the program's call stack.",
      ],
    },
    worked: `The same 5 by 4 grid used on the [BFS page](bfs). DFS reaches the target in ${moves(smallDfs)} moves where BFS needs ${moves(smallBfs)}, because it commits to the top right corner before it has seen the better turn.`,
    complexity: [
      "Every vertex is visited once and every edge is examined a constant number of times, so time is O(V + E), the same as BFS.",
      "The visited marks take O(V) space. The recursive form keeps at most one path on the stack, up to O(V) deep. The form shown here can hold one entry per edge, which on a grid is still proportional to the number of cells.",
    ],
    edges: [
      "**Missing visited check.** Without it, DFS walks around a cycle forever.",
      "**Deep recursion.** A long corridor can overflow the call stack in the recursive version. An explicit stack avoids that.",
      "**Neighbour order.** Pushing neighbours in a different order can give a completely different path on the same graph.",
      "**Infinite graphs.** DFS may follow one endless branch and never come back, so it is only guaranteed to find a target in a finite graph.",
    ],
    uses: [
      "Detecting cycles in a dependency graph",
      "Topological sorting of tasks or build steps",
      "Finding connected and strongly connected components",
      "Generating mazes and solving puzzles by backtracking",
    ],
    limits: [
      "The path it returns depends on neighbour order and can be far longer than necessary.",
      "A wrong turn near the start is only undone after everything behind it has been explored.",
    ],
    faq: [
      {
        q: "Is DFS faster than BFS?",
        a: "They share the same O(V + E) bound. DFS can get lucky and reach a distant target early, and it can also explore nearly everything first. See [BFS vs DFS](bfs-vs-dfs) on one maze.",
      },
      {
        q: "Does DFS need a stack?",
        a: "Yes, though it may be hidden. A recursive DFS uses the call stack, and an iterative one keeps its own.",
      },
      {
        q: "When should I choose DFS over BFS?",
        a: "Choose it when you need to know whether something is reachable, or when the order of finishing matters, as in topological sorting. Choose [BFS](bfs) when you need the fewest steps.",
      },
    ],
    related: [
      { slug: "bfs-vs-dfs", why: "One maze, two search orders, and the numbers for each." },
      { slug: "bfs", why: "Replace the stack with a queue and compare the trace." },
    ],
    sources: [
      ["Sedgewick and Wayne, Undirected graphs", "https://algs4.cs.princeton.edu/41graph/"],
      ["Sedgewick and Wayne, Directed graphs", "https://algs4.cs.princeton.edu/42digraph/"],
      [
        "NIST Dictionary of Algorithms, depth-first search",
        "https://xlinux.nist.gov/dads/HTML/depthfirst.html",
      ],
    ],
  },
  {
    id: "dijkstra",
    title: "Dijkstra's Algorithm Visualization with Its Heap · Stride",
    description:
      "See Dijkstra's algorithm settle cells one at a time with the priority queue beside it, stale entries included. Interactive run, pseudocode and a worked trace.",
    h1: "Dijkstra's algorithm visualization",
    lead: "Dijkstra's algorithm finds the cheapest path when moves have different costs. At each step it settles the unsettled cell with the smallest known distance. Those distances live in a min-heap, and watching the heap change is the quickest way to see why the answer is right.",
    updated: "2026-12-16",
    demo: `Dijkstra crossing a mud field with diagonal moves. It settles ${dijkstra.expanded} cells, finds a cheaper route to a waiting cell ${dijkstra.relaxations} times, and skips ${dijkstra.skips} stale heap entries on the way.`,
    problem: {
      heading: "What problem Dijkstra's algorithm solves",
      text: [
        "Given a graph whose edges have costs of zero or more, find the cheapest route from one node to another, or to every other node.",
        `Counting moves is not enough once costs differ. On the mud field prepared in Stride, the route with the fewest moves costs ${round2(mudBfs.pathCost)}. Dijkstra finds a longer walk around the mud that costs ${round2(mudDijkstra.pathCost)}.`,
      ],
    },
    how: {
      heading: "How Dijkstra's algorithm works",
      steps: [
        {
          title: "Start with one known distance",
          text: "The start has distance 0 and everything else is unknown. Push the start into a min-heap keyed by distance.",
        },
        {
          title: "Settle the nearest cell",
          text: "Pop the entry with the smallest distance. That distance is now final.",
        },
        {
          title: "Relax its neighbours",
          text: "For each neighbour, add the cost of the move to the settled distance. If the total beats the best one known so far, record it and push a new heap entry.",
        },
        {
          title: "Skip entries that went stale",
          text: "When a cheaper route is found, the old entry stays in the heap. It surfaces later, the cell is already settled, and the algorithm discards it.",
        },
        {
          title: "Stop when the target is settled",
          text: "Being seen is not enough, because a cheaper route to the target may still be waiting in the heap.",
        },
      ],
    },
    structure: {
      heading: "Inside the priority queue",
      text: [
        "The heap holds the frontier: cells that have been reached and are waiting to be settled. The smallest distance is always on top. Every other route still has to pass through something in the heap, and everything in the heap is at least as far away. With no negative costs, nothing can undercut the top entry later. That is why its distance is final.",
        "Textbook versions lower a key in place. Most real code pushes a duplicate and skips the old one later, which is called lazy deletion. Stride records the lazy version, so you can see stale entries struck through in the State panel.",
        "One detail is easy to miss. On a four-way grid where cost belongs to the cell you enter, stale entries never appear, because the first route found to a cell is already its cheapest. Allow diagonal moves, as in the run above, and they show up at once.",
      ],
    },
    worked: `A 5 by 3 grid where a digit is the cost of entering that cell and a dot costs 1. Distances in the heap are shown after each cell. The cheapest path costs ${smallDijkstra.pathCost} and takes ${smallDijkstra.expanded} settled cells to prove.`,
    complexity: [
      "With a binary heap, every edge can cause one push and one pop. That gives O(E log V) time, because log E is at most twice log V in a simple graph.",
      "The table lists O(V) space, which holds on a grid where each cell has a fixed number of neighbours. On dense graphs, lazy deletion can keep up to O(E) entries in the heap.",
      "A plain array in place of the heap takes O(V²), which is the better choice when the graph is very dense.",
    ],
    edges: [
      "**Negative edges.** A settled distance is never revisited, so one negative edge can make the result wrong. Use Bellman–Ford for those graphs.",
      "**Stopping too early.** Ending when the target is first discovered can return a path that is not the cheapest.",
      "**Zero-cost edges.** These are fine. The proof only needs costs that are not negative.",
      "**Unreachable target.** The heap empties without settling it.",
    ],
    uses: [
      "Route planning on road networks, usually as the base for faster variants",
      "Link-state routing protocols such as OSPF",
      "Game maps where terrain has different movement costs",
      "Any cheapest-sequence problem that can be drawn as a weighted graph",
    ],
    limits: [
      `It has no sense of direction. On a prepared 41 by 25 grid it settles ${plain.expanded} cells where A* closes ${astar.expanded}, and both return a path of cost ${plain.pathCost}.`,
      "It cannot handle negative edge costs.",
    ],
    faq: [
      {
        q: "What is the difference between Dijkstra and BFS?",
        a: "The structure they pull from. [BFS](bfs) takes the oldest entry in a queue, and Dijkstra takes the cheapest entry in a heap. When every move costs the same, both settle cells in order of distance.",
      },
      {
        q: "Why does Dijkstra fail with negative weights?",
        a: "It treats the smallest distance in the heap as final. A negative edge found later could lower a distance that was already settled, and the algorithm never goes back to fix it.",
      },
      {
        q: "What is a stale entry in the priority queue?",
        a: "It is a leftover from a route that has since been beaten. The cell was pushed again with a lower distance, and the old copy is ignored when it comes out.",
      },
    ],
    related: [
      { slug: "dijkstra-vs-a-star", why: "The same grid with and without a heuristic." },
      { slug: "a-star", why: "Dijkstra plus an estimate of the distance left." },
      { slug: "prim", why: "Nearly the same loop, used to build a spanning tree." },
    ],
    sources: [
      [
        "E. W. Dijkstra, A note on two problems in connexion with graphs (1959)",
        "https://doi.org/10.1007/BF01386390",
      ],
      ["Sedgewick and Wayne, Shortest paths", "https://algs4.cs.princeton.edu/44sp/"],
      ["Python documentation, heapq", "https://docs.python.org/3/library/heapq.html"],
    ],
  },
  {
    id: "astar",
    title: "A* Search Visualization: f, g and h at Each Step · Stride",
    description:
      "Run A* on a grid and read f, g and h for every cell in the open set. Change the heuristic or its weight and see how many cells the search saves.",
    h1: "A* search algorithm visualization",
    lead: "A* finds a cheapest path the way Dijkstra does, with one addition: an estimate of how far each cell is from the target. That estimate pulls the search toward the goal. Here you can read the cost so far, the estimate and their sum for every cell waiting in the open set.",
    updated: "2026-12-16",
    demo: `A* with the Manhattan heuristic on a 41 by 25 grid with scattered walls. It closes ${astar.expanded} cells and returns a path of cost ${astar.pathCost}. Dijkstra needs ${plain.expanded} cells on the same grid.`,
    problem: {
      heading: "What problem A* solves",
      text: [
        "A* finds the cheapest path between two known points. It is most useful when you can estimate the remaining distance cheaply, as you can on a map, in a game level or in many puzzles.",
        "Dijkstra searches outward evenly because it knows nothing about where the target is. A* uses that missing information.",
      ],
    },
    how: {
      heading: "How A* works",
      steps: [
        {
          title: "Give every cell three numbers",
          text: "`g` is the cost paid to get here. `h` is the estimated cost still to go. `f = g + h` is the estimated total for a path through this cell.",
        },
        {
          title: "Close the cell with the lowest f",
          text: "The open set is a min-heap ordered by `f`. Stride breaks ties in favour of the smaller `h`, which keeps the search heading for the goal.",
        },
        {
          title: "Relax the neighbours",
          text: "If the route through this cell gives a neighbour a lower `g`, record it and push a new entry. An older entry for the same cell becomes stale and is skipped later.",
        },
        {
          title: "Finish when the target is closed",
          text: "Follow the parent links back for the path.",
        },
      ],
    },
    structure: {
      heading: "The open set and the heuristic",
      text: [
        "The open set is the same min-heap Dijkstra uses. Only the key changes. Set `h` to zero everywhere and A* becomes Dijkstra, which you can try with the zero heuristic in the lab.",
        "A heuristic is admissible when it never overestimates the remaining cost. With an admissible heuristic, the first time the target leaves the open set its path is cheapest. On a four-way grid where each move costs at least 1, Manhattan distance is admissible. With diagonal moves it can overestimate, so use octile distance there.",
        `Multiplying \`h\` by a weight above 1 makes the search greedier. On a prepared mud field, weight 1 closes ${w1.expanded} cells for a path of cost ${round2(w1.pathCost)}. Weight 3 closes ${w3.expanded} cells and the path costs ${round2(w3.pathCost)}.`,
      ],
    },
    worked: `The 5 by 3 grid from the [Dijkstra page](dijkstra), where a digit is the cost of entering a cell. The number after each cell is its f value. A* closes ${smallAstar.expanded} cells and Dijkstra settles ${smallDijkstra.expanded}, and both find a path of cost ${smallAstar.pathCost}.`,
    complexity: [
      "The worst case matches Dijkstra with a binary heap: O(E log V) when the heuristic gives no useful guidance. With a consistent heuristic, no cell is closed twice.",
      "The best case, marked O(d), is a heuristic so accurate that the search walks straight along a path of d moves.",
      "Memory is usually the first limit. The open and closed sets can grow to hold the whole map.",
    ],
    edges: [
      "**A heuristic that overestimates.** The path may no longer be the cheapest. Sometimes that trade is worth making on purpose.",
      "**Manhattan distance with diagonals.** This is the most common accidental overestimate.",
      "**Admissible but inconsistent heuristics.** These can require reopening closed cells. The grid heuristics here are consistent when used with the matching movement rules.",
      "**No path.** A* explores everything reachable before it gives up, so it saves nothing over Dijkstra.",
    ],
    uses: [
      "Movement in games",
      "Robot motion planning on a grid or lattice",
      "Sliding puzzles and other state-space searches",
      "Route finding between two points on a map",
    ],
    limits: [
      "It is only as good as its heuristic. A weak estimate brings it back to Dijkstra's workload.",
      "It is built for one target. For distances to every node, Dijkstra is the right tool.",
    ],
    faq: [
      {
        q: "What do f, g and h mean in A*?",
        a: "`g` is the known cost from the start, `h` is the estimated cost to the target, and `f` is their sum. A* always closes the cell with the lowest `f`.",
      },
      {
        q: "Is A* always faster than Dijkstra?",
        a: "With a consistent heuristic it never needs to close a cell whose estimated total is above the cheapest path's cost, so it usually closes fewer. In mazes the saving can be small, because the straight-line direction is misleading. [Compare them here](dijkstra-vs-a-star).",
      },
      {
        q: "Which heuristic should I use on a grid?",
        a: "Use Manhattan for four-way movement, octile for eight-way movement, and Euclidean when any angle is allowed.",
      },
    ],
    related: [
      { slug: "dijkstra-vs-a-star", why: "See which cells only Dijkstra had to expand." },
      { slug: "greedy-best-first-search", why: "What happens when you keep h and drop g." },
      { slug: "dijkstra", why: "The same algorithm with h set to zero." },
    ],
    sources: [
      [
        "Hart, Nilsson and Raphael, A formal basis for the heuristic determination of minimum cost paths (1968)",
        "https://doi.org/10.1109/TSSC.1968.300136",
      ],
      [
        "Red Blob Games, Introduction to the A* algorithm",
        "https://www.redblobgames.com/pathfinding/a-star/introduction.html",
      ],
    ],
  },
  {
    id: "greedy",
    title: "Greedy Best-First Search Visualization · Stride",
    description:
      "Watch greedy best-first search charge at the target and walk into a trap. See the open set ordered by heuristic alone, and compare its path cost with A*.",
    h1: "Greedy best-first search visualization",
    lead: "Greedy best-first search always expands the cell that looks closest to the target. It never asks what the path has cost so far. On open ground that is very quick. Put a wall in the way and it can be fooled, which is what the run below shows.",
    updated: "2026-12-16",
    demo: `Greedy search meets a cup-shaped wall that faces the start. It expands ${greedy.expanded} cells and returns a path of cost ${greedy.pathCost}. A* finds one of cost ${trapAstar.pathCost} on the same grid.`,
    problem: {
      heading: "What problem greedy search solves",
      text: [
        "Sometimes any reasonable path will do, and you want it with as little searching as possible. Greedy best-first search trades the guarantee of a cheapest path for a search that heads directly at the goal.",
        "It also makes a good teaching example, because it isolates one half of A*. Seeing it fail explains why A* keeps track of the cost already paid.",
      ],
    },
    how: {
      heading: "How greedy best-first search works",
      steps: [
        {
          title: "Estimate the distance from the start",
          text: "Push the start into a min-heap ordered by the heuristic `h`.",
        },
        {
          title: "Expand the most promising cell",
          text: "Pop the cell with the smallest `h`. If it is the target, stop.",
        },
        {
          title: "Add neighbours that have not been seen",
          text: "Mark each one as seen, remember its parent and push it with its own `h`. A cell that has been seen is never reconsidered, even if a cheaper way to it turns up.",
        },
      ],
    },
    structure: {
      heading: "An open set that ignores cost",
      text: [
        "The structure is the same min-heap that A* and Dijkstra use. The key is what differs. Dijkstra sorts by cost so far, A* by cost so far plus the estimate, and greedy search by the estimate alone.",
        "Inside the trap, every cell near the back wall has a small `h`, so greedy search fills the cup before it considers going around. The numbers in the open set show it happening: low estimates crowd out the cells that lead to the exit.",
      ],
    },
    worked:
      "A 5 by 4 grid with three walls. The number after each cell is its estimated distance to the target. Greedy search finds a shortest path here, which it does not promise to do in general.",
    complexity: [
      "The worst case is the same as A* with a binary heap, O(E log V), because a misleading heuristic can send it through the whole graph. The best case, O(d), is a straight run to a target d moves away.",
      `On an open field the difference is clear. From the same start, greedy search expands ${openGreedy.expanded} cells and Dijkstra settles ${openDijkstra.expanded}.`,
    ],
    edges: [
      "**Concave obstacles.** A wall that curves around the start side is the worst case. The search has to fill it before it can leave.",
      "**Weighted terrain.** Costs are ignored, so it will walk straight through expensive ground.",
      "**No seen check.** Without one, the search can bounce between two cells with low estimates forever.",
    ],
    uses: [
      "Quick paths in games where a slightly odd route is acceptable",
      "A baseline when you test a new heuristic",
      "Very large search spaces where an optimal search will not finish",
    ],
    limits: [
      "It gives no bound on how bad the path can be.",
      "A small change in the map can turn a near-perfect path into a long detour.",
    ],
    faq: [
      {
        q: "What is the difference between greedy best-first search and A*?",
        a: "[A*](a-star) ranks cells by cost so far plus the estimate. Greedy search uses the estimate alone. That one missing term is the difference between a guaranteed cheapest path and a guess.",
      },
      {
        q: "Is greedy best-first search optimal?",
        a: "No. It is complete on a finite grid when it remembers which cells it has seen, so it will find a path if one exists. That path may be far from the cheapest.",
      },
    ],
    related: [
      { slug: "a-star", why: "Adds the cost so far and gets the guarantee back." },
      { slug: "dijkstra", why: "The opposite choice: cost so far and no estimate." },
    ],
    sources: [
      [
        "NIST Dictionary of Algorithms, best-first search",
        "https://xlinux.nist.gov/dads/HTML/bestfirst.html",
      ],
      [
        "Red Blob Games, Introduction to the A* algorithm",
        "https://www.redblobgames.com/pathfinding/a-star/introduction.html",
      ],
    ],
  },
];
