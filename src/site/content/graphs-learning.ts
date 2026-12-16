import { getScenario } from "@/core/scenarios";
import { lossAt, bestFit } from "@/core/learn/gradient";
import { DEMOS, workedExample } from "../experiments";
import { gradientEnd, graphEnd, kmeansEnd } from "../trace";
import type { AlgoContent } from "./types";

const prim = graphEnd(DEMOS.prim());
const kruskal = graphEnd(DEMOS.kruskal());
const smallPrim = graphEnd(workedExample("prim"));
const nodes = prim.inTree.length;

const kmeans = kmeansEnd(DEMOS["k-means"]());
const inits = getScenario("kmeans-init")!.build(false);
const goodInit = kmeansEnd(inits);
const badInit = kmeansEnd(inits, "b");

const gradient = gradientEnd(DEMOS["gradient-descent"]());
const fit = bestFit(gradient.points);
const bestLoss = lossAt(gradient.points, fit.m, fit.b);
const rates = getScenario("lr-too-high")!.build(false);
const tooHigh = gradientEnd(rates, "b");

export const GRAPHS_LEARNING: AlgoContent[] = [
  {
    id: "prim",
    title: "Prim's Algorithm Visualization, Edge by Edge · Stride",
    description:
      "Watch Prim's algorithm grow a minimum spanning tree from one node, with every candidate edge listed by weight. Includes pseudocode and a worked example.",
    h1: "Prim's algorithm visualization",
    lead: "Prim's algorithm connects every node of a graph for the smallest total weight. It grows one tree and always adds the cheapest edge that reaches a new node. Beside the graph you can see every edge it is choosing from.",
    updated: "2026-12-16",
    demo: `Prim's algorithm on a graph of ${nodes} nodes and ${prim.edges.length} edges. It keeps ${prim.treeEdges} edges with a total weight of ${prim.total}.`,
    problem: {
      heading: "What problem Prim's algorithm solves",
      text: [
        "A spanning tree connects every node of a graph without any cycles. A minimum spanning tree does it with the smallest possible total edge weight.",
        "Think of laying cable between buildings. You want them all connected and you want to pay for as little cable as you can. The route between any two particular buildings does not have to be short.",
      ],
    },
    how: {
      heading: "How Prim's algorithm works",
      steps: [
        {
          title: "Pick any root",
          text: "The tree starts as a single node. All of its edges become candidates.",
        },
        {
          title: "Take the lightest candidate",
          text: "Pop the cheapest edge from a min-heap.",
        },
        {
          title: "Discard it if both ends are already connected",
          text: "Adding it would close a cycle.",
        },
        {
          title: "Otherwise grow the tree",
          text: "Add the edge and the new node, then push that node's edges to nodes outside the tree. Stop after V − 1 edges.",
        },
      ],
    },
    structure: {
      heading: "The candidate edges",
      text: [
        "The heap holds edges that touch the tree. The nodes fall into two groups, those inside the tree and those outside, and the candidates are the edges that cross between the groups. A few leftovers have both ends inside, and those are discarded when they surface.",
        "The cut property explains why the greedy choice is safe. For any way of splitting the nodes in two, a lightest edge crossing the split belongs to some minimum spanning tree.",
      ],
    },
    worked: `A graph with ${smallPrim.inTree.length} nodes. Each candidate is written as its two nodes with the weight in brackets. The finished tree weighs ${smallPrim.total}.`,
    complexity: [
      "With a binary heap of edges, each edge is pushed and popped at most once, so the time is O(E log E), which is the same as O(E log V).",
      "An adjacency matrix and a plain array give O(V²), which is better on dense graphs. The heap of edges takes O(E) space.",
    ],
    edges: [
      "**Disconnected graphs.** Prim only reaches the root's component. Restart it from an unvisited node to get a spanning forest.",
      "**Equal weights.** There may be several minimum trees. They all have the same total.",
      "**Negative weights.** These are fine. Only the order of the weights matters.",
      "**Directed graphs.** Spanning trees are defined for undirected graphs. The directed version needs a different algorithm.",
    ],
    uses: [
      "Planning networks such as cable, pipes or roads",
      "Approximate solutions for the travelling salesman problem",
      "Clustering, by removing the heaviest edges of the tree",
    ],
    limits: [
      "The tree does not give shortest paths between nodes. Use [Dijkstra's algorithm](dijkstra) for those.",
    ],
    faq: [
      {
        q: "Does the starting node matter in Prim's algorithm?",
        a: "It changes the order in which edges join. The total weight is the same from any root of a connected graph. If all weights are different, the tree itself is the same too.",
      },
      {
        q: "What is the difference between Prim's and Dijkstra's algorithm?",
        a: "The key in the heap. Prim ranks by the weight of a single edge, and Dijkstra ranks by the whole distance from the start.",
      },
      {
        q: "Is Prim's algorithm greedy?",
        a: "Yes. It takes the cheapest available edge each time and never reconsiders. The cut property guarantees that this works.",
      },
    ],
    related: [
      { slug: "prim-vs-kruskal", why: "Two routes to the same total weight." },
      { slug: "kruskal", why: "Merges many small trees where Prim grows one." },
      { slug: "dijkstra", why: "Nearly the same loop with a different key." },
    ],
    sources: [
      ["Sedgewick and Wayne, Minimum spanning trees", "https://algs4.cs.princeton.edu/43mst/"],
    ],
  },
  {
    id: "kruskal",
    title: "Kruskal's Algorithm Visualization & Union-Find · Stride",
    description:
      "Follow Kruskal's algorithm as it takes edges from lightest to heaviest and union-find rejects the ones that would close a cycle. Worked example included.",
    h1: "Kruskal's algorithm visualization",
    lead: "Kruskal's algorithm sorts all the edges and takes them from lightest to heaviest, skipping any that would form a cycle. Small fragments appear all over the graph and gradually merge into one tree. Union-find keeps track of which fragment each node belongs to.",
    updated: "2026-12-16",
    demo: `Kruskal's algorithm on the same ${nodes} nodes used on the Prim page. It looks at ${kruskal.considered} of the ${kruskal.edges.length} edges, rejects ${kruskal.rejected}, and finishes with a total weight of ${kruskal.total}.`,
    problem: {
      heading: "What problem Kruskal's algorithm solves",
      text: [
        "Like [Prim's algorithm](prim), it finds a minimum spanning tree: the cheapest set of edges that connects every node.",
        "It takes a different view of the problem. There is no starting node and no growing tree, only a list of edges sorted by weight and one question to ask about each.",
      ],
    },
    how: {
      heading: "How Kruskal's algorithm works",
      steps: [
        {
          title: "Sort the edges by weight",
          text: "This is usually the most expensive part.",
        },
        {
          title: "Put every node in its own set",
          text: "At the start there are V fragments with one node each.",
        },
        {
          title: "Look at the next lightest edge",
          text: "If its ends are in different sets, keep the edge and merge the two sets. If they are in the same set, skip it, because the ends are already connected.",
        },
        {
          title: "Stop after V − 1 edges",
          text: "One fragment is left, and it spans the graph.",
        },
      ],
    },
    structure: {
      heading: "How union-find spots a cycle",
      text: [
        "Union-find stores each set as a small tree of parent links. `find` follows the links to a representative, and `union` points one representative at the other. Two nodes are connected when their representatives match.",
        "Attaching the smaller tree to the larger one keeps the links short. With path compression as well, each operation takes nearly constant time on average over a long sequence.",
      ],
    },
    worked:
      "The same small graph as on the [Prim page](prim). The last column shows the sets held by union-find after each decision.",
    complexity: [
      "Sorting dominates, at O(E log E). The union-find work adds very little on top.",
      "If the edges arrive sorted, or the weights are small integers that can be bucketed, the rest runs in nearly linear time. The sets take O(V) space, on top of the list of edges.",
    ],
    edges: [
      "**Disconnected graphs.** The edges run out before V − 1 have been kept. What remains is a minimum spanning forest, with no extra work.",
      "**Equal weights.** Any order among ties gives a minimum tree, though not always the same one.",
      "**Parallel edges and loops.** The lightest parallel edge is used and the others are rejected. A loop is always rejected.",
    ],
    uses: [
      "Sparse graphs that are already stored as a list of edges",
      "Single-linkage clustering, by stopping when k fragments are left",
      "Generating mazes, by giving every wall a random weight",
    ],
    limits: [
      "It needs the edges up front. If they are produced as you explore, Prim fits better.",
      "On dense graphs, sorting every edge costs more than the array version of Prim.",
    ],
    faq: [
      {
        q: "How does Kruskal's algorithm detect a cycle?",
        a: "It asks union-find whether both ends of an edge are already in the same set. If they are, a path between them exists, and the new edge would close a loop.",
      },
      {
        q: "When is Kruskal better than Prim?",
        a: "When the graph is sparse, or the edges are already sorted. [See both on one graph](prim-vs-kruskal).",
      },
    ],
    related: [
      { slug: "prim-vs-kruskal", why: "Two routes to the same total weight." },
      { slug: "prim", why: "Grows one tree from a root." },
    ],
    sources: [
      ["Sedgewick and Wayne, Minimum spanning trees", "https://algs4.cs.princeton.edu/43mst/"],
    ],
  },
  {
    id: "kmeans",
    title: "K-Means Clustering Visualization, Step by Step · Stride",
    description:
      "Watch k-means assign points and move centroids one step at a time while the inertia falls. Try a bad starting position and see it settle on a worse answer.",
    h1: "K-means clustering visualization",
    lead: "K-means splits points into k groups by repeating two steps. Give each point to its nearest centre, then move each centre to the middle of its points. You can step through both here and watch the error fall.",
    updated: "2026-12-16",
    demo: `K-means with k = ${kmeans.centroids.length} on ${kmeans.points.length} points. The assignments settle in iteration ${kmeans.iteration} with an inertia of ${kmeans.inertia!.toFixed(3)}.`,
    problem: {
      heading: "What problem k-means solves",
      text: [
        "You have points with no labels and you suspect they form groups. K-means looks for k centres that make the total squared distance from each point to its nearest centre as small as it can.",
        "That total is called inertia. Finding the lowest possible inertia is hard in general, and k-means does not promise it. It improves the answer until it cannot improve it any further.",
      ],
    },
    how: {
      heading: "How k-means works",
      steps: [
        {
          title: "Place k starting centroids",
          text: "K-means++ picks them from the data and favours points that are far from the centroids already chosen.",
        },
        {
          title: "Assign",
          text: "Each point joins the cluster of its nearest centroid.",
        },
        {
          title: "Update",
          text: "Each centroid moves to the mean position of its points.",
        },
        {
          title: "Repeat until nothing changes",
          text: "When no point switches cluster, the centroids would not move again, so the run is over.",
        },
      ],
    },
    structure: {
      heading: "Why it always stops",
      text: [
        "Assigning points to a nearer centroid cannot raise the inertia. Neither can moving a centroid to the mean, because the mean is the position with the lowest total squared distance.",
        "The inertia never goes up, and there are only so many ways to split the points, so the process has to end. It can still end somewhere poor.",
        `Stride has a prepared run for that. On the same points, k-means++ finishes with an inertia of ${goodInit.inertia!.toFixed(3)}. Starting every centroid in one corner finishes at ${badInit.inertia!.toFixed(3)}.`,
      ],
    },
    worked:
      "The full run from the player. The inertia is measured after each assignment and again after each move.",
    complexity: [
      "One iteration compares n points with k centroids, so it costs O(n·k) for points in a fixed number of dimensions. Over i iterations that is O(n·k·i).",
      "The number of iterations is usually small in practice. Carefully built inputs can make it extremely large, which is why implementations set a limit.",
    ],
    edges: [
      "**Empty clusters.** A centroid can lose all of its points. Stride leaves it where it is. Other implementations move it to a faraway point.",
      "**Features on different scales.** A feature measured in thousands drowns out one measured in fractions. Scale the data first.",
      "**Outliers.** Squared distance gives one distant point a lot of pull.",
    ],
    uses: [
      "Grouping customers or documents by their features",
      "Reducing an image to k colours",
      "Compressing vectors by storing only the nearest centroid",
    ],
    limits: [
      "You have to choose k yourself.",
      "It prefers round clusters of similar size. The two moons dataset in the lab shows it cutting straight through curved groups.",
      "The result depends on the starting positions, so it is normal to run it several times and keep the best.",
    ],
    faq: [
      {
        q: "How do I choose k?",
        a: "Run it for several values and look at how the inertia falls. Adding clusters keeps lowering the best possible inertia, so look for the point where the gain becomes small, and check that the groups make sense for your data.",
      },
      {
        q: "Does k-means always find the best clusters?",
        a: "No. It stops at a local optimum that depends on the starting centroids. K-means++ and repeated runs make a bad result less likely.",
      },
      {
        q: "Is k-means the same as k-nearest neighbours?",
        a: "No. K-means groups unlabelled points. K-nearest neighbours predicts a label for a new point from labelled ones.",
      },
    ],
    related: [
      { slug: "gradient-descent", why: "Another method that improves an answer step by step." },
      { slug: "kruskal", why: "Stopped early, it gives single-linkage clusters." },
    ],
    sources: [
      [
        "scikit-learn user guide, Clustering",
        "https://scikit-learn.org/stable/modules/clustering.html",
      ],
    ],
  },
  {
    id: "gradient",
    title: "Gradient Descent Visualization: Learning Rates · Stride",
    description:
      "Fit a line with gradient descent and follow each step across the loss surface. Raise the learning rate and watch the same run bounce and then diverge.",
    h1: "Gradient descent visualization",
    lead: "Gradient descent improves a model by taking small steps downhill on its error. This page fits a straight line to points. You can follow each step on the loss surface and see what it does to the line.",
    updated: "2026-12-16",
    demo: `Gradient descent fitting a line to ${gradient.points.length} points. After ${gradient.step} steps the loss is ${gradient.loss.toFixed(5)}, and the best line possible has a loss of ${bestLoss.toFixed(5)}.`,
    problem: {
      heading: "What problem gradient descent solves",
      text: [
        "A model has parameters, and a loss that says how wrong it is. Gradient descent looks for parameters that make the loss small, using only the slope at the current position.",
        "For a straight line there is a formula that gives the answer directly. Most models have no such formula, and stepping downhill is how they are trained. The line is a good place to learn because its loss surface has just two dimensions and can be drawn.",
      ],
    },
    how: {
      heading: "How gradient descent works",
      steps: [
        {
          title: "Start somewhere",
          text: "Here the line starts with slope m = −1 and intercept b = 1, which is a poor fit on purpose.",
        },
        {
          title: "Measure the slope of the loss",
          text: "The gradient holds one number for each parameter. Together they point in the direction in which the loss rises fastest.",
        },
        {
          title: "Step the other way",
          text: "Subtract the gradient multiplied by the learning rate.",
        },
        {
          title: "Repeat",
          text: "Steps shrink as the surface flattens near the minimum, even when the learning rate stays the same.",
        },
      ],
    },
    structure: {
      heading: "The learning rate decides everything",
      text: [
        "The only state is the current parameters and, if you use momentum, a running velocity.",
        `Too small a learning rate crawls. Too large a one jumps across the valley and lands higher on the other side. In the prepared comparison, a rate of 0.6 settles and a rate of 0.85 ${tooHigh.phase === "diverged" ? "diverges" : "keeps bouncing"} after ${tooHigh.step} steps.`,
        "Momentum adds a fraction of the previous step to the next one. That smooths out the zig-zag in narrow valleys and speeds up travel along them.",
      ],
    },
    worked: "The start and the first steps of the run in the player.",
    complexity: [
      "Each step looks at every point once, so it costs O(n) for a model with two parameters. With d parameters it is O(n·d).",
      "Stochastic and mini-batch versions estimate the gradient from a few points. Their steps are cheaper and noisier, and they are the usual choice for large datasets.",
    ],
    edges: [
      "**A learning rate past the limit.** For a bowl-shaped loss there is a threshold set by the steepest direction. Above it every step overshoots further.",
      "**Features on different scales.** They stretch the bowl into a narrow valley, and the steepest direction then limits progress in all the others.",
      "**Flat regions.** A gradient near zero gives tiny steps, even far from a minimum.",
    ],
    uses: [
      "Training linear models, logistic regression and neural networks",
      "Fitting parameters where no direct formula exists",
      "Adjusting any system whose error has a slope you can measure",
    ],
    limits: [
      "On surfaces with several valleys it can settle in one that is not the lowest. The loss here has a single valley, so it has no such trap.",
      "It needs a loss with a usable gradient.",
    ],
    faq: [
      {
        q: "What happens if the learning rate is too high?",
        a: "The steps overshoot the minimum. Close to the limit, the path bounces from side to side before it settles. Past it, the loss grows with each step.",
      },
      {
        q: "What does momentum do?",
        a: "It keeps part of the previous step. Movement in a steady direction builds up, and movement that keeps flipping sign cancels out.",
      },
      {
        q: "Is gradient descent the same as backpropagation?",
        a: "No. Backpropagation computes the gradient in a neural network. Gradient descent uses a gradient to update the parameters.",
      },
    ],
    related: [
      { slug: "k-means", why: "Also lowers an error step by step, without a learning rate." },
      {
        slug: "greedy-best-first-search",
        why: "Another method that trusts only local information.",
      },
    ],
    sources: [
      ["Gabriel Goh, Why momentum really works (Distill)", "https://distill.pub/2017/momentum/"],
    ],
  },
];
