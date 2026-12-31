export type Pt = [number, number];
export const TAU = Math.PI * 2;

export const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** A fixed pseudo-random number in [0, 1) for each index, so particles keep their place between frames. */
export const seeded = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export function mixHex(a: string, b: string, k: number) {
  const [p, q] = [channels(a), channels(b)];
  return `rgb(${p.map((x, i) => Math.round(lerp(x, q[i], clamp(k)))).join(",")})`;
}

export const INK = "#dfe8d6";
export const MUTED = "#7d8f76";

interface Shape { fill?: string; stroke?: string; w?: number; a?: number }

/** Draws in scene units with y pointing up, so each scene reads like a sketch on paper. */
export class Pen {
  constructor(readonly ctx: CanvasRenderingContext2D, readonly s: number, readonly ox: number, readonly oy: number) {}
  X = (x: number) => this.ox + x * this.s;
  Y = (y: number) => this.oy - y * this.s;

  private paint({ fill, stroke, w = 2, a = 1 }: Shape) {
    const { ctx } = this;
    const before = ctx.globalAlpha;
    ctx.globalAlpha = before * a;
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = Math.max(0.75, (w * this.s) / 90);
      ctx.stroke();
    }
    ctx.globalAlpha = before;
  }
  circle(x: number, y: number, r: number, shape: Shape) {
    this.ellipse(x, y, r, r, shape);
  }
  ellipse(x: number, y: number, rx: number, ry: number, shape: Shape, turn = 0) {
    this.ctx.beginPath();
    this.ctx.ellipse(this.X(x), this.Y(y), Math.max(0, rx * this.s), Math.max(0, ry * this.s), -turn, 0, TAU);
    this.paint(shape);
  }
  /** `x`, `y` is the bottom left corner. */
  rect(x: number, y: number, w: number, h: number, shape: Shape, r = 0) {
    if (w <= 0 || h <= 0) return;
    this.ctx.beginPath();
    this.ctx.roundRect(this.X(x), this.Y(y + h), w * this.s, h * this.s, Math.min(r, w / 2, h / 2) * this.s);
    this.paint(shape);
  }
  line(points: Pt[], color: string, w = 2, dash?: Pt, a = 1) {
    const { ctx } = this;
    ctx.beginPath();
    points.forEach(([x, y], n) => (n ? ctx.lineTo(this.X(x), this.Y(y)) : ctx.moveTo(this.X(x), this.Y(y))));
    ctx.lineJoin = ctx.lineCap = "round";
    if (dash) ctx.setLineDash(dash.map((d) => d * this.s));
    this.paint({ stroke: color, w, a });
    ctx.setLineDash([]);
  }
  poly(points: Pt[], shape: Shape) {
    const { ctx } = this;
    ctx.beginPath();
    points.forEach(([x, y], n) => (n ? ctx.lineTo(this.X(x), this.Y(y)) : ctx.moveTo(this.X(x), this.Y(y))));
    ctx.closePath();
    ctx.lineJoin = "round";
    this.paint(shape);
  }
  /** A closed outline of cubic curves: the start, then control, control, end for each part. */
  curve(start: Pt, parts: [Pt, Pt, Pt][], shape: Shape) {
    const { ctx } = this;
    ctx.beginPath();
    ctx.moveTo(this.X(start[0]), this.Y(start[1]));
    for (const [a, b, c] of parts) ctx.bezierCurveTo(this.X(a[0]), this.Y(a[1]), this.X(b[0]), this.Y(b[1]), this.X(c[0]), this.Y(c[1]));
    this.paint(shape);
  }
  arrow(x: number, y: number, dx: number, dy: number, color: string, w = 4) {
    const n = Math.hypot(dx, dy);
    if (n < 0.05) return;
    const [ux, uy] = [dx / n, dy / n];
    const h = Math.min(0.2, n);
    const [ex, ey] = [x + dx, y + dy];
    this.line([[x, y], [ex - ux * h * 0.8, ey - uy * h * 0.8]], color, w);
    this.poly([[ex, ey], [ex - ux * h - uy * h * 0.55, ey - uy * h + ux * h * 0.55], [ex - ux * h + uy * h * 0.55, ey - uy * h - ux * h * 0.55]], { fill: color });
  }
  text(value: string, x: number, y: number, size = 0.24, color = INK, align: CanvasTextAlign = "center") {
    const { ctx } = this;
    // never smaller than readable, also on a phone
    ctx.font = `700 ${Math.max(11, size * this.s)}px system-ui, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(value, this.X(x), this.Y(y));
  }
  /** A label on a dark plate, readable over any drawing. */
  tag(value: string, x: number, y: number, size = 0.22) {
    const { ctx } = this;
    const px = Math.max(11, size * this.s);
    ctx.font = `700 ${px}px system-ui, sans-serif`;
    const w = ctx.measureText(value).width + px;
    ctx.beginPath();
    ctx.roundRect(this.X(x) - w / 2, this.Y(y) - px * 0.85, w, px * 1.7, px * 0.5);
    this.paint({ fill: "#050a02", a: 0.82 });
    this.text(value, x, y, size, "#ffffff");
  }
  /** Everything drawn in `body` is turned by `angle` (counter-clockwise) and scaled around the point. */
  turn(x: number, y: number, angle: number, body: () => void, scale = 1) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(this.X(x), this.Y(y));
    ctx.rotate(-angle);
    ctx.scale(scale, scale);
    ctx.translate(-this.X(x), -this.Y(y));
    body();
    ctx.restore();
  }
}
