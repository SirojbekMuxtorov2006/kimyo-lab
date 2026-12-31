import { z } from "zod";
import { getCurrentUser } from "@/server/auth";
import { trackEvent } from "@/server/analytics";
import { handler, ok, parseBody, rateLimit } from "@/server/http";

const eventSchema = z.object({
  // register, login, quiz and AI events are written by the server only
  type: z.enum(["lab_start", "payment_initiated", "content_share"]),
  payload: z
    .record(z.string(), z.unknown())
    .refine((p) => JSON.stringify(p).length <= 1000, "too_large")
    .optional(),
});

export const POST = handler(
  async (request) => {
  const limited = rateLimit(request, "events", 180, 60_000);
  if (limited) return limited;

  const { data, error } = await parseBody(request, eventSchema);
  if (error) return error;

  const user = await getCurrentUser();
  const id = trackEvent(user?.id ?? null, data.type, data.payload);
  return ok({ id }, { status: 201 });
  },
  { mutating: true }
);
