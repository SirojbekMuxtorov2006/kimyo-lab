import { describe, it, expect, beforeAll, vi } from "vitest";

process.env.DATABASE_PATH = ":memory:";
process.env.TELEGRAM_BOT_TOKEN = "test-token";
process.env.TELEGRAM_BOT_USERNAME = "test_bot";
process.env.TELEGRAM_WEBHOOK_SECRET = "test-secret";

import { handleUpdate, pollLogin, startLogin } from "../src/server/telegram";

type Body = { reply_markup: { inline_keyboard: { text: string; callback_data: string }[][] } };
const sent: { method: string; body: Body }[] = [];
beforeAll(() => {
  vi.stubGlobal("fetch", async (url: string, init: { body: string }) => {
    sent.push({ method: String(url).split("/").pop()!, body: JSON.parse(init.body) });
    return new Response("{}");
  });
});

const from = { id: 4242, first_name: "Test", last_name: "User" };

async function openBot(startToken: string) {
  sent.length = 0;
  await handleUpdate({ message: { text: `/start ${startToken}`, chat: { id: 1, type: "private" }, from } });
  return sent[0].body.reply_markup.inline_keyboard[0];
}
const press = (data: string) => handleUpdate({ callback_query: { id: "c", data, from } });

describe("telegram login", () => {
  it("signs in once after the right number is picked, and reuses the account", async () => {
    const login = startLogin("uz");
    const buttons = await openBot(login.startToken);
    expect(buttons).toHaveLength(3);
    expect(await pollLogin(login.secret)).toEqual({ status: "pending" });
    await press(buttons.find((b) => b.text === login.code)!.callback_data);

    const first = await pollLogin(login.secret);
    expect(first.status).toBe("confirmed");
    expect(await pollLogin(login.secret)).toEqual({ status: "expired" });

    const again = startLogin("uz");
    const next = await openBot(again.startToken);
    await press(next.find((b) => b.text === again.code)!.callback_data);
    const second = await pollLogin(again.secret);
    if (first.status !== "confirmed" || second.status !== "confirmed") throw new Error("not confirmed");
    expect(second.user.id).toBe(first.user.id);
    expect(second.user.full_name).toBe("Test User");
  });

  it("burns the attempt on a wrong number", async () => {
    const login = startLogin("uz");
    const buttons = await openBot(login.startToken);
    await press(buttons.find((b) => b.text !== login.code)!.callback_data);
    await press(buttons.find((b) => b.text === login.code)!.callback_data);
    expect(await pollLogin(login.secret)).toEqual({ status: "rejected" });
  });

  it("gives nothing to someone without the browser secret", async () => {
    const login = startLogin("uz");
    expect(await pollLogin(login.startToken)).toEqual({ status: "expired" });
  });
});
