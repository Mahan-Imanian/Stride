# Changelog

## Unreleased

### Algorithm pages

- Each of the 18 algorithms has a page with an explanation, a worked example, pseudocode, complexity and sources under a live player. Five pages compare two algorithms on one input, and one covers the data structures.
- The home page and these pages are HTML files written at build time, with their own titles, descriptions, link previews and structured data, a sitemap and a 404 page.
- Algorithm names on Explore open their page. Run at the end of each row opens the lab.
- The lab's panel headings are in order for screen readers, its tab list holds only tabs, and an empty queue is still a valid table.
- Merge sort's "Watch for" note said comparisons barely change with the input. Sorted input needs fewer, and the note says so now.

### Redesign: lecture-hall boards (in progress)

- New visual system recorded in [DESIGN.md](DESIGN.md): a charcoal slate blackboard dark theme with bright chalk and a whiteboard light theme with vivid markers, replacing the cream and vermilion palette.
- Type is Atkinson Hyperlegible Next and Mono, self-hosted as woff2 (Latin and Latin Extended), replacing IBM Plex. The built site drops from 1.5 MB to 749 KB because the Cyrillic subsets and woff fallbacks are gone.
- Labels are sentence case at 13px bold instead of uppercase tracked mono.
- Colour tokens are renamed by meaning: `action` for the primary button, `hot` for "look here now", and `enc-*` for the canvas encoding. Every encoding mark is now tested at 3:1 or better against an open cell in both themes.
- One motion token set (`--ease-out`, `--ease-inout`, `--ease-drawer`, 140, 180 and 240ms) and a `--travel` multiplier that reduced motion sets to 0. Buttons scale to 0.97 on press.
- The unused infinite `pulse` keyframe is removed.
- Canvas rendering follows one encoding for all five families: settled cells are hatched, cells in the heap or queue are outlined, the current cell is solid with a ring, results are lines on a halo, walls carry a contour, and mud is a dot stipple. In a comparison, run A and run B differ by hatch direction and path dash as well as colour, so every view passes deuteranopia, protanopia and tritanopia simulation.
- The board-work trail: the six most recently settled cells stay faintly lit, and the three cells the heap will settle next are numbered on the grid.
- Grid cells are placed on whole device pixels, and hatches are drawn at device resolution, so the canvas stays sharp at every display scale.
- k-means clusters use themed colours and a distinct marker shape each, replacing eight fixed colours that ignored the theme and paired red with green.
- No canvas or SVG text is smaller than 12px. Legends show the same hatch, outline, line or dot as the canvas instead of flat squares.
- Stepping backward animates each cell as the exact inverse of stepping forward.
- The timeline is a phase rail split at the run's own milestones, replacing an unlabelled colour barcode. The readout says "Step 60 of 659" and names the next milestone.
- Each step adds an invariant line (what stays true), drafted for all 18 algorithms and marked with a dotted underline until approved.
- Hide the answer (A, or the eye button): hides the narration, the path, the heap ranks and the Compare verdict while keeping the structure panels, for quizzes and lectures.
- Heaps and queues are announced as tables. Buttons and toggles are at least 44px on touch screens. Keyboard-opened overlays appear instantly; menus open from their trigger.
- No coloured left-border callouts remain; emphasis is a tint or weight.
- The lab opens on the experiment's question as its title, with the canvas and the structure beside it. Setup moves into a drawer at every width, giving the canvas 272px more. Share links keep the experiment (`x=`), so students see the question too.
- When a comparison finishes, its result appears under the question. Arrows step through all 14 experiments.
- In the Inspector, the structure comes first, then the pseudocode, then the totals. Comparisons show one legend instead of two.
- A labelled toolbar above the board holds the editing tools that used to sit in the Setup drawer: Wall, Mud, Erase, Start, Target, Clear and New layout on pathfinding grids, Move, Edge, Node and Delete on graphs, and New data elsewhere. It also appears in presentation mode.
- Panels can be minimized, collapsed or closed from their own header controls, as in a desktop editor: the explanation minimizes to a one-line bar, the side panel collapses to a strip of icons that reopen it on a tab, and the toolbar closes. A Window menu in the header brings any panel back and switches between three workspaces (Essentials, Lecture, Board only). The arrangement is remembered between visits.
- The keyboard shortcuts dialog no longer runs off the bottom of the screen; it fits the window and lists the shortcuts in two columns.
- Explore groups the experiments by family, each row led by its question, instead of a grid of identical cards. Open the lab is the primary action.

### Changed

- Captions have a fixed height again and long lines end in an ellipsis, with the full text on hover. Growing captions and the result line appearing used to move and resize the board by up to 92px during playback; it now stays put.

- Renamed from Algoscope to Stride. The repository moved from `Mahan-Imanian/ML-Algorithm-Visualizer` to `Mahan-Imanian/stride` (GitHub redirects the old repository URL).
- The site moved from `https://mahan-imanian.github.io/ML-Algorithm-Visualizer/` to `https://mahan-imanian.github.io/stride/`. The old address now returns 404; links shared from it still open through **Import experiment**.
- Exported files use the format name `stride.experiment`. Files exported as `algoscope.experiment` still import, and settings and saved experiments are kept.
- Parameter ranges are defined once per algorithm and shared by the editor, the link decoder and the generators.
- Tuning constants are named and documented in [docs/internals.md](docs/internals.md#tuning-constants).
- The scatter terrain hint says the generator redraws until the target is reachable instead of "always solvable".
- Figures in the README and docs that no script in the repository reproduces were removed.
- New mark and recaptured screenshots.

### Fixed

- A shared graph whose edges had all been removed was reopened with generated edges.
- Duplicate and reversed edges in a link were kept as separate edges.
- Grid cells in a link were accepted with trailing characters after a run length.
- An imported file with a missing or malformed version was reported as coming from a newer version.
- Links accepted parameter values outside the editor's ranges, such as 500 gradient steps.
- Custom sort input accepted hexadecimal, binary and exponent notation.
- A saved experiment with an unknown family crashed the saved list.
- A stored library that was not a list crashed the app on load.
- Importing a file or link at a saved step could open at step 0.
- Diagonal steps were detected wrongly in path costs.
- Jump search ran its jump phase on an empty array.
- Differing spanning-tree weights were blamed on the wrong cause.
- Insertion sort's sorted prefix was called final.
- Selection sort's About text overstated its swaps.
- The gradient run hid its start parameters at step 0.
- Linear search did not narrow its candidate range.
- The theme toggle stopped working after the first switch.
- Legends were clipped at 390 px.
- Presentation mode did not fit phones.
- The timeline thumb jumped back after a stale frame.
- Reduced motion used 0.01 ms transitions, which caused layout shift.

### Added

- `npm run bench`, `npm run perf` and `npm run lighthouse`.
- Tests for colour-token contrast, the figures quoted in the README, malformed links and files, and per-family properties and trace integrity.

### Removed

- Unused exports, icons and helpers.
- The review history file in `docs/`. Its maintainer notes moved to [docs/internals.md](docs/internals.md).

## 3.1.0

Layout stability, rendering and presentation. Released as Algoscope. The figures below were measured once at release; `npm run perf` now repeats the canvas-size and frame-time checks for the current code.

### Fixed

- **The visualization no longer moves when text changes.** In 3.0.0 the caption and the pane header could wrap, which resized the stage and made the canvas re-centre on every step: three different canvas sizes during one BFS run and fourteen during a comparison. The stage now sits in fixed grid tracks with `contain: strict`, and captions, headers and counters have fixed sizes. Across about 150 frames for each algorithm, every canvas kept exactly one size.
- **Large comparisons no longer stutter.** The 95th-percentile frame time on the largest weighted comparison fell from 233 ms to 17 ms. Canvases draw in `requestAnimationFrame` from the live cursor; text panels update at most 20 times a second during playback.
- A run switched from the palette could hand the code panel a cursor from the previous run and crash it.
- Typing `BFS` in the palette ranked the "BFS floods a maze" experiment above breadth-first search itself. Arrow-key order now matches the grouped order on screen.
- Sorting and gradient runs ended on a leftover sub-step ("First value is in place"). They now end with a summary of the run.
- Pointer labels in sorting and searching overlapped when two pointers sat on neighbouring bars.
- Dark-theme maze walls were brighter than the search itself.
- Phones lost the B tag in the comparison header, and the stage left empty space around wide grids.
- Accessibility: the orange actions fell below 4.5:1 contrast, empty lists were exposed as lists, headings skipped levels, the page had no main landmark, and four buttons had accessible names that didn't contain their visible text.

### Added

- **Presentation mode** (`P`): full screen, large type, toggleable code, state, explanation and metrics (`C`, `S`, `E`, `M`).
- **Motion tied to operations:** cells grow in when discovered, the edge to each queued neighbour draws in, the expanded cell crossfades, the path traces back from the target, bars travel to their new positions, and frontier rows slide as the queue changes. Motion is driven by elapsed time rather than frame count.
- **Graph editor:** connect, disconnect, add and delete nodes. Disconnected graphs produce a spanning forest and say so.
- **Bookmarks** (`B`) on the timeline, used as milestones by `[` and `]`.
- **Comparison:** grids overlay by default, the verdict names the cell where the two expansion orders diverge, and a chart plots both runs' progress.
- **Depth notes** for every algorithm: the state it keeps, guarantees, common mistakes, when to use it.
- **Frame monitor** (`H`): rAF frame times, dropped frames, per-surface draw time and per-component commit rate.

## 3.0.0

A rebuild of 2.0.0 after a review in October 2026. Released as Algoscope.

### Added

- **Explore page** with 14 prepared experiments, an algorithm reference table, recent and saved experiments.
- **Tour** with six steps that each wait for the action they describe: run, inspect, edit and compare.
- **Data-structure inspectors** for every algorithm: queue, stack, min-heap with stale entries, open set with g, h and f, call stack, merge buffer, pointers, candidate heap, sorted edges and union-find fragments, k-means clusters, gradient and velocity.
- **Explanations** for every operation, built from real values, plus a preview of the next one.
- **Comparison** of two algorithms, or two settings of one, on a shared input, with a metric table, written verdict and a grid overlay mode.
- **New algorithms:** greedy best-first, merge sort, heapsort, linear, binary and jump search, Prim, Kruskal.
- **New controls:** heuristics and heuristic weight for A\*, pivot rules for quicksort, diagonal moves, grid sizes, six terrain generators, mud cost, draggable start and target, keyboard and touch drawing, custom arrays, array orders, search target placement, draggable graph nodes, k-means datasets and initialisations (including hand-placed), learning rate, momentum, starting parameters and step count.
- **Playback:** logical steps or single operations, checkpoints, an activity minimap on the timeline, adaptive speed.
- **Sharing:** links that reproduce the exact experiment, optionally at a step; JSON export and a working import; a saved-experiment library; automatic resume.
- **Command palette** with grouped, keyboard-navigable results over every action, algorithm and experiment.
- **Settings:** theme (Paper, Scope, system), motion (system, reduced, full), single-key shortcuts on or off.
- **Chrome extension** (Manifest V3) built from the same source.
- **New visual identity:** custom mark and icons, self-hosted IBM Plex, colour tokens that support opacity, two themes.

### Fixed

- Gradient descent drew every point outside the canvas.
- k-means converged in two frames with nothing to watch; k-means++ picked the wrong point.
- Pseudocode highlighted the wrong line for Dijkstra, A\*, selection sort and quicksort, and never moved for the learning algorithms.
- Opacity utilities on colour tokens produced no CSS.
- Hidden inspector tabs kept taking up space.
- The phone layout hid the target and tools; there was no touch drawing and no inspector below 1024px.
- Global shortcuts hijacked sliders, buttons and the grid; sliders had no accessible names; the grid was 680 tab stops.
- The status line said "Press Run" during playback.
- The palette could not find "bfs"; export omitted the grid and could not be imported.
- Dijkstra and A\* were labelled O(E log V) but scanned a set; they now use a binary heap.
- The README claimed WCAG AA and cited a branch that did not exist.

### Removed

- `lucide-react`, `sonner` and the Google Fonts request.
- Radial gradient background, glassy overlays, glow shadows and the violet palette.
- The trailing "sorted" padding events and the duplicated per-cell events that made a default BFS take six minutes.

## 2.0.0

Rewrite as a React, TypeScript and Vite application on a framework-free core.
