// Local development only: Telegram cannot reach localhost, so this pulls updates
// (long polling) and forwards them to the app's webhook route.
// Run next to `npm run dev`:  npm run bot
const fs = require("fs");

if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");

const token = process.env.TELEGRAM_BOT_TOKEN;
const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
const app = process.env.APP_URL || "http://localhost:3000";
if (!token || !secret || !process.env.TELEGRAM_BOT_USERNAME) {
  console.error("Set TELEGRAM_BOT_TOKEN, TELEGRAM_BOT_USERNAME and TELEGRAM_WEBHOOK_SECRET in .env.local");
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  let offset = 0;
  console.log(`[bot] polling, forwarding to ${app}`);
  for (;;) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates?timeout=30&offset=${offset}`);
      const json = await res.json();
      if (!json.ok) {
        console.error(`[bot] ${json.error_code} ${json.description}`);
        if (json.error_code === 401) process.exit(1);
        if (json.error_code === 409) console.error("[bot] A webhook or another poller is using this bot. Use a separate bot for development.");
        await sleep(5000);
        continue;
      }
      for (const update of json.result) {
        offset = update.update_id + 1;
        const sent = await fetch(`${app}/api/auth/telegram/webhook`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-telegram-bot-api-secret-token": secret },
          body: JSON.stringify(update),
        });
        if (!sent.ok) console.error(`[bot] app answered ${sent.status}`);
      }
    } catch (error) {
      console.error("[bot]", error.cause?.code || error.message);
      await sleep(3000);
    }
  }
}

main();
