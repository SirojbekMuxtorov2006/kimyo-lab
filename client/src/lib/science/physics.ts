export const G = 9.81;

const rad = (deg: number) => (deg * Math.PI) / 180;

function agm(a: number, b: number): number {
  for (let i = 0; i < 20 && Math.abs(a - b) > 1e-12; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  return a;
}

/** Exact period of an ideal pendulum (valid for large swings too). */
export function pendulumPeriod(length: number, amplitudeDeg: number, g = G): number {
  return (2 * Math.PI * Math.sqrt(length / g)) / agm(1, Math.cos(rad(amplitudeDeg) / 2));
}

/** Block released from rest on an incline with friction coefficient `mu`. */
export function incline(angleDeg: number, mu: number, distance: number, g = G) {
  const a = g * (Math.sin(rad(angleDeg)) - mu * Math.cos(rad(angleDeg)));
  if (a <= 1e-9) return { slides: false, acceleration: 0, time: null, speed: 0 };
  return { slides: true, acceleration: a, time: Math.sqrt((2 * distance) / a), speed: Math.sqrt(2 * a * distance) };
}

/** Two resistors on an ideal voltage source. */
export function circuit(voltage: number, r1: number, r2: number, mode: "series" | "parallel") {
  const total = mode === "series" ? r1 + r2 : (r1 * r2) / (r1 + r2);
  const current = voltage / total;
  const i1 = mode === "series" ? current : voltage / r1;
  const i2 = mode === "series" ? current : voltage / r2;
  return { total, current, i1, i2, u1: i1 * r1, u2: i2 * r2, p1: i1 * i1 * r1, p2: i2 * i2 * r2, power: voltage * current };
}

/** Thin converging lens: 1/f = 1/d + 1/d'. A negative image distance means a virtual image. */
export function lens(f: number, d: number) {
  if (Math.abs(d - f) < 1e-9) return { kind: "none" as const, image: Infinity, magnification: Infinity };
  const image = (f * d) / (d - f);
  return { kind: image > 0 ? ("real" as const) : ("virtual" as const), image, magnification: -image / d };
}
