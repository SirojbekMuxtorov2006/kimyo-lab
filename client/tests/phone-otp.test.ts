import { describe, it, expect, vi } from "vitest";

process.env.DATABASE_PATH = ":memory:";
process.env.TELEGRAM_BOT_TOKEN = "test-token";
process.env.TELEGRAM_BOT_USERNAME = "test_bot";
process.env.TELEGRAM_WEBHOOK_SECRET = "test-secret";

const sent: { chat_id: unknown; text: string }[] = [];
vi.stubGlobal("fetch", async (_url: string, init: { body: string }) => {
  sent.push(JSON.parse(init.body));
  return new Response("{}");
});

import { normalizePhone, sendOtp, verifyOtp } from "../src/server/phone-otp";
import { handleUpdate } from "../src/server/telegram";

const share = (from: number, owner: number, phone: string) =>
  handleUpdate({
    message: { chat: { id: from, type: "private" }, from: { id: from, first_name: "Ali" }, contact: { phone_number: phone, user_id: owner } },
  });
const lastCode = () => sent.at(-1)!.text.match(/\d{6}/)![0];

describe("phone sign-in", () => {
  it("normalizes numbers", () => {
    expect(normalizePhone("90 123-45-67")).toBe("998901234567");
    expect(normalizePhone("+998 (90) 123 45 67")).toBe("998901234567");
    expect(normalizePhone("123")).toBeNull();
  });

  it("ignores someone else's contact card", async () => {
    await share(1, 2, "+998900000001");
    sent.length = 0;
    sendOtp("998900000001");
    expect(sent).toEqual([]);
  });

  it("sends a code as soon as a number is shared", async () => {
    sent.length = 0;
    await share(9, 9, "+998900000009");
    expect((await verifyOtp("998900000009", lastCode()))?.telegram_id).toBe("9");
  });

  it("gives a code that works once", async () => {
    await share(5, 5, "+998900000005");
    sendOtp("998900000005");
    const code = lastCode();
    expect((await verifyOtp("998900000005", code))?.telegram_id).toBe("5");
    expect(await verifyOtp("998900000005", code)).toBeNull();
  });

  it("burns the code after five wrong tries", async () => {
    await share(7, 7, "+998900000007");
    sendOtp("998900000007");
    const code = lastCode();
    const wrong = code === "000000" ? "111111" : "000000";
    for (let i = 0; i < 5; i++) expect(await verifyOtp("998900000007", wrong)).toBeNull();
    expect(await verifyOtp("998900000007", code)).toBeNull();
  });
});
