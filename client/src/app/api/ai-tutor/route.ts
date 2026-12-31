import { z } from "zod";
import { getCurrentUser } from "@/server/auth";
import { trackEvent } from "@/server/analytics";
import { getDb, newId, now } from "@/server/db";
import { fail, handler, ok, rateLimit } from "@/server/http";

export type AiTutorMode =
  | "tutor"
  | "solver"
  | "notebook"
  | "voice"
  | "dtm"
  | "test_gen"
  | "socratic"
  | "olympiad"
  | "book"
  | "planner"
  | "lab";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const MODE_INSTRUCTIONS: Record<AiTutorMode, string> = {
  tutor:
    "Rejim: AI O‘qituvchi. 7–11-sinf O‘zbekiston maktab darsliklari asosida sodda, ravon va ko‘rgazmali tushuntiring.",
  solver:
    "Rejim: AI Masala Yechuvchi. Har qanday masalani qat’iy quyidagi 9 bandlik standartda yeching:\n1) Masala sharti\n2) Berilgan\n3) Topish kerak\n4) Formula va reaksiya tenglamasi\n5) Yechish bosqichlari\n6) Hisoblash\n7) Yakuniy javob\n8) Tekshirish\n9) Mustahkamlash uchun o‘xshash mashq.",
  notebook:
    "Rejim: AI Daftar Tekshiruvchi. O‘quvchi yuklagan daftar rasmi yoki yozgan yechimini tahlil qiling: 1) O‘qilgan matn va formulalar, 2) Yechim bosqichlari tekshiruvi, 3) Xato qilingan joylar, 4) To‘g‘ri yechim, 5) O‘xshash mashq. Agar rasm xira bo‘lsa, o‘quvchidan aniqlashtirishni so‘rang.",
  voice:
    "Rejim: AI Ovozli Ustoz. Qisqa, og‘zaki eshitishga qulay, aniq jumlalarda tushuntiring va oxirida o‘quvchiga bitta og‘zaki nazorat savoli bering.",
  dtm:
    "Rejim: AI DTM/BMB Mentor. O‘zbekiston Bilim va malakalarni baholash agentligi (DTM/BMB) va Milliy sertifikat standartida tezkor yechish usullari (proporsiya, ekvivalent, diagonal usuli) bilan tushuntiring.",
  test_gen:
    "Rejim: AI Test Generator. So‘ralgan mavzu va sinf bo‘yicha A, B, C, D variantli test savollari, to‘g‘ri javob kaliti va har bir savolning batafsil izohini yarating.",
  socratic:
    "Rejim: Sokratik Ustoz (Imtihon oluvchi). Tayyor javobni darhol aytmang! O‘quvchining o‘zi to‘g‘ri javobga yetib borishi uchun yo‘naltiruvchi savol va kichik ishora bering.",
  olympiad:
    "Rejim: AI Olimpiada Ustozi. Respublika va Mendeleyev/IChO olimpiadalari darajasida termodinamika, kinetika, kristallokimyo va organik sintez mexanizmlari bilan chuqur tahlil qiling.",
  book:
    "Rejim: AI Kitob Yordamchisi. 7–11-sinf kimyo darsligi mavzusini asosiy qoidalar, muhim formulalar va eslab qolish uchun jadval ko‘rinishida konspekt qilib bering.",
  planner:
    "Rejim: AI Shaxsiy Mentor va Diagnostika. O‘quvchining maqsadi va bo‘sh mavzulariga qarab haftalik va kunlik individual o‘quv rejasini bosqichma-bosqich tuzib bering.",
  lab:
    "Rejim: virtual laboratoriya ustozi. O‘quvchi virtual tajriba ustida ishlayapti. Fizika, kimyo yoki biologiya bo‘yicha shu tajribaga bog‘lab, 2–5 ta qisqa jumlada javob bering. Javob ovoz bilan o‘qiladi: jadval, markdown va LaTeX ishlatmang.",
};

const bodySchema = z.object({
  mode: z.enum(Object.keys(MODE_INSTRUCTIONS) as [AiTutorMode, ...AiTutorMode[]]).default("tutor"),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(20_000) }))
    .min(1)
    .max(60),
  /** What is on the lab screen; sent by the client, so it goes into the user message and never into the system prompt. */
  context: z.string().max(2000).optional(),
  lang: z.enum(["uz", "ru", "en"]).default("uz"),
  imageBase64: z.string().max(7_000_000).optional(),
  imageMimeType: z.enum(["image/jpeg", "image/png", "image/webp"]).optional(),
});

const MAX_REQUEST_CHARS = 7_500_000;
const unavailable = (status: number, code: string) => Response.json({ ok: false, error: { code } }, { status });

export const POST = handler(
  async (request) => {
    // No key means no AI: say so instead of inventing an answer.
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return unavailable(503, "ai_unavailable");

    // Every call costs money, so it is tied to an account.
    const user = await getCurrentUser();
    if (!user) return fail("unauthorized", 401);
    const limited =
      rateLimit(request, "ai-hour", 40, 60 * 60_000, user.id) ??
      rateLimit(request, "ai-day", 150, 24 * 60 * 60_000, user.id) ??
      rateLimit(request, "ai-ip", 600, 60 * 60_000);
    if (limited) return limited;

    const text = await request.text();
    if (text.length > MAX_REQUEST_CHARS) return fail("validation", 413);
    let raw: unknown;
    try {
      raw = JSON.parse(text);
    } catch {
      return fail("validation", 400);
    }
    const parsed = bodySchema.safeParse(raw);
    if (!parsed.success) return fail("validation", 422);
    const { messages, mode, context, lang, imageBase64, imageMimeType } = parsed.data;
    const lastMsg = messages[messages.length - 1].content.trim();

    const systemPrompt = [
      mode === "lab" ? "Siz Fanxona platformasining tabiiy fanlar ustozisiz." : "Siz Fanxona platformasining kimyo ustozisiz.",
      `${{ uz: "O‘zbek tilida (lotin yozuvida)", ru: "Rus tilida", en: "Ingliz tilida" }[lang]} aniq, xavfsiz va tushunarli javob bering. Ishonchingiz komil bo‘lmasa, buni ayting.`,
      "Xavfli, portlovchi yoki taqiqlangan moddalarni tayyorlash bo‘yicha hech qachon ko‘rsatma bermang.",
      MODE_INSTRUCTIONS[mode],
    ].join("\n\n");

    const contents = messages.map((m, idx) => {
      const parts: Array<{ text?: string; inline_data?: { mime_type: string; data: string } }> = [
        { text: context && idx === messages.length - 1 ? `Ekrandagi tajriba: ${context}\n\nSavol: ${m.content}` : m.content },
      ];
      if (idx === messages.length - 1 && m.role === "user" && imageBase64) {
        parts.push({
          inline_data: {
            mime_type: imageMimeType ?? "image/jpeg",
            data: imageBase64.replace(/^data:image\/\w+;base64,/, ""),
          },
        });
      }
      return { role: m.role === "user" ? "user" : "model", parts };
    });

    const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    let replyText = "";
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify({
            contents,
            systemInstruction: { parts: [{ text: systemPrompt }] },
            generationConfig: { temperature: 0.4, maxOutputTokens: 2048 },
          }),
          signal: AbortSignal.timeout(45_000),
        }
      );
      if (!response.ok) {
        console.error("[ai] provider answered", response.status);
        return unavailable(502, "ai_failed");
      }
      const json = (await response.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
      replyText = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    } catch (error) {
      console.error("[ai] request failed", error instanceof Error ? error.name : error);
      return unavailable(502, "ai_failed");
    }
    if (!replyText) return unavailable(502, "ai_failed");

    try {
      const db = getDb();
      const convId = newId();
      const ts = now();
      db.prepare("INSERT INTO ai_conversations (id, user_id, mode, title, created_at) VALUES (?, ?, ?, ?, ?)")
        .run(convId, user.id, mode, lastMsg.slice(0, 80) || "Kimyo suhbati", ts);
      const save = db.prepare("INSERT INTO ai_messages (id, conversation_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)");
      save.run(newId(), convId, "user", lastMsg, ts);
      save.run(newId(), convId, "assistant", replyText, ts);
      trackEvent(user.id, "ai_question", { mode, hasImage: Boolean(imageBase64) });
    } catch {
      // the answer matters more than the history
    }

    return ok({ reply: replyText, mode });
  },
  { mutating: true }
);
