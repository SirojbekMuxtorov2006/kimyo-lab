import { z } from "zod";

export type ApiErrorCode =
  | "validation"
  | "invalid_credentials"
  | "email_taken"
  | "unauthorized"
  | "forbidden"
  | "invalid_token"
  | "rate_limited"
  | "bad_origin"
  | "not_found"
  | "server_error";

export function ok<T>(data: T, init?: ResponseInit) {
  return Response.json({ ok: true, data }, init);
}

export function fail(code: ApiErrorCode, status: number, details?: unknown) {
  return Response.json({ ok: false, error: { code, details } }, { status });
}

/** Rejects cross-site state-changing requests (CSRF defence in addition to SameSite cookies). */
export function checkOrigin(request: Request): Response | null {
  const origin = request.headers.get("origin");
  if (!origin) return null; // non-browser clients (curl, server-to-server)
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    if (new URL(origin).host === host) return null;
  } catch {
    /* fallthrough */
  }
  return fail("bad_origin", 403);
}

const MAX_BODY_CHARS = 100_000;

export async function parseBody<S extends z.ZodType>(
  request: Request,
  schema: S
): Promise<{ data: z.output<S>; error: null } | { data: null; error: Response }> {
  let raw: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_CHARS) return { data: null, error: fail("validation", 413, { body: "too_large" }) };
    raw = JSON.parse(text);
  } catch {
    return { data: null, error: fail("validation", 400, { body: "invalid_json" }) };
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return { data: null, error: fail("validation", 422, z.flattenError(parsed.error).fieldErrors) };
  }
  return { data: parsed.data, error: null };
}

export function clientIp(request: Request): string {
  // x-real-ip and the LAST x-forwarded-for entry are written by our reverse proxy;
  // earlier entries come from the client and can be forged to dodge rate limits.
  return (
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ||
    "local"
  );
}

/* Simple fixed-window in-memory rate limiter (per process). */
const buckets = (globalThis as unknown as { __kimyolabRate?: Map<string, { count: number; reset: number }> })
  .__kimyolabRate ?? new Map<string, { count: number; reset: number }>();
(globalThis as unknown as { __kimyolabRate?: typeof buckets }).__kimyolabRate = buckets;

export function rateLimit(
  request: Request,
  scope: string,
  limit: number,
  windowMs: number,
  identifier?: string
): Response | null {
  const key = `${scope}:${identifier ?? clientIp(request)}`;
  const t = Date.now();
  if (buckets.size > 10_000) for (const [k, b] of buckets) if (b.reset < t) buckets.delete(k);
  const bucket = buckets.get(key);
  if (!bucket || bucket.reset < t) {
    buckets.set(key, { count: 1, reset: t + windowMs });
    return null;
  }
  bucket.count += 1;
  if (bucket.count > limit) {
    const res = fail("rate_limited", 429);
    res.headers.set("Retry-After", String(Math.ceil((bucket.reset - t) / 1000)));
    return res;
  }
  return null;
}

/** Wraps a handler: origin check, and a JSON 500 instead of an HTML error page. */
export function handler(fn: (request: Request) => Promise<Response>, opts: { mutating?: boolean } = {}) {
  return async (request: Request) => {
    if (opts.mutating) {
      const bad = checkOrigin(request);
      if (bad) return bad;
      // Flood ceiling for every write; generous because a whole school shares one IP.
      const flood = rateLimit(request, "write", 900, 60_000);
      if (flood) return flood;
    }
    try {
      return await fn(request);
    } catch (error) {
      console.error(`[api] ${request.method} ${new URL(request.url).pathname}`, error);
      return fail("server_error", 500);
    }
  };
}

export const localeSchema = z.enum(["uz", "ru", "en"]).catch("uz");

/**
 * Returning the e-mailed link in the API response lets anyone reset anyone's password,
 * so it is opt-in (EXPOSE_DEV_LINKS=1) and never works in production.
 */
export const exposeDevLinks = () =>
  process.env.EXPOSE_DEV_LINKS === "1" && process.env.NODE_ENV !== "production" && !process.env.RESEND_API_KEY;
