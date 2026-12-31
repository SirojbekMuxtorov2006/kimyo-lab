"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function Slider(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  const { label, value, min, max, step = 1, unit = "", onChange } = props;
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2 text-[13px] font-semibold text-slate-200">
        <span>{label}</span>
        <span className="font-mono text-blue-300">
          {value}
          {unit}
        </span>
      </span>
      <input
        type="range"
        className="mt-1 h-8 w-full accent-[#b0d97a]"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

export function Choice<T extends string>(props: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={props.label}>
      <p className="text-[13px] font-semibold text-slate-200">{props.label}</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {props.options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={o.value === props.value}
            onClick={() => props.onChange(o.value)}
            className={cn(
              "rounded-xl border px-3 py-1.5 text-[13px] font-semibold transition-colors",
              o.value === props.value ? "border-blue-300 bg-[#8bc540] text-white" : "border-white/15 text-slate-300 hover:bg-white/10"
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Readouts({ items }: { items: [string, string][] }) {
  return (
    <dl className="grid grid-cols-2 gap-2" aria-live="polite">
      {items.map(([k, v]) => (
        <div key={k} className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">
          <dt className="text-[11px] text-slate-400">{k}</dt>
          <dd className="font-mono text-[15px] font-bold text-white">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export const primaryButton =
  "rounded-xl bg-[#8bc540] px-4 py-2.5 text-[13px] font-bold text-white transition hover:brightness-110 disabled:opacity-40";
