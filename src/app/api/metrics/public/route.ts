import { getPublicPlatformMetrics } from "@/server/analytics";
import { handler, ok } from "@/server/http";

export const GET = handler(async () => {
  const metrics = getPublicPlatformMetrics();
  return ok(metrics, { headers: { "Cache-Control": "no-store" } });
});
