import { Button } from "../primitives";
import { Eye } from "../icons";
import { useUI } from "@/store/ui";
import { INVARIANTS, INVARIANTS_APPROVED } from "@/core/invariants";
import { Swatch, type SwatchKind } from "./Swatch";
import { useMemo } from "react";
import { metricsAt, variantLabel, type Run } from "@/core/experiment";
import { getAlgo } from "@/core/info";
import { PRESENT_ROWS_PX, STAGE_ROWS_PX } from "@/lib/layout";
import { cn } from "@/lib/utils";
import { useLab } from "@/store/lab";
import { useLiveCursor, usePresented, usePresentedCursor } from "../clock";
import { useElementSize } from "../hooks";
import { useCommitCounter } from "../perf";
import { SearchView, SortView } from "./ArrayViews";
import { explain } from "./explain";
import { GraphView } from "./GraphView";
import { GridCanvas } from "./GridCanvas";
import { GradientView, KMeansView } from "./LearnViews";
import { TagAB } from "./Panels";

function LiveGraph({
  run,
  which,
  label,
  editable,
}: {
  run: Extract<Run, { family: "graph" }>;
  which: "a" | "b";
  label: string;
  editable: boolean;
}) {
  const exp = useLab((s) => s.exp);
  const cursor = useLiveCursor(which);
  return exp.family === "graph" ? (
    <GraphView run={run} cursor={cursor} input={exp.input} editable={editable} label={label} />
  ) : null;
}

function LiveKMeans({
  run,
  which,
  label,
  editable,
}: {
  run: Extract<Run, { family: "kmeans" }>;
  which: "a" | "b";
  label: string;
  editable: boolean;
}) {
  const cursor = useLiveCursor(which);
  return <KMeansView run={run} cursor={cursor} label={label} editable={editable} />;
}

function LiveGradient({
  run,
  which,
  label,
}: {
  run: Extract<Run, { family: "gradient" }>;
  which: "a" | "b";
  label: string;
}) {
  const cursor = useLiveCursor(which);
  return <GradientView run={run} cursor={cursor} label={label} />;
}

function Visual({
  run,
  which,
  diff,
  editable,
}: {
  run: Run;
  which: "a" | "b";
  diff: Run | null;
  editable: boolean;
}) {
  useCommitCounter("visual shell");
  const exp = useLab((s) => s.exp);
  const label = `Run ${which.toUpperCase()}, ${variantLabel(which === "a" ? exp.a : exp.b!)}`;
  switch (run.family) {
    case "grid":
      return exp.family === "grid" ? (
        <GridCanvas
          run={run}
          which={which}
          diff={diff && diff.family === "grid" ? diff : null}
          input={exp.input}
          editable={editable}
          values={exp.view.values}
          label={label}
        />
      ) : null;
    case "sort":
      return <SortView run={run} which={which} label={label} />;
    case "search":
      return <SearchView run={run} which={which} label={label} />;
    case "graph":
      return <LiveGraph run={run} which={which} label={label} editable={editable} />;
    case "kmeans":
      return <LiveKMeans run={run} which={which} label={label} editable={editable} />;
    case "gradient":
      return <LiveGradient run={run} which={which} label={label} />;
  }
}

function PaneHeader({
  run,
  which,
  compare,
  overlay,
}: {
  run: Run;
  which: "a" | "b";
  compare: boolean;
  overlay?: boolean;
}) {
  const exp = useLab((s) => s.exp);
  const runB = useLab((s) => s.runB);
  const cursor = usePresentedCursor(which);
  const cursorB = usePresentedCursor("b");
  const metrics = metricsAt(run, cursor);
  const v = which === "a" ? exp.a : exp.b!;
  if (overlay && runB) {
    const mb = metricsAt(runB, cursorB);
    const pick = (ms: typeof metrics) => ms.filter((m) => m.label !== "Frontier");
    return (
      <div className="flex h-9 shrink-0 items-center gap-4 overflow-hidden whitespace-nowrap border-b border-rule bg-surface px-3 max-sm:gap-3">
        {(
          [
            ["a", exp.a, pick(metrics)],
            ["b", exp.b!, pick(mb)],
          ] as const
        ).map(([tag, variant, ms]) => (
          <div key={tag} className="flex min-w-0 items-center gap-3">
            <TagAB which={tag} className="shrink-0" />
            <span className="truncate text-sm font-medium max-md:hidden">
              {variantLabel(variant)}
            </span>
            <span className="shrink-0 text-sm font-medium md:hidden">
              {getAlgo(variant.algo).short}
            </span>
            <dl className="flex shrink-0 items-baseline gap-x-3">
              {ms.map((m) => (
                <div
                  key={m.label}
                  className="flex items-baseline gap-1.5 max-md:[&:not(:first-child)]:hidden max-2xl:[&:nth-child(3)]:hidden"
                >
                  <dt className="text-2xs text-ink-3">{m.label}</dt>
                  <dd className="readout min-w-[3ch] text-right text-sm tabular-nums text-ink">
                    {m.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="flex h-9 shrink-0 items-center gap-4 overflow-hidden whitespace-nowrap border-b border-rule bg-surface px-3">
      <div className="flex min-w-0 max-w-[70%] shrink-0 items-center gap-2">
        {compare && <TagAB which={which} />}
        <span className="truncate text-sm font-medium">{variantLabel(v)}</span>
        {overlay && (
          <span className="flex items-center gap-1.5 text-xs text-ink-2">
            vs <TagAB which="b" /> {variantLabel(exp.b!)}
          </span>
        )}
      </div>
      <dl className="ml-auto flex h-9 min-w-0 flex-wrap content-start items-center justify-end gap-x-4 overflow-hidden">
        {metrics.map((m, i) => (
          <div
            key={m.label}
            className={cn("flex h-9 items-baseline gap-1.5 pt-2.5", i > 1 && "max-sm:hidden")}
          >
            <dt className="text-2xs text-ink-3">{m.label}</dt>
            <dd className="readout min-w-[4ch] text-right text-sm tabular-nums text-ink">
              {m.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Legend({ narrow = false }: { narrow?: boolean }) {
  const exp = useLab((s) => s.exp);
  const overlay = useLab(
    (s) => (s.exp.view.overlay || narrow) && s.exp.family === "grid" && !!s.runB,
  );
  const items: [SwatchKind, string][] = overlay
    ? [
        ["run-a", "only A"],
        ["run-b", "only B"],
        ["both", "both"],
        ["path-a", "A path"],
        ["path-b", "B path"],
        ["current", "current"],
        ["wall", "wall"],
        ["cost", "mud"],
      ]
    : exp.family === "grid"
      ? [
          ["pending", "frontier"],
          ["done", "expanded"],
          ["current", "current"],
          ["trail", "just expanded"],
          ["path", "path"],
          ["wall", "wall"],
          ["cost", "mud"],
        ]
      : exp.family === "sort"
        ? [
            ["pending", "compared"],
            ["current", "moved"],
            ["pivot", "pivot"],
            ["done", "sorted"],
            ["range", "active range"],
          ]
        : exp.family === "search"
          ? [
              ["range", "candidate range"],
              ["current", "probe"],
              ["found", "found"],
              ["reference", "target value"],
            ]
          : exp.family === "graph"
            ? [
                ["candidate", "candidate"],
                ["current-line", "under test"],
                ["path", "tree edge"],
                ["rejected", "rejected"],
                ["tree-node", "tree node"],
              ]
            : exp.model === "kmeans"
              ? [
                  ["unassigned", "unassigned"],
                  ["centroid", "centroid"],
                  ["range", "region of nearest centroid"],
                ]
              : [
                  ["fit", "current fit"],
                  ["current-line", "residuals, descent path"],
                  ["path", "best fit"],
                ];
  return (
    <ul
      className="flex h-7 items-center gap-x-3 overflow-hidden whitespace-nowrap text-xs text-ink-2"
      aria-label="Legend"
    >
      {items.map(([k, l]) => (
        <li key={l} className="flex shrink-0 items-center gap-1.5">
          <Swatch kind={k} />
          {l}
        </li>
      ))}
    </ul>
  );
}

export function Stage({
  narrow = false,
  bare = false,
  editable = true,
}: {
  narrow?: boolean;
  bare?: boolean;
  editable?: boolean;
}) {
  const runA = useLab((s) => s.runA);
  const runB = useLab((s) => s.runB);
  const overlay = useLab(
    (s) => (s.exp.view.overlay || narrow) && s.exp.family === "grid" && !!s.runB,
  );
  const [box, size] = useElementSize<HTMLDivElement>();
  const gw = useLab((s) => (s.exp.family === "grid" ? s.exp.input.w : 0));
  const gh = useLab((s) => (s.exp.family === "grid" ? s.exp.input.h : 0));
  const side = gw
    ? Math.min(size.w / 2 / gw, (size.h - 36) / gh) >= Math.min(size.w / gw, (size.h / 2 - 36) / gh)
    : size.w >= 720;
  const compare = !!runB;

  return (
    <div
      ref={box}
      data-tour="stage"
      className={cn(
        "flex h-full min-h-0 w-full [contain:strict]",
        compare && !overlay && (side ? "flex-row" : "flex-col"),
      )}
    >
      <Pane
        run={runA}
        which="a"
        compare={compare}
        overlay={overlay}
        diff={overlay ? runB : null}
        bare={bare && !compare}
        editable={editable}
      />
      {runB && !overlay && (
        <>
          <div className={side ? "w-px shrink-0 bg-rule" : "h-px shrink-0 bg-rule"} />
          <Pane run={runB} which="b" compare diff={null} editable={editable} />
        </>
      )}
    </div>
  );
}

function Pane({
  run,
  which,
  compare,
  overlay,
  diff,
  bare,
  editable,
}: {
  run: Run;
  which: "a" | "b";
  compare: boolean;
  overlay?: boolean;
  diff: Run | null;
  bare?: boolean;
  editable: boolean;
}) {
  return (
    <section
      className="flex min-h-0 min-w-0 flex-1 basis-0 flex-col"
      aria-label={`Run ${which.toUpperCase()}`}
    >
      {!bare && <PaneHeader run={run} which={which} compare={compare} overlay={overlay} />}
      <div
        className={cn(
          "relative min-h-0 flex-1 basis-0 [contain:strict]",
          run.family === "sort" || run.family === "search" ? "px-4 pb-2 pt-6" : "p-2",
        )}
      >
        <Visual run={run} which={which} diff={diff} editable={editable} />
      </div>
    </section>
  );
}

export function NowCaption({ large = false, flow = false }: { large?: boolean; flow?: boolean }) {
  useCommitCounter("caption");
  const runA = useLab((s) => s.runA);
  const runB = useLab((s) => s.runB);
  const { a: cursorA, b: cursorB } = usePresented();
  const playing = useLab((s) => s.playing);
  const editing = useLab((s) => s.editing);
  const hidden = useUI((s) => s.answersHidden);
  const setHidden = useUI((s) => s.setAnswersHidden);
  const a = useMemo(() => explain(runA, cursorA), [runA, cursorA]);
  const b = useMemo(() => (runB ? explain(runB, cursorB) : null), [runB, cursorB]);
  return (
    <div
      className={cn(
        "relative shrink-0 border-t border-rule bg-surface [contain:layout_paint]",
        !flow && "overflow-hidden",
        b && (flow ? "divide-y divide-rule" : "grid grid-cols-2 divide-x divide-rule"),
      )}
      style={
        flow
          ? undefined
          : {
              height: large
                ? PRESENT_ROWS_PX.caption
                : b
                  ? STAGE_ROWS_PX.captionCompare
                  : STAGE_ROWS_PX.caption,
            }
      }
      data-tour="now"
    >
      {editing ? (
        <p className="px-4 py-3 text-sm text-ink-2" role="status">
          Editing the input. The run is recorded again when you release.
        </p>
      ) : hidden ? (
        <div className="flex items-center gap-4 px-4 py-3">
          <p className={cn("font-bold text-ink", large ? "text-xl" : "text-md")}>Answers hidden</p>
          <p className="text-sm text-ink-2">
            <span className="ph">Predict the next step, then reveal it.</span>
          </p>
          <Button className="ml-auto" onClick={() => setHidden(false)}>
            <Eye />
            Reveal
          </Button>
        </div>
      ) : (
        <>
          <Line
            e={a}
            tag={runB ? "a" : undefined}
            algo={getAlgo(runA.algo).short}
            large={large}
            clip={!flow}
            invariant={INVARIANTS[runA.algo]}
          />
          {b && runB && (
            <Line
              e={b}
              tag="b"
              algo={getAlgo(runB.algo).short}
              large={large}
              clip={!flow}
              invariant={runB.algo !== runA.algo ? INVARIANTS[runB.algo] : undefined}
            />
          )}
        </>
      )}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {playing || editing || hidden ? "" : `${a.now}. ${a.why}`}
      </div>
    </div>
  );
}

function Line({
  e,
  tag,
  algo,
  large,
  invariant,
  clip,
}: {
  e: ReturnType<typeof explain>;
  tag?: "a" | "b";
  algo: string;
  large: boolean;
  invariant?: string;
  clip: boolean;
}) {
  return (
    <div className="flex min-w-0 gap-3 px-4 py-3">
      {tag && <TagAB which={tag} className="mt-0.5 shrink-0" />}
      <div className="min-w-0 flex-1">
        <p className={cn(clip && "truncate", "font-bold text-ink", large ? "text-xl" : "text-md")}>
          {!tag && <span className="mr-2 font-medium text-ink-3">{algo}</span>}
          {e.now}
        </p>
        <p
          className={cn("mt-1 text-ink-2", clip && "line-clamp-2", large ? "text-lg" : "text-sm")}
          title={e.why}
        >
          {e.why}
        </p>
        {invariant && (
          <p
            className={cn("mt-1.5 text-ink-2", clip && "truncate", large ? "text-md" : "text-xs")}
            title={invariant}
          >
            <span className="mr-1.5 font-bold text-ink">Invariant</span>
            <span className={cn(!INVARIANTS_APPROVED && "ph")}>{invariant}</span>
          </p>
        )}
        {e.next && (
          <p className={cn("mt-1.5 text-ink-3", clip && "truncate", large ? "text-md" : "text-xs")}>
            <span className="mr-1.5 font-bold text-ink-2">Next</span>
            {e.next}
          </p>
        )}
      </div>
    </div>
  );
}
