import { z } from "zod";
import { fail, handler, ok, parseBody, rateLimit } from "@/server/http";
import { normalizePhone, sendOtp } from "@/server/phone-otp";
import { telegramConfig } from "@/server/telegram";

const schema = z.object({ phone: z.string().max(32) });

/** Answers the same whether or not the number is known. */
export const POST = handler(
  async (request) => {
    const config = telegramConfig();
    if (!config) return fail("not_found", 404);
    const byIp = rateLimit(request, "otp-ip", 30, 10 * 60_000);
    if (byIp) return byIp;
    const { data, error } = await parseBody(request, schema);
    if (error) return error;
    const phone = normalizePhone(data.phone);
    if (!phone) return fail("validation", 400);
    const byPhone = rateLimit(request, "otp-phone", 3, 10 * 60_000, phone);
    if (byPhone) return byPhone;
    sendOtp(phone);
    return ok({ botUrl: `https://t.me/${config.username}?start=phone` });
  },
  { mutating: true }
);
