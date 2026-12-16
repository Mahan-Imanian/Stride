import type { SearchExp } from "@/core/experiment";
import { makeSearchInput } from "@/core/search/search";
import { DEMOS } from "../experiments";
import { searchEnd } from "../trace";
import type { AlgoContent } from "./types";

const linear = searchEnd(DEMOS["linear-search"]());
const binary = searchEnd(DEMOS["binary-search"]());
const jump = searchEnd(DEMOS["jump-search"]());
const size = linear.values.length;

const probes = (slug: string, n: number, mode: Parameters<typeof makeSearchInput>[1]) =>
  searchEnd({ ...(DEMOS[slug]() as SearchExp), input: makeSearchInput(n, mode, 2) }).probes;

export const SEARCHING: AlgoContent[] = [
  {
    id: "linear",
    title: "Linear Search Visualization, Step by Step · Stride",
    description:
      "Watch linear search check one slot after another and count every probe. See when a plain scan is the right choice and when sorting first pays off.",
    h1: "Linear search visualization",
    lead: "Linear search looks at each value in turn until it finds the one you asked for. It needs no setup and makes no promises about speed. The player counts its probes, so you can see what a better search has to beat.",
    updated: "2026-12-16",
    demo: `Linear search through ${size} sorted values. It finds its target after ${linear.probes} probes.`,
    problem: {
      heading: "What problem linear search solves",
      text: [
        "You have a list and you want to know whether a value is in it, and where. Nothing is known about the order of the list, so every value you skip could be the one you wanted.",
        "For unsorted data that you search once, nothing beats a scan. Sorting first would cost more than the search it speeds up.",
      ],
    },
    how: {
      heading: "How linear search works",
      steps: [
        { title: "Start at index 0", text: "Compare the first value with the target." },
        {
          title: "Return the index on a match",
          text: "The first match is the leftmost one, which is useful when values repeat.",
        },
        {
          title: "Otherwise move one slot right",
          text: "If the list is known to be sorted, you can stop as soon as a value is larger than the target. Stride applies that rule.",
        },
        {
          title: "Report absent at the end",
          text: "Reaching the end without a match proves that the value is missing.",
        },
      ],
    },
    structure: {
      heading: "One index, one claim",
      text: [
        "The whole state is an index. Everything to its left has been checked and ruled out.",
        "Each probe removes a single candidate. [Binary search](binary-search) removes half of them with the same amount of work, and that is the entire difference between the two.",
      ],
    },
    worked:
      "Sixteen sorted values with target 46. Each probe leaves one fewer position where the target could be.",
    complexity: [
      `Finding the value at position p takes p probes. The best case is the first slot, O(1). The worst case is the last slot or a missing value, O(n). On 128 values with the target at the end, it makes ${probes("linear-search", 128, "last")} probes.`,
      "It uses O(1) extra memory.",
    ],
    edges: [
      "**Empty list.** The loop never runs and the answer is absent.",
      "**Duplicates.** You get the first match. Keep scanning if you need all of them.",
      "**Floating point values.** Exact equality can miss a value that differs by a rounding error.",
    ],
    uses: [
      "Short lists, where the simplest code is also quick",
      "Unsorted data that is searched once or rarely",
      "Linked lists and streams, where you cannot jump to a position",
      "Searching by a condition, such as the first order above a certain total",
    ],
    limits: [
      "The work doubles when the list doubles.",
      "Repeated lookups in the same data deserve a sorted array or a hash table.",
    ],
    faq: [
      {
        q: "Is linear search ever faster than binary search?",
        a: "Yes. On very short lists, or when the target is near the front, a scan can finish first. It also wins whenever the data is unsorted and you only need one lookup.",
      },
      {
        q: "Does linear search need sorted data?",
        a: "No. Sorted data only lets it give up earlier when the value is missing.",
      },
    ],
    related: [
      { slug: "linear-search-vs-binary-search", why: "The same 128 values searched both ways." },
      { slug: "binary-search", why: "What sorted data makes possible." },
      { slug: "jump-search", why: "A halfway point between the two." },
    ],
    sources: [
      [
        "NIST Dictionary of Algorithms, linear search",
        "https://xlinux.nist.gov/dads/HTML/linearSearch.html",
      ],
    ],
  },
  {
    id: "binary",
    title: "Binary Search Visualization: lo, mid and hi · Stride",
    description:
      "Step through binary search and watch lo, mid and hi close in on the target. See why 128 values need at most 8 probes, plus the boundary bugs to avoid.",
    h1: "Binary search visualization",
    lead: "Binary search looks at the middle of a sorted list and throws away the half that cannot contain the target. Repeat that and even a long list runs out quickly. The player marks `lo`, `mid` and `hi` at every step, which is where most bugs in this algorithm hide.",
    updated: "2026-12-16",
    demo: `Binary search through the same ${size} sorted values used on the linear search page. It finds its target in ${binary.probes} probes.`,
    problem: {
      heading: "What problem binary search solves",
      text: [
        "It finds a value, or the place where that value belongs, in a sorted list you can index into.",
        "The same idea applies to any yes or no question whose answer changes only once along a range. Which commit introduced the bug? What is the smallest capacity that still works? Those are binary searches with no array in sight.",
      ],
    },
    how: {
      heading: "How binary search works",
      steps: [
        {
          title: "Mark the whole list as possible",
          text: "Set `lo` to the first index and `hi` to the last. If the target exists, it lies between them.",
        },
        {
          title: "Probe the middle",
          text: "Compare the value at `mid` with the target. On a match, return `mid`.",
        },
        {
          title: "Discard half",
          text: "If the middle value is too small, move `lo` to `mid + 1`. If it is too large, move `hi` to `mid - 1`.",
        },
        {
          title: "Stop when the range is empty",
          text: "Once `lo` passes `hi`, no position is left and the target is absent.",
        },
      ],
    },
    structure: {
      heading: "The range that must contain the answer",
      text: [
        "The state is two numbers and one promise: if the target is in the list, its index is between `lo` and `hi`. Every step keeps that promise while making the range smaller.",
        "The plus one and minus one matter. `mid` has already been checked, so leaving it in the range can trap the loop on a range that never shrinks.",
      ],
    },
    worked:
      "Sixteen sorted values with target 46. The last column is the range of indexes that could still hold it.",
    complexity: [
      `Each probe leaves at most half of the range, so n values need at most ⌊log₂ n⌋ + 1 probes. That is 7 for 64 values and 8 for 128. Searching 128 values for the last one takes ${probes("binary-search", 128, "last")} probes here.`,
      "The loop shown uses O(1) extra memory. A recursive version uses O(log n) stack space.",
      "Sorting first costs O(n log n). That pays off when you search the same data many times.",
    ],
    edges: [
      "**Overflow in the midpoint.** In languages with fixed-size integers, `(lo + hi) / 2` can overflow on huge arrays. Use `lo + (hi - lo) / 2`.",
      "**Duplicates.** This version returns any match. Finding the first or last match needs a small change that keeps searching after a hit.",
      "**Unsorted input.** The search still ends, but the answer can be wrong without any warning.",
      "**Empty list.** `hi` starts at −1, so the loop does not run.",
    ],
    uses: [
      "Lookups in sorted arrays and database index pages",
      "Insertion points, such as Python's `bisect`",
      "Finding the commit that broke a test, as `git bisect` does",
      "Searching for the smallest value that satisfies a condition",
    ],
    limits: [
      "The data must be sorted, and keeping an array sorted makes insertions slow.",
      "It needs random access. On a linked list, reaching the middle costs as much as a scan.",
    ],
    faq: [
      {
        q: "Why is binary search O(log n)?",
        a: "Because the range halves with each probe. The number of times you can halve n before nothing is left is about log₂ n, so doubling the list adds one probe.",
      },
      {
        q: "Should the loop use lo < hi or lo <= hi?",
        a: "It depends on what `hi` means. Here `hi` is the last possible index, so `lo <= hi` is right and a range of one value still gets checked. If `hi` is one past the end, use `lo < hi`.",
      },
      {
        q: "Does binary search work on a linked list?",
        a: "It gives the right answer, but walking to each midpoint takes linear time, so there is no gain over a [linear search](linear-search) in node visits.",
      },
    ],
    related: [
      { slug: "linear-search-vs-binary-search", why: "The same 128 values searched both ways." },
      { slug: "jump-search", why: "Another way to use sorted order." },
      { slug: "quicksort", why: "Sort the data first, with the same divide and conquer idea." },
    ],
    sources: [
      [
        "NIST Dictionary of Algorithms, binary search",
        "https://xlinux.nist.gov/dads/HTML/binarySearch.html",
      ],
      [
        "Joshua Bloch, Nearly all binary searches and mergesorts are broken",
        "https://research.google/blog/extra-extra-read-all-about-it-nearly-all-binary-searches-and-mergesorts-are-broken/",
      ],
      ["Python documentation, bisect", "https://docs.python.org/3/library/bisect.html"],
    ],
  },
  {
    id: "jump",
    title: "Jump Search Visualization: √n Steps at a Time · Stride",
    description:
      "See jump search leap ahead in blocks of √n and then scan back inside one block. Compare its probe count with linear and binary search on the same values.",
    h1: "Jump search visualization",
    lead: "Jump search skips through a sorted list in equal blocks. Once it has gone far enough, it scans the one block that could hold the target. It makes fewer probes than a full scan and steps backward only once.",
    updated: "2026-12-16",
    demo: `Jump search on the same ${size} sorted values. It uses ${jump.probes} probes. On that target, linear search used ${linear.probes} and binary search used ${binary.probes}.`,
    problem: {
      heading: "What problem jump search solves",
      text: [
        "Binary search hops back and forth across the data. That is fine in memory, but on some media going backward is slow. Jump search only moves forward while it looks for the right block, and then backs up once.",
        "In ordinary arrays [binary search](binary-search) is the better choice. Jump search is worth knowing because it shows how to balance two costs against each other.",
      ],
    },
    how: {
      heading: "How jump search works",
      steps: [
        {
          title: "Choose a block size",
          text: "Use ⌊√n⌋. For 16 values that is 4.",
        },
        {
          title: "Probe the last value of each block",
          text: "While that value is smaller than the target, jump one block further.",
        },
        {
          title: "Scan the block",
          text: "The first block whose last value is not smaller is the only one that can hold the target. Check it from left to right.",
        },
      ],
    },
    structure: {
      heading: "Two boundaries",
      text: [
        "The state is the start and end of the current block. Everything before the block is known to be smaller than the target.",
        "The block size is the interesting part. Larger blocks mean fewer jumps and a longer scan. With block size s the worst case is about n / s jumps plus s checks, and that sum is smallest when s is √n.",
      ],
    },
    worked: "Sixteen sorted values with target 46 and a block size of 4.",
    complexity: [
      "At most about √n jumps and √n checks gives O(√n) probes. The order sits between linear and binary search: for a million values, that means roughly two thousand probes at worst, against a million or twenty.",
      "It uses O(1) extra memory.",
    ],
    edges: [
      "**The last block may be short.** Clamp the end of the block to the length of the list.",
      "**Target larger than everything.** The jumps run off the end, and the search must stop and report absent.",
      "**Target in the first slot.** The end of the first block is checked before the scan starts, so even this case takes two probes.",
    ],
    uses: [
      "Sorted data where moving backward is expensive",
      "A stepping stone to skip lists and other structures with layered jumps",
    ],
    limits: ["With cheap random access, binary search does the same job in far fewer probes."],
    faq: [
      {
        q: "Why is the best jump size √n?",
        a: "The worst case costs about n / s + s. The two parts are equal when s = √n, and that is where the total is lowest.",
      },
      {
        q: "Is jump search better than binary search?",
        a: "Only when stepping back is costly. Binary search moves back and forth up to log₂ n times, and jump search goes back once.",
      },
    ],
    related: [
      { slug: "binary-search", why: "Fewer probes when you can jump anywhere." },
      { slug: "linear-search", why: "The scan that finishes each jump search." },
    ],
    sources: [
      [
        "NIST Dictionary of Algorithms, jump search",
        "https://xlinux.nist.gov/dads/HTML/jumpsearch.html",
      ],
    ],
  },
];
