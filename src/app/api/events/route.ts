import { z } from "zod";
import { getCurrentUser } from "@/server/auth";
import { TRACKED_EVENT_TYPES, trackEvent } from "@/server/analytics";
import { handler, ok, parseBody, rateLimit } from "@/server/http";

const eventSchema = z.object({
  type: z.enum(TRACKED_EVENT_TYPES),
  payload: z.record(z.string(), z.unknown()).optional(),
});

export const POST = handler(async (request) => {
  const limited = rateLimit(request, "events", 180, 60_000);
  if (limited) return limited;

  const { data, error } = await parseBody(request, eventSchema);
  if (error) return error;

  const user = await getCurrentUser();
  const id = trackEvent(user?.id ?? null, data.type, data.payload);
  return ok({ id }, { status: 201 });
});
