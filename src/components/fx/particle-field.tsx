"use client";

import * as React from "react";
import { useMotionPreferences } from "@/components/providers/motion-provider";
import { cn } from "@/lib/utils";

interface AtomParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  alpha: number;
}

const ATOM_COLORS = ["#7C5CFF", "#4F7CFF", "#22D3EE", "#F472B6", "#FBBF24"];

export interface ParticleFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Target particle count on desktop (150–400). Scaled automatically by `particleMultiplier` in Lite mode. */
  count?: number;
  /** Draw faint covalent bond lines between nearby atoms */
  connectBonds?: boolean;
}

/**
 * <ParticleField>
 * Floating atomic particles rendered on Canvas 2D with pointer repulsion,
 * automatic Lite-mode 3x reduction, IntersectionObserver off-screen pause,
 * and full disablement under `prefers-reduced-motion: reduce`.
 */
export function ParticleField({
  count = 180,
  connectBonds = true,
  className,
  ...rest
}: ParticleFieldProps) {
  const { reducedMotion, liteMode, particleMultiplier } = useMotionPreferences();
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [inView, setInView] = React.useState(true);

  React.useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    if (reducedMotion || !inView) return;
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const clampedBase = Math.min(400, Math.max(40, count));
    const finalCount = Math.max(24, Math.round(clampedBase * particleMultiplier));
    const maxDpr = liteMode ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);

    let width = 1;
    let height = 1;
    const pointer = { x: -9999, y: -9999 };

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * maxDpr);
      canvas.height = Math.floor(height * maxDpr);
      ctx.setTransform(maxDpr, 0, 0, maxDpr, 0, 0);
    };

    resize();

    const particles: AtomParticle[] = Array.from({ length: finalCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      r: 1.3 + (i % 4) * 0.65,
      color: ATOM_COLORS[i % ATOM_COLORS.length],
      alpha: 0.35 + (i % 5) * 0.12,
    }));

    const onPointerMove = (e: PointerEvent) => {
      const rect = wrapper.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };

    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    wrapper.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    const drawBonds = connectBonds && !liteMode;

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const distSq = dx * dx + dy * dy;

        if (distSq > 0 && distSq < 110 * 110) {
          const dist = Math.sqrt(distSq);
          const force = ((110 - dist) / 110) * 1.15;
          p.x += (dx / dist) * force;
          p.y += (dy / dist) * force;
        }

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        if (drawBonds && i % 2 === 0) {
          for (let j = i + 1; j < Math.min(particles.length, i + 10); j++) {
            const q = particles[j];
            const bdx = p.x - q.x;
            const bdy = p.y - q.y;
            const d2 = bdx * bdx + bdy * bdy;
            if (d2 < 86 * 86) {
              ctx.globalAlpha = (1 - d2 / (86 * 86)) * 0.16;
              ctx.strokeStyle = "#7C5CFF";
              ctx.lineWidth = 0.75;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      wrapper.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [reducedMotion, inView, count, connectBonds, liteMode, particleMultiplier]);

  if (reducedMotion) {
    return null;
  }

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      {...rest}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
