import { useState } from "react";
import { createRoot } from "react-dom/client";
import { variantLabel } from "@/core/experiment";
import { getAlgo } from "@/core/info";
import { decode } from "@/core/share";
import { useIsCompact, useLayout } from "@/lib/layout";
import { useLab } from "@/store/lab";
import { useUI } from "@/store/ui";
import { usePresented } from "@/ui/clock";
import { Button, Segmented, TooltipProvider } from "@/ui/primitives";
import { CodePanel } from "@/ui/lab/Code";
import { explain } from "@/ui/lab/explain";
import { usePlaybackDriver } from "@/ui/lab/playback";
import { Stage } from "@/ui/lab/Stage";
import { StatePanel } from "@/ui/lab/StatePanel";
import { Transport } from "@/ui/lab/Transport";
import { Caption, PlayerFrame } from "./PlayerFrame";

function LiveCaption() {
  const run = useLab((s) => s.runA);
  const playing = useLab((s) => s.playing);
  const hidden = useUI((s) => s.answersHidden);
  const reveal = useUI((s) => s.setAnswersHidden);
  const { a } = usePresented();
  const e = explain(run, a);
  return (
    <>
      {hidden ? (
        <div className="flex items-center gap-4">
          <p className="text-md font-bold">Answers hidden</p>
          <Button onClick={() => reveal(false)}>Reveal</Button>
        </div>
      ) : (
        <Caption {...e} />
      )}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {playing || hidden ? "" : `${e.now}. ${e.why}`}
      </div>
    </>
  );
}

function Side() {
  const exp = useLab((s) => s.exp);
  const runA = useLab((s) => s.runA);
  const runB = useLab((s) => s.runB);
  const presented = usePresented();
  const [which, setWhich] = useState<"a" | "b">("a");
  const run = which === "b" && runB ? runB : runA;
  const cursor = presented[which];
  return (
    <div tabIndex={0} role="region" aria-label="Data structure and pseudocode">
      {runB && exp.b && (
        <div className="border-b border-rule px-4 py-2">
          <Segmented<"a" | "b">
            label="Inspect run"
            size="sm"
            value={which}
            onChange={setWhich}
            className="w-full"
            options={[
              { value: "a", label: `A ${variantLabel(exp.a)}` },
              { value: "b", label: `B ${variantLabel(exp.b)}` },
            ]}
          />
        </div>
      )}
      <StatePanel
        run={run}
        cursor={cursor}
        beforeTotals={
          <div className="border-t border-rule pb-2 pr-1">
            <h3 className="label px-4 pb-1 pt-3">
              Pseudocode <span className="font-medium text-ink-3">{getAlgo(run.algo).short}</span>
            </h3>
            <CodePanel run={run} cursor={cursor} tone={which} />
          </div>
        }
      />
    </div>
  );
}

function Player() {
  usePlaybackDriver();
  const grid = useLab((s) => s.exp.family === "grid");
  const narrow = useLayout() === "narrow";
  const compact = useIsCompact();
  return (
    <TooltipProvider>
      <PlayerFrame
        grid={grid}
        stage={<Stage narrow={compact} editable={false} />}
        caption={<LiveCaption />}
        transport={<Transport compact={narrow} />}
        side={<Side />}
      />
    </TooltipProvider>
  );
}

export function mount(el: HTMLElement) {
  const result = decode(el.dataset.player ?? "");
  if (!result.ok) return;
  useLab.getState().load(result.exp, result.cursor);
  createRoot(el).render(<Player />);
}
