import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { prefersReducedMotion, useSettings } from "@/store/settings";

export interface Palette {
  bg: string;
  field: string;
  surface: string;
  sunken: string;
  rule: string;
  ruleStrong: string;
  ink: string;
  ink2: string;
  ink3: string;
  current: string;
  focus: string;
  open: string;
  closed: string;
  path: string;
  wall: string;
  wallEdge: string;
  weight: string;
  a: string;
  b: string;
  gridLine: string;
  cat: string[];
  rgb: (name: string, alpha?: number) => string;
}

function readPalette(): Palette {
  const cs = typeof document === "undefined" ? null : getComputedStyle(document.documentElement);
  const cache = new Map<string, string>();
  const channels = (name: string) => {
    let v = cache.get(name);
    if (v === undefined) {
      v = (cs?.getPropertyValue(`--${name}`) || "0 0 0").trim();
      cache.set(name, v);
    }
    return v;
  };
  for (const n of ["ink", "enc-current", "enc-a", "enc-b", "field"]) channels(n);
  const rgb = (name: string, alpha = 1) => `rgb(${channels(name)} / ${alpha})`;
  return {
    bg: rgb("bg"),
    field: rgb("field"),
    surface: rgb("surface"),
    sunken: rgb("sunken"),
    rule: rgb("rule"),
    ruleStrong: rgb("rule-strong"),
    ink: rgb("ink"),
    ink2: rgb("ink-2"),
    ink3: rgb("ink-3"),
    current: rgb("enc-current"),
    focus: rgb("focus"),
    open: rgb("enc-heap"),
    closed: rgb("enc-done"),
    path: rgb("enc-path"),
    wall: rgb("enc-wall"),
    wallEdge: rgb("enc-wall-edge"),
    weight: rgb("enc-cost"),
    a: rgb("enc-a"),
    b: rgb("enc-b"),
    gridLine: rgb("grid-line"),
    cat: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => rgb(`cat-${i}`)),
    rgb,
  };
}

let paletteVersion = 0;
const listeners = new Set<() => void>();
if (typeof window !== "undefined") {
  new MutationObserver(() => {
    paletteVersion++;
    listeners.forEach((l) => l());
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
}

export function usePalette(): Palette {
  const v = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => paletteVersion,
    () => 0,
  );
  const ref = useRef<{ v: number; p: Palette } | null>(null);
  if (!ref.current || ref.current.v !== v) ref.current = { v, p: readPalette() };
  return ref.current.p;
}

const never = () => () => {};

/** False while the prerendered home page is being hydrated, true from then on. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}

export function useReducedMotion(): boolean {
  const pref = useSettings((s) => s.motion);
  const [, force] = useState(0);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const on = () => force((n) => n + 1);
    mq?.addEventListener?.("change", on);
    return () => mq?.removeEventListener?.("change", on);
  }, []);
  return prefersReducedMotion(pref);
}

export function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setSize((s) =>
        Math.abs(s.w - r.width) < 0.5 && Math.abs(s.h - r.height) < 0.5
          ? s
          : { w: r.width, h: r.height },
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

export function setupCanvas(
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
): CanvasRenderingContext2D | null {
  const dpr = Math.min(2.5, window.devicePixelRatio || 1);
  const pw = Math.max(1, Math.round(w * dpr));
  const ph = Math.max(1, Math.round(h * dpr));
  if (canvas.width !== pw) canvas.width = pw;
  if (canvas.height !== ph) canvas.height = ph;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}
