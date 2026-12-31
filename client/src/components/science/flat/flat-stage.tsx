"use client";

import * as React from "react";
import { Pen } from "./pen";

/** What a drawing knows about time. */
export interface Clock {
  /** Seconds since the drawing was opened. */
  t: number;
  dt: number;
  /** A phase that grows at `rate` per second and does not jump when the rate changes. */
  phase: (rate: number, key?: string) => number;
  /** Free memory for drawings that integrate motion. */
  mem: Record<string, number>;
}
export type Draw<P> = (pen: Pen, params: P, clock: Clock) => void;
export type Box = [x0: number, x1: number, y0: number, y1: number];

const BOX: Box = [-3.2, 3.2, -0.25, 4];
const FRAME = 1000 / 30;

/** Moves plain numbers toward their targets; everything else is taken as it is. */
function ease<P extends object>(shown: P, target: P, k: number): { next: P; settled: boolean } {
  let settled = true;
  const next = { ...target };
  for (const key of Object.keys(target) as (keyof P)[]) {
    const [a, b] = [shown[key], target[key]];
    if (typeof a !== "number" || typeof b !== "number" || !Number.isFinite(a) || !Number.isFinite(b)) continue;
    if (Math.abs(b - a) <= Math.max(1e-4, Math.abs(b) * 0.002)) continue;
    settled = false;
    next[key] = (a + (b - a) * k) as P[keyof P];
  }
  return { next, settled };
}

/**
 * A flat 2D drawing on one canvas. It costs almost nothing: at most 30 frames a second, no frames at all when
 * nothing moves, when the drawing is off screen, or when the tab is in the background.
 */
export function FlatStage<P extends object>({ draw, params, label, animated = true, box = BOX, onPick, onDrag, className }: {
  draw: Draw<P>;
  params: P;
  label: string;
  animated?: boolean;
  box?: Box;
  onPick?: (x: number, y: number) => void;
  /** Movement in scene units while the pointer is held down. */
  onDrag?: (dx: number, dy: number) => void;
  className?: string;
}) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const latest = React.useRef({ draw, params, animated });
  const wake = React.useRef(() => {});
  const view = React.useRef({ s: 1, ox: 0, oy: 0 });
  const held = React.useRef<[number, number] | null>(null);
  const [x0, x1, y0, y1] = box;

  React.useEffect(() => {
    latest.current = { draw, params, animated };
    wake.current();
  });

  React.useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const phases: Record<string, number> = {};
    const mem: Record<string, number> = {};
    let shown = latest.current.params;
    let [frame, last, t, visible] = [0, 0, 0, true];

    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      if (now - last >= FRAME - 2 && paintFrame(now)) stop();
    }
    /** Returns true when nothing is left to animate. */
    function paintFrame(now: number) {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const { draw: paint, params: target, animated: moving } = latest.current;
      const live = moving && !calm.matches;
      const { next, settled } = ease(shown, target, calm.matches ? 1 : Math.min(1, 0.12 + dt * 6));
      shown = next;
      t += live ? dt : 0;
      const { s, ox, oy } = view.current;
      ctx.clearRect(0, 0, el.width, el.height);
      paint(new Pen(ctx, s, ox, oy), shown, { t, dt: live ? dt : 0, mem, phase: (rate, key = "") => (phases[key] = (phases[key] ?? 0) + (live ? dt * rate : 0)) });
      return settled && !live;
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = last = 0;
    }
    function start() {
      if (!frame && visible) frame = requestAnimationFrame(tick);
    }
    wake.current = start;
    const resize = (width: number, height: number) => {
      if (!width || !height) return;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      const s = Math.min(el.width / (x1 - x0), el.height / (y1 - y0));
      view.current = { s, ox: el.width / 2 - ((x0 + x1) / 2) * s, oy: el.height / 2 + ((y0 + y1) / 2) * s };
      // resizing wipes a canvas, so draw at once instead of showing an empty frame
      paintFrame(performance.now());
      start();
    };
    const sizes = new ResizeObserver(([entry]) => resize(entry.contentRect.width, entry.contentRect.height));
    resize(el.clientWidth, el.clientHeight);
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    const onCalm = start;
    calm.addEventListener("change", onCalm);
    sizes.observe(el);
    sight.observe(el);
    start();
    return () => {
      stop();
      wake.current = () => {};
      sizes.disconnect();
      sight.disconnect();
      calm.removeEventListener("change", onCalm);
    };
  }, [x0, x1, y0, y1]);

  const at = (e: React.PointerEvent<HTMLCanvasElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    const k = e.currentTarget.width / r.width;
    const { s, ox, oy } = view.current;
    return [((e.clientX - r.left) * k - ox) / s, (oy - (e.clientY - r.top) * k) / s];
  };

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={label}
      className={className ?? "block size-full"}
      style={onDrag ? { touchAction: "pan-y", cursor: "grab" } : undefined}
      onPointerDown={(e) => {
        onPick?.(...at(e));
        if (!onDrag) return;
        held.current = at(e);
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!onDrag || !held.current) return;
        const [x, y] = at(e);
        onDrag(x - held.current[0], y - held.current[1]);
        held.current = [x, y];
      }}
      onPointerUp={() => void (held.current = null)}
      onPointerCancel={() => void (held.current = null)}
    />
  );
}

/** The flat view of one experiment: its formula on top, the drawing, and room for the teacher bar below. */
export function FlatBoard<P extends object>({ formula, ...stage }: { formula: string } & React.ComponentProps<typeof FlatStage<P>>) {
  return (
    <div className="absolute inset-0 flex flex-col bg-[#0d1220] pb-36 sm:pb-40">
      <p className="mx-auto max-w-full whitespace-pre-line px-4 pt-3 text-center font-serif text-lg font-bold leading-snug text-blue-100 sm:pt-5 sm:text-2xl">{formula}</p>
      <div className="min-h-0 flex-1 p-2 sm:p-4">
        <FlatStage {...stage} />
      </div>
    </div>
  );
}
