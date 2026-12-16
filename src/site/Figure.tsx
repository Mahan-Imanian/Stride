import type { Run } from "@/core/experiment";
import { EDGE_CANDIDATE, EDGE_REJECTED, EDGE_TREE } from "@/core/graph/graph";
import { CLOSED, OPEN } from "@/core/grid/machine";

const v = (name: string, alpha = 1) => `rgb(var(--${name}) / ${alpha})`;
const n = (x: number) => Math.round(x * 100) / 100;

function Hatch({ id, color, flip }: { id: string; color: string; flip?: boolean }) {
  return (
    <pattern
      id={id}
      width="4"
      height="4"
      patternUnits="userSpaceOnUse"
      patternTransform={`rotate(${flip ? 45 : -45})`}
    >
      <line x1="0" y1="0" x2="0" y2="4" stroke={color} strokeWidth="2" />
    </pattern>
  );
}

type Grid = Extract<Run, { family: "grid" }>;

function GridFigure({ run, other, cursor }: { run: Grid; other: Grid | null; cursor: number }) {
  const g = run.input;
  const s = 10;
  const a = run.player.at(cursor).state;
  const b = other?.player.at(Math.min(cursor, other.trace.events.length)).state;
  const kindOf = (i: number) => {
    if (g.cells[i] === 0) return "wall";
    const inA = a.status[i] === CLOSED;
    const inB = b ? b.status[i] === CLOSED : false;
    if (b) return inA && inB ? "both" : inA ? "onlyA" : inB ? "onlyB" : "";
    return inA ? "done" : a.status[i] === OPEN ? "open" : "";
  };
  const fills: Record<string, string> = {
    wall: v("enc-wall"),
    both: v("ink", 0.16),
    onlyA: "url(#fig-a)",
    onlyB: "url(#fig-b)",
    done: "url(#fig-done)",
  };
  const boxes: Record<string, string> = {};
  let mud = "";
  let open = "";
  for (let y = 0; y < g.h; y++) {
    for (let x = 0; x < g.w; ) {
      const kind = kindOf(y * g.w + x);
      let end = x + 1;
      while (end < g.w && kindOf(y * g.w + end) === kind) end++;
      if (kind === "open")
        for (let c = x; c < end; c++) open += `M${c * s + 2} ${y * s + 2}h6v6h-6z`;
      else if (kind)
        boxes[kind] =
          `${boxes[kind] ?? ""}M${x * s} ${y * s}h${(end - x) * s}v${s}h-${(end - x) * s}z`;
      x = end;
    }
    for (let x = 0; x < g.w; x++)
      if (g.cells[y * g.w + x] > 1)
        mud += `M${x * s + 2.5} ${y * s + 3}h1M${x * s + 6.5} ${y * s + 7}h1`;
  }
  const at = (cell: number) => `${(cell % g.w) * s + s / 2} ${Math.floor(cell / g.w) * s + s / 2}`;
  const line = (path: number[]) => path.map((c, i) => `${i ? "L" : "M"}${at(c)}`).join("");
  const [sx, sy] = at(g.start).split(" ");
  const [tx, ty] = at(g.target).split(" ");
  return (
    <svg viewBox={`0 0 ${g.w * s} ${g.h * s}`} className="h-full w-full" aria-hidden="true">
      <defs>
        <Hatch id="fig-done" color={v("enc-done")} />
        <Hatch id="fig-a" color={v("enc-a")} />
        <Hatch id="fig-b" color={v("enc-b")} flip />
      </defs>
      <rect width={g.w * s} height={g.h * s} fill={v("field")} stroke={v("rule")} />
      {Object.entries(boxes).map(([k, d]) => (
        <path key={k} d={d} fill={fills[k]} />
      ))}
      {mud && <path d={mud} stroke={v("enc-cost")} strokeWidth="1.2" />}
      {open && <path d={open} fill="none" stroke={v("enc-heap")} strokeWidth="1.2" />}
      {a.path.length > 0 && (
        <path
          d={line(a.path)}
          fill="none"
          stroke={v(b ? "enc-a" : "enc-path")}
          strokeWidth="3.4"
          strokeLinejoin="round"
        />
      )}
      {b && b.path.length > 0 && (
        <path
          d={line(b.path)}
          fill="none"
          stroke={v("enc-b")}
          strokeWidth="3"
          strokeDasharray="7 5"
        />
      )}
      <circle cx={sx} cy={sy} r="3.6" fill={v("ink")} />
      <circle cx={tx} cy={ty} r="3" fill={v("field")} stroke={v("ink")} strokeWidth="1.8" />
    </svg>
  );
}

const W = 640;
const H = 320;

function BarFigure({ run, cursor }: { run: Run; cursor: number }) {
  if (run.family !== "sort" && run.family !== "search") return null;
  let bars: { value: number; tone: string }[];
  if (run.family === "sort") {
    const s = run.player.at(cursor).state;
    const hot = s.compare && !s.compare.buf ? [s.compare.i, s.compare.j] : (s.swap ?? []);
    bars = s.order.map((item, i) => ({
      value: item < 0 ? 0 : s.values[item],
      tone: hot.includes(i) ? v("enc-current") : s.sorted[i] ? v("ink", 0.85) : v("ink", 0.35),
    }));
  } else {
    const s = run.player.at(cursor).state;
    bars = s.values.map((value, i) => ({
      value,
      tone:
        i === s.probe ? v("enc-current") : i >= s.lo && i <= s.hi ? v("ink", 0.7) : v("ink", 0.16),
    }));
  }
  const max = Math.max(...bars.map((x) => x.value), 1);
  const slot = W / bars.length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" aria-hidden="true">
      {bars.map((bar, i) => {
        const h = (bar.value / max) * (H - 16);
        return (
          <rect
            key={i}
            x={n(i * slot + slot * 0.12)}
            y={n(H - h)}
            width={n(slot * 0.76)}
            height={n(h)}
            fill={bar.tone}
          />
        );
      })}
    </svg>
  );
}

function GraphFigure({ run, cursor }: { run: Extract<Run, { family: "graph" }>; cursor: number }) {
  const { nodes, edges } = run.input;
  const s = run.player.at(cursor).state;
  const x = (i: number) => n(20 + nodes[i].x * (W - 40));
  const y = (i: number) => n(16 + nodes[i].y * (H - 32));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" aria-hidden="true">
      {edges.map(([a, b], i) => {
        const state = s.edgeState[i];
        const tree = state === EDGE_TREE;
        return (
          <line
            key={i}
            x1={x(a)}
            y1={y(a)}
            x2={x(b)}
            y2={y(b)}
            stroke={
              tree ? v("enc-path") : state === EDGE_CANDIDATE ? v("enc-heap") : v("ink", 0.25)
            }
            strokeWidth={tree ? 4 : 1.5}
            strokeDasharray={
              state === EDGE_CANDIDATE ? "6 4" : state === EDGE_REJECTED ? "2 5" : undefined
            }
          />
        );
      })}
      {nodes.map((_, i) => (
        <g key={i}>
          <circle
            cx={x(i)}
            cy={y(i)}
            r="10"
            fill={v("field")}
            stroke={v("ink")}
            strokeWidth="1.5"
          />
          <text x={x(i)} y={y(i) + 4} textAnchor="middle" fontSize="12" fill={v("ink")}>
            {i}
          </text>
        </g>
      ))}
    </svg>
  );
}

function LearnFigure({ run, cursor }: { run: Run; cursor: number }) {
  if (run.family !== "kmeans" && run.family !== "gradient") return null;
  const x = (p: number) => n(p * H);
  const y = (p: number) => n((1 - p) * H);
  if (run.family === "kmeans") {
    const s = run.player.at(cursor).state;
    return (
      <svg viewBox={`0 0 ${H} ${H}`} className="h-full w-full" aria-hidden="true">
        {s.points.map((p, i) => (
          <circle
            key={i}
            cx={x(p.x)}
            cy={y(p.y)}
            r="3"
            fill={s.assign ? v(`cat-${(s.assign[i] % 8) + 1}`) : v("ink-3")}
          />
        ))}
        {s.centroids.map((c, i) => (
          <path
            key={i}
            d={`M${n(x(c.x) - 7)} ${y(c.y)}h14M${x(c.x)} ${n(y(c.y) - 7)}v14`}
            stroke={v("ink")}
            strokeWidth="3"
          />
        ))}
      </svg>
    );
  }
  const s = run.player.at(cursor).state;
  return (
    <svg viewBox={`0 0 ${H} ${H}`} className="h-full w-full" aria-hidden="true">
      {run.input.points.map((p, i) => (
        <circle key={i} cx={x(p.x)} cy={y(p.y)} r="3" fill={v("ink-2")} />
      ))}
      <line
        x1={x(0)}
        y1={y(s.b)}
        x2={x(1)}
        y2={y(s.m + s.b)}
        stroke={v("enc-current")}
        strokeWidth="3"
      />
    </svg>
  );
}

/** A drawing of one recorded step, so a page shows its run before any script loads. */
export function RunFigure({
  run,
  other = null,
  cursor,
}: {
  run: Run;
  other?: Run | null;
  cursor: number;
}) {
  switch (run.family) {
    case "grid":
      return (
        <GridFigure run={run} other={other?.family === "grid" ? other : null} cursor={cursor} />
      );
    case "graph":
      return <GraphFigure run={run} cursor={cursor} />;
    case "sort":
    case "search":
      return <BarFigure run={run} cursor={cursor} />;
    default:
      return <LearnFigure run={run} cursor={cursor} />;
  }
}
