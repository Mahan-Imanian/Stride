import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The same boxes hold the prerendered picture and the live player that replaces it, so every
 * row has a fixed height and nothing on the page moves when the player starts.
 */
export function PlayerFrame({
  grid,
  stage,
  caption,
  transport,
  side,
}: {
  grid: boolean;
  stage: ReactNode;
  caption: ReactNode;
  transport: ReactNode;
  side: ReactNode;
}) {
  return (
    <div className="grid h-full grid-cols-[minmax(0,1fr)] bg-surface lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-h-0 min-w-0 flex-col">
        <div
          className={cn(
            "shrink-0 bg-field lg:h-auto lg:min-h-0 lg:flex-1",
            grid ? "h-[calc((100vw-48px)*0.61+52px)] max-h-[560px]" : "h-[300px]",
          )}
        >
          {stage}
        </div>
        <div className="h-[132px] shrink-0 overflow-hidden border-t border-rule px-4 py-3">
          {caption}
        </div>
        <div className="h-[148px] shrink-0 lg:h-[88px]">{transport}</div>
      </div>
      <div className="h-[300px] min-h-0 overflow-y-auto border-t border-rule lg:h-auto lg:border-l lg:border-t-0">
        {side}
      </div>
    </div>
  );
}

export function Caption({ now, why, next }: { now: string; why: string; next: string | null }) {
  return (
    <>
      <p className="truncate text-md font-bold text-ink">{now}</p>
      <p className="mt-1 line-clamp-2 text-sm text-ink-2">{why}</p>
      {next && (
        <p className="mt-1.5 truncate text-xs text-ink-3">
          <span className="mr-1.5 font-bold text-ink-2">Next</span>
          {next}
        </p>
      )}
    </>
  );
}
