import { DEMOS, sortOf } from "../experiments";
import { sortEnd } from "../trace";
import type { AlgoContent } from "./types";

const run = (...args: Parameters<typeof sortOf>) => sortEnd(sortOf(...args));
const demo = (slug: string) => sortEnd(DEMOS[slug]());

const insertion = demo("insertion-sort");
const selection = demo("selection-sort");
const bubble = demo("bubble-sort");
const quick = demo("quicksort");
const merge = demo("merge-sort");
const heap = demo("heapsort");
const allEqual = sortEnd({
  ...sortOf("quick", "random"),
  input: { values: Array<number>(32).fill(5), preset: "custom", seed: 0 },
});

export const SORTING: AlgoContent[] = [
  {
    id: "insertion",
    title: "Insertion Sort Visualization, Step by Step · Stride",
    description:
      "See insertion sort grow a sorted prefix one value at a time, with live comparison and swap counts. Learn why it beats faster sorts on nearly sorted data.",
    h1: "Insertion sort visualization",
    lead: "Insertion sort works the way most people sort a hand of cards. It takes the next value and slides it left until it fits. The left side is always in order, and the player below counts exactly how much sliding that takes.",
    updated: "2026-12-16",
    demo: `Insertion sort on 32 shuffled values: ${insertion.compares} comparisons and ${insertion.swaps} swaps.`,
    problem: {
      heading: "Where insertion sort fits",
      text: [
        "It puts a list in order without extra memory, and it does well in two situations that come up all the time: the list is short, or it is already almost sorted.",
        "That is why it survives inside faster algorithms. Many production sorts switch to insertion sort once a range becomes small.",
      ],
    },
    how: {
      heading: "How insertion sort works",
      steps: [
        {
          title: "Treat the first value as sorted",
          text: "A single value is always in order, so the sorted prefix starts with length one.",
        },
        {
          title: "Take the next value",
          text: "Compare it with its left neighbour. If the neighbour is larger, swap them and compare again.",
        },
        {
          title: "Stop at the first value that is not larger",
          text: "Everything further left is smaller still, so there is nothing else to check. The prefix has grown by one.",
        },
      ],
    },
    structure: {
      heading: "The sorted prefix",
      text: [
        "Insertion sort keeps no separate structure. Its state is one boundary: everything to the left is sorted, everything to the right has not been looked at.",
        "Sorted does not mean final here. A small value near the end will still push every earlier value one place to the right. Compare that with [selection sort](selection-sort), where a placed value never moves again.",
      ],
    },
    worked: "Six values. The bar marks the end of the sorted prefix after each step.",
    complexity: [
      "Each swap fixes exactly one inversion, which is a pair of values in the wrong order. The number of swaps therefore equals the number of inversions in the input.",
      `A sorted list has none, so 32 sorted values take ${run("insertion", "sorted").compares} comparisons and no swaps. That is the O(n) best case. The same 32 values reversed take ${run("insertion", "reversed").compares} comparisons, the O(n²) worst case. Random input sits about halfway.`,
      "It sorts in place with O(1) extra memory.",
    ],
    edges: [
      "**Equal values.** It only moves past strictly larger values, so equal ones keep their order and the sort is stable.",
      "**One small value at the end.** It has to travel the full length of the list, one swap at a time.",
      "**Binary insertion.** Finding the position with binary search cuts comparisons, but the values still have to move, so the time stays quadratic.",
    ],
    uses: [
      "Short lists, and the small ranges inside hybrid sorts such as Timsort",
      "Data that is nearly in order, such as a sorted log with a few late entries",
      "Keeping a list sorted as values arrive one by one",
    ],
    limits: [
      "Work grows with the square of the length on random data, so it falls behind quickly past a few dozen values.",
    ],
    faq: [
      {
        q: "Why is insertion sort good for nearly sorted data?",
        a: "Its work depends on how many pairs are out of order. With only a few, almost every value needs one comparison and stays where it is.",
      },
      {
        q: "Is insertion sort better than bubble sort?",
        a: `Usually. Both make the same number of swaps, because each swap fixes one inversion. Insertion sort needs fewer comparisons: ${insertion.compares} against ${bubble.compares} on the same 32 values.`,
      },
      {
        q: "Is insertion sort stable?",
        a: "Yes, as long as it stops at equal values and does not slide past them.",
      },
    ],
    related: [
      { slug: "bubble-sort", why: "The same swaps, reached with more comparisons." },
      { slug: "selection-sort", why: "Few swaps, but no benefit from sorted input." },
      { slug: "merge-sort", why: "Steady n log n work on any input." },
    ],
    sources: [
      ["Sedgewick and Wayne, Elementary sorts", "https://algs4.cs.princeton.edu/21elementary/"],
      [
        "NIST Dictionary of Algorithms, insertion sort",
        "https://xlinux.nist.gov/dads/HTML/insertionSort.html",
      ],
    ],
  },
  {
    id: "selection",
    title: "Selection Sort Visualization with Live Counts · Stride",
    description:
      "Step through selection sort as it finds each minimum and moves it to the front. Watch the comparison count stay the same whatever order the input is in.",
    h1: "Selection sort visualization",
    lead: "Selection sort finds the smallest remaining value and moves it to the front, over and over. It makes very few swaps and a great many comparisons. The count of comparisons depends only on the length of the list, and the player makes that easy to check.",
    updated: "2026-12-16",
    demo: `Selection sort on 32 shuffled values: ${selection.compares} comparisons but only ${selection.swaps} swaps.`,
    problem: {
      heading: "Where selection sort fits",
      text: [
        "It sorts a list in place with as few swaps as possible. That matters when moving a value is expensive and comparing two values is cheap.",
        "It is also one of the easiest sorts to prove correct, which is why it turns up early in most courses.",
      ],
    },
    how: {
      heading: "How selection sort works",
      steps: [
        {
          title: "Scan for the smallest value",
          text: "Walk through the unsorted part and remember the index of the smallest value seen so far.",
        },
        {
          title: "Swap it to the front",
          text: "Exchange it with the first unsorted value. If it is already there, no swap is needed.",
        },
        {
          title: "Move the boundary and repeat",
          text: "That position is final. The next pass starts one place further right. After n − 1 passes the last value must be in place.",
        },
      ],
    },
    structure: {
      heading: "A prefix that is final",
      text: [
        "The state is a boundary and the index of the current minimum. Every value left of the boundary is in its final position and will not move again.",
        "The scan learns nothing that helps the next pass. Each pass starts from scratch, which is the waste that [heapsort](heapsort) removes. Heapsort is selection sort with a heap doing the searching.",
      ],
    },
    worked: "Six values. Everything before the bar is final.",
    complexity: [
      `The passes look at n − 1 values, then n − 2, and so on, which adds up to n(n − 1)/2 comparisons. For 32 values that is ${selection.compares}. Sorted input takes ${run("selection", "sorted").compares}, and so does reversed input. Best, average and worst case are all O(n²).`,
      "It makes at most n − 1 swaps, and it needs O(1) extra memory.",
    ],
    edges: [
      "**Already sorted input.** It makes zero swaps and still does every comparison.",
      "**Equal values.** The long-distance swap can carry a value past an equal one, so the usual version is not stable.",
      "**Finding both ends at once.** Tracking the minimum and maximum in one pass halves the number of passes. The work stays quadratic.",
    ],
    uses: [
      "Small lists of large records where writes cost far more than reads",
      "Teaching loop invariants, because the claim about the prefix is so simple",
    ],
    limits: [
      "It cannot take advantage of input that is already in order.",
      "On anything but tiny lists it is slower than sorts that run in O(n log n).",
    ],
    faq: [
      {
        q: "Why does selection sort always take O(n²)?",
        a: "It has to check every remaining value to be sure it has the smallest one, and it keeps no information from one pass to the next.",
      },
      {
        q: "Is selection sort stable?",
        a: "The common version is not. Swapping the minimum into place can jump a value over an equal one. Shifting values instead of swapping makes it stable, at the cost of more moves.",
      },
    ],
    related: [
      { slug: "heapsort", why: "The same idea with a faster way to find the next value." },
      { slug: "insertion-sort", why: "Also quadratic, but quick on nearly sorted input." },
    ],
    sources: [
      ["Sedgewick and Wayne, Elementary sorts", "https://algs4.cs.princeton.edu/21elementary/"],
      [
        "NIST Dictionary of Algorithms, selection sort",
        "https://xlinux.nist.gov/dads/HTML/selectionSort.html",
      ],
    ],
  },
  {
    id: "bubble",
    title: "Bubble Sort Visualization: Pass by Pass · Stride",
    description:
      "Watch bubble sort carry the largest value to the end on each pass, with swap counts and the early exit. See why small values near the end slow it down.",
    h1: "Bubble sort visualization",
    lead: "Bubble sort sweeps through a list and swaps neighbours that are out of order. Each sweep carries the largest remaining value to the end. It is slow in practice, but nothing shows the idea of sorting by local swaps more plainly.",
    updated: "2026-12-16",
    demo: `Bubble sort on 32 shuffled values: ${bubble.compares} comparisons and ${bubble.swaps} swaps.`,
    problem: {
      heading: "Where bubble sort fits",
      text: [
        "It sorts a list using one operation: compare two neighbours and swap them if needed. No indexes to remember, no extra memory, no recursion.",
        "Today its job is teaching. It introduces passes, invariants and early exits, and it gives the other sorts something to beat.",
      ],
    },
    how: {
      heading: "How bubble sort works",
      steps: [
        {
          title: "Compare neighbours from left to right",
          text: "If the left value is larger, swap the pair. The larger value then takes part in the next comparison, so it keeps moving right.",
        },
        {
          title: "Finish the pass",
          text: "The largest unsorted value has reached the end of the unsorted part. It is final.",
        },
        {
          title: "Repeat on a shorter range, or stop early",
          text: "Each pass can ignore the values already placed. If a whole pass makes no swaps, every neighbour is in order and so is the list.",
        },
      ],
    },
    structure: {
      heading: "A sorted suffix and one flag",
      text: [
        "The final values collect at the end of the array. Besides that boundary, bubble sort keeps a single flag that records whether the current pass has swapped anything.",
        "The flag is what makes the best case linear. Leave it out and sorted input costs as much as any other.",
      ],
    },
    worked:
      "Six values. Everything after the bar is final. The last pass makes no swaps, so the sort stops.",
    complexity: [
      `With the early exit, sorted input needs a single pass: ${run("bubble", "sorted").compares} comparisons for 32 values, which is O(n). Reversed input needs ${run("bubble", "reversed").compares}, and the average case is O(n²) too.`,
      "It sorts in place with O(1) extra memory.",
    ],
    edges: [
      "**Small values near the end.** They move left by one position per pass, so one misplaced small value can force almost every pass. These are often called turtles.",
      "**Equal values.** Equal neighbours are never swapped, so the sort is stable.",
      "**Forgetting to shrink the range.** The result is still right, but every pass repeats comparisons whose answer is already known.",
    ],
    uses: [
      "Introducing sorting, passes and invariants",
      "Checking whether a list is already sorted, in one pass",
    ],
    limits: [
      "It makes as many swaps as insertion sort and more comparisons, so there is little practical reason to choose it.",
    ],
    faq: [
      {
        q: "Why is it called bubble sort?",
        a: "Large values rise to the end of the list one swap at a time, like bubbles rising in water.",
      },
      {
        q: "Is bubble sort ever the right choice?",
        a: "Rarely. [Insertion sort](insertion-sort) is just as short to write, also stable, and makes fewer comparisons on the same data.",
      },
      {
        q: "What does the early exit change?",
        a: "Only the best case. A list that is already sorted finishes after one pass.",
      },
    ],
    related: [
      { slug: "insertion-sort", why: "The same number of swaps with fewer comparisons." },
      { slug: "selection-sort", why: "Trades nearly all of the swaps for a full scan." },
      { slug: "quicksort", why: "Moves values long distances in one swap." },
    ],
    sources: [
      [
        "NIST Dictionary of Algorithms, bubble sort",
        "https://xlinux.nist.gov/dads/HTML/bubblesort.html",
      ],
      ["Sedgewick and Wayne, Elementary sorts", "https://algs4.cs.princeton.edu/21elementary/"],
    ],
  },
  {
    id: "quick",
    title: "Quicksort Visualization: Pivots and Call Stack · Stride",
    description:
      "Step through quicksort with the pivot, partition pointers and recursion stack on screen. Switch the pivot rule and watch the worst case appear and vanish.",
    h1: "Quicksort visualization",
    lead: "Quicksort picks one value as a pivot, moves smaller values to its left, and then does the same to each side. Its speed depends on how evenly the pivot splits the range. The call stack beside the bars shows how even those splits really are.",
    updated: "2026-12-16",
    demo: `Quicksort with a last-element pivot on 32 shuffled values: ${quick.compares} comparisons and ${quick.swaps} swaps.`,
    problem: {
      heading: "Where quicksort fits",
      text: [
        "Quicksort is a general-purpose sort for data that fits in memory. It needs no second array, and it works on neighbouring elements, which suits the way processors cache memory.",
        "Variants of it sit behind the standard sorting functions of several languages, usually combined with a fallback that rules out the quadratic case.",
      ],
    },
    how: {
      heading: "How quicksort works",
      steps: [
        {
          title: "Choose a pivot",
          text: "Stride offers the last element, the median of the first, middle and last, or a random one. The chosen pivot is moved to the end of the range.",
        },
        {
          title: "Partition the range",
          text: "This is the Lomuto scheme. Pointer `j` scans the range while `i` marks where the next small value goes. Whenever `a[j]` is smaller than the pivot, swap it to `i` and advance `i`.",
        },
        {
          title: "Place the pivot",
          text: "Swap the pivot with the value at `i`. Everything to its left is smaller and everything to its right is not, so the pivot is in its final position.",
        },
        {
          title: "Recurse on both sides",
          text: "Each side is an independent, smaller problem. A range of zero or one value is already sorted.",
        },
      ],
    },
    structure: {
      heading: "What the call stack tells you",
      text: [
        "Each frame on the stack is a range waiting to be finished. With good pivots the ranges halve and the stack stays about log₂ n deep. With bad ones, each call removes a single value and the stack grows with the length of the list.",
        `Try it in the lab with sorted input. A last-element pivot needs ${run("quick", "sorted").compares} comparisons for 32 values, which is every possible pair. Median-of-three needs ${run("quick", "sorted", 32, "median3").compares} on the same list.`,
      ],
    },
    worked:
      "Six values with the last element as pivot. Values in square brackets are in their final position.",
    complexity: [
      "When the splits are reasonably even there are about log n levels of partitioning, and each level looks at n values. That gives O(n log n) in the best and average case.",
      "The worst case is O(n²). It happens when the pivot is always the smallest or largest value in its range.",
      "Extra memory is the call stack: O(log n) on average and O(n) in the worst case. Recursing into the smaller side first and looping over the larger one keeps it at O(log n).",
    ],
    edges: [
      "**Sorted or reversed input.** With a last-element pivot this is the worst case, and it is common in real data.",
      `**Many equal values.** The scheme used here sends every copy of the pivot to the same side. A list of 32 identical values takes ${allEqual.compares} comparisons, the same as the worst case. Three-way partitioning fixes this.`,
      "**Stability.** Long swaps can reorder equal values, so quicksort is not stable.",
    ],
    uses: [
      "General in-memory sorting of numbers and other simple values",
      "Finding the k-th smallest value with quickselect, which uses the same partition step",
    ],
    limits: [
      "It has no worst-case guarantee on its own. Introsort adds one by switching to heapsort when the recursion gets too deep.",
      "It is a poor choice when equal records must keep their order.",
    ],
    faq: [
      {
        q: "Why is quicksort O(n²) on sorted input?",
        a: "Only with a naive pivot. If the pivot is always the last element of a sorted range, one side is empty every time, and n rounds of partitioning are needed instead of about log n.",
      },
      {
        q: "Which pivot rule is best?",
        a: "Median-of-three handles sorted input well and is cheap. A random pivot makes the quadratic case very unlikely for any fixed input.",
      },
      {
        q: "Is quicksort faster than merge sort?",
        a: "Often in practice, because it sorts in place and uses the cache well. It usually makes more comparisons. [See both on the same input](merge-sort-vs-quicksort).",
      },
    ],
    related: [
      { slug: "merge-sort-vs-quicksort", why: "Both algorithms on one shuffled list." },
      { slug: "merge-sort", why: "Splits evenly every time and needs a buffer." },
      { slug: "heapsort", why: "In place with a guaranteed n log n." },
    ],
    sources: [["Sedgewick and Wayne, Quicksort", "https://algs4.cs.princeton.edu/23quicksort/"]],
  },
  {
    id: "merge",
    title: "Merge Sort Visualization with the Merge Buffer · Stride",
    description:
      "See merge sort split a list, then merge it back through a buffer one value at a time. Follow the recursion stack and learn why it is stable and predictable.",
    h1: "Merge sort visualization",
    lead: "Merge sort rests on one observation: joining two sorted lists is easy. It splits the list down to single values and joins them back together in order. The buffer it needs for joining is drawn under the array, so you can see where each value comes from.",
    updated: "2026-12-16",
    demo: `Merge sort on 32 shuffled values: ${merge.compares} comparisons and ${merge.writes} writes back to the array.`,
    problem: {
      heading: "Where merge sort fits",
      text: [
        "Merge sort gives the same O(n log n) bound on every input, and it keeps equal records in their original order. If you need either promise, it is the usual starting point.",
        "It also reads its input in sequence, which suits linked lists and files that are too large for memory.",
      ],
    },
    how: {
      heading: "How merge sort works",
      steps: [
        {
          title: "Split the range in half",
          text: "Keep splitting until every piece holds one value. A single value is already sorted.",
        },
        {
          title: "Copy the two halves to a buffer",
          text: "Both halves are sorted by now. Copying them out frees the array slots to be written again in order.",
        },
        {
          title: "Take the smaller front value",
          text: "Compare the first unused value of each half and write the smaller one back. On a tie, take the one from the left half.",
        },
        {
          title: "Copy what is left",
          text: "When one half runs out, the rest of the other is already in order and is copied straight across.",
        },
      ],
    },
    structure: {
      heading: "The buffer and the call stack",
      text: [
        "The buffer holds the two sorted runs being merged. Only their front values are ever compared, because everything behind them is at least as large.",
        "The call stack holds the ranges that are still open. Every split is even, so the stack is never deeper than about log₂ n. Compare that with [quicksort](quicksort), where the depth depends on the pivots.",
      ],
    },
    worked:
      "Six values. Each step is one finished merge, and the array is shown as it stands afterwards.",
    complexity: [
      "The list is halved about log₂ n times and each level moves n values, so the time is O(n log n) in every case.",
      `The order of the input still changes the number of comparisons. The 32 shuffled values need ${merge.compares}, and the same values already sorted need ${run("merge", "sorted").compares}, because one half runs out early in every merge.`,
      "The buffer takes O(n) extra memory. Linked lists can be merged by relinking nodes, which avoids it.",
    ],
    edges: [
      "**Ties.** Taking the left value first is what makes the sort stable. Reverse that choice and stability is lost.",
      "**Odd lengths.** The halves differ by one value, which needs no special handling.",
      "**Runs already in order.** If the last value on the left is not larger than the first on the right, the merge can be skipped. Natural merge sorts build on this.",
    ],
    uses: [
      "Sorting records by one field after another, where stability matters",
      "External sorting of files larger than memory",
      "Linked lists",
      "Counting inversions in a list",
    ],
    limits: [
      "It needs a second array as long as the input.",
      "On small ranges the copying costs more than it saves, so real versions switch to insertion sort there.",
    ],
    faq: [
      {
        q: "Why does merge sort need extra memory?",
        a: "Merging writes into the same slots it is reading from. Without a copy, values would be overwritten before they were used.",
      },
      {
        q: "Is merge sort stable?",
        a: "Yes, when ties go to the left half. That is why libraries use merge-based sorts for objects. Python's built-in sort, for example, is guaranteed to be stable.",
      },
    ],
    related: [
      { slug: "merge-sort-vs-quicksort", why: "Comparisons, moves and memory, side by side." },
      { slug: "insertion-sort", why: "The partner used on small ranges in hybrid sorts." },
      { slug: "heapsort", why: "The same bound without the buffer." },
    ],
    sources: [
      ["Sedgewick and Wayne, Mergesort", "https://algs4.cs.princeton.edu/22mergesort/"],
      ["Python documentation, Sorting techniques", "https://docs.python.org/3/howto/sorting.html"],
    ],
  },
  {
    id: "heap",
    title: "Heapsort Visualization: the Max-Heap in Action · Stride",
    description:
      "Watch heapsort build a max-heap inside the array, then pull out the largest value again and again. Step through every sift-down with the heap boundary shown.",
    h1: "Heapsort visualization",
    lead: "Heapsort arranges an array so that its largest value sits at the front, moves that value to the end, and repairs the arrangement. The heap lives inside the array being sorted. Stride marks where the heap stops and the sorted part begins.",
    updated: "2026-12-16",
    demo: `Heapsort on 32 shuffled values: ${heap.compares} comparisons and ${heap.swaps} swaps.`,
    problem: {
      heading: "Where heapsort fits",
      text: [
        "Heapsort sorts in place and never takes more than O(n log n) time. [Merge sort](merge-sort) needs a buffer to promise that, and [quicksort](quicksort) cannot promise it on its own.",
        "That combination makes it a safety net. Introsort, a common library design, starts as quicksort and switches to heapsort when the recursion goes too deep.",
      ],
    },
    how: {
      heading: "How heapsort works",
      steps: [
        {
          title: "Read the array as a tree",
          text: "The children of index `i` are at `2i + 1` and `2i + 2`. No pointers are needed.",
        },
        {
          title: "Build a max-heap from the bottom up",
          text: "Starting at the last parent, sift each value down until no child is larger. When the root has been processed, every parent is at least as large as its children.",
        },
        {
          title: "Swap the root with the last heap slot",
          text: "The root is the largest value left, so it belongs at the end of the heap region. The heap shrinks by one.",
        },
        {
          title: "Sift the new root down",
          text: "Swap it with its larger child until the heap rule holds again, then repeat from the previous step.",
        },
      ],
    },
    structure: {
      heading: "A heap inside the array",
      text: [
        "The array always has two parts: a max-heap at the front and the sorted values at the back. The boundary moves left by one after each extraction.",
        "A heap is only partly ordered. The root is the maximum, but its neighbours can be in any order, and that looseness is what makes it cheap to repair. Fixing the heap after an extraction follows one path down the tree, at most log₂ n levels.",
      ],
    },
    worked:
      "Six values. The first three steps build the heap. After that, each step moves the largest remaining value behind the bar.",
    complexity: [
      "Building the heap takes O(n), which is less than it first appears, because most subtrees are very small. The n − 1 extractions cost O(log n) each, so the total is O(n log n) in every case listed here.",
      `It makes more comparisons than merge sort on the same list: ${heap.compares} against ${merge.compares} for 32 values.`,
      "Extra memory is O(1).",
    ],
    edges: [
      "**A parent with one child.** The last parent may have no right child. Forgetting that check reads past the end of the heap.",
      "**Sifting with the smaller child.** Always swap with the larger one, or the new parent will be smaller than its other child.",
      "**Equal values.** Extraction moves values across the array, so heapsort is not stable.",
    ],
    uses: [
      "Systems with tight memory and a hard limit on running time",
      "The fallback inside introsort",
      "Picking the largest k values without sorting everything",
    ],
    limits: [
      "Sifting jumps between distant indexes, which makes poor use of the cache. Quicksort is usually quicker on real machines.",
      "It gains almost nothing when the input is already sorted.",
    ],
    faq: [
      {
        q: "Why does heapsort use a max-heap to sort in ascending order?",
        a: "Because the largest value can be swapped straight into the last slot, which the shrinking heap no longer needs. A min-heap would give you the smallest value with nowhere in the array to put it.",
      },
      {
        q: "Is building a heap O(n) or O(n log n)?",
        a: "Building from the bottom up is O(n). Inserting values one at a time is O(n log n) in the worst case.",
      },
    ],
    related: [
      { slug: "selection-sort", why: "The same plan without the heap." },
      { slug: "quicksort", why: "Usually quicker, with a weaker guarantee." },
      { slug: "dijkstra", why: "Another algorithm built on a binary heap." },
    ],
    sources: [
      ["Sedgewick and Wayne, Priority queues", "https://algs4.cs.princeton.edu/24pq/"],
      [
        "NIST Dictionary of Algorithms, heapsort",
        "https://xlinux.nist.gov/dads/HTML/heapSort.html",
      ],
    ],
  },
];
