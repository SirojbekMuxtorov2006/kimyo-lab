import { getLeaderboard } from "@/server/analytics";
import { handler, ok } from "@/server/http";

export const GET = handler(async (request) => {
  const url = new URL(request.url);
  const region = url.searchParams.get("region") ?? undefined;
  const entries = getLeaderboard({ region, limit: 50 });
  return ok({ entries }, { headers: { "Cache-Control": "no-store" } });
});
