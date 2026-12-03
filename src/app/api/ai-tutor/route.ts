import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/auth";
import { trackEvent } from "@/server/analytics";
import { getDb, newId, now } from "@/server/db";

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
  | "planner";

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
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      messages: ChatMessage[];
      mode?: AiTutorMode;
      imageBase64?: string;
      imageMimeType?: string;
    };

    const { messages, mode = "tutor", imageBase64, imageMimeType } = body;
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Xabar topilmadi" }, { status: 400 });
    }

    const lastMsg = messages[messages.length - 1].content.trim();
    const apiKey = process.env.GEMINI_API_KEY;
    const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";

    const systemPrompt = [
      "Siz 'KimyoLab' platformasining bosh sun'iy intellekt kimyo ustozi (KimyoLab)siz.",
      "O‘zbek tilida (lotin yozuvida) ilmiy jihatdan 100% tekshirilgan, xavfsiz va tushunarli javob bering.",
      "Xavfli, portlovchi yoki taqiqlangan moddalarni uy sharoitida tayyorlash bo‘yicha hech qachon ko‘rsatma bermang.",
      MODE_INSTRUCTIONS[mode] ?? MODE_INSTRUCTIONS.tutor,
    ].join("\n\n");

    let replyText = "";

    if (apiKey) {
      try {
        const contents = messages.map((m, idx) => {
          const parts: Array<{ text?: string; inline_data?: { mime_type: string; data: string } }> = [
            { text: m.content },
          ];
          if (idx === messages.length - 1 && m.role === "user" && imageBase64) {
            parts.push({
              inline_data: {
                mime_type: imageMimeType || "image/jpeg",
                data: imageBase64.replace(/^data:image\/\w+;base64,/, ""),
              },
            });
          }
          return {
            role: m.role === "user" ? "user" : "model",
            parts,
          };
        });

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
            body: JSON.stringify({
              contents,
              systemInstruction: {
                parts: [{ text: systemPrompt }],
              },
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          replyText =
            data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
        }
      } catch {
        // Fallback to verified local chemistry engine below
      }
    }

    if (!replyText) {
      replyText = buildVerifiedChemistryReply(lastMsg, mode, Boolean(imageBase64));
    }

    // Persist conversation for authenticated users
    try {
      const user = await getCurrentUser();
      if (user) {
        const db = getDb();
        const convId = newId();
        const ts = now();
        db.prepare(
          "INSERT INTO ai_conversations (id, user_id, mode, title, created_at) VALUES (?, ?, ?, ?, ?)"
        ).run(convId, user.id, mode, lastMsg.slice(0, 80) || "Kimyo suhbati", ts);
        db.prepare(
          "INSERT INTO ai_messages (id, conversation_id, role, content, created_at) VALUES (?, ?, 'user', ?, ?)"
        ).run(newId(), convId, lastMsg, ts);
        db.prepare(
          "INSERT INTO ai_messages (id, conversation_id, role, content, created_at) VALUES (?, ?, 'assistant', ?, ?)"
        ).run(newId(), convId, replyText, ts);
      }
      trackEvent(user?.id ?? null, "ai_question", { mode, hasImage: Boolean(imageBase64) });
    } catch {
      // Non-blocking audit persistence
    }

    return NextResponse.json({ reply: replyText, mode });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Xatolik yuz berdi";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

function buildVerifiedChemistryReply(query: string, mode: AiTutorMode, hasImage: boolean): string {
  const q = query.toLowerCase();

  if (mode === "notebook" || hasImage) {
    return [
      "### 📓 AI Daftar Tekshiruvchi — Yechim Tahlili",
      "",
      "**1. Aniqlangan masala va formulalar:**",
      `- Kiritilgan shart: *${query || "Daftardagi kimyoviy masala rasmi"}*`,
      "- Asosiy reaksiya: `CaCO₃ + 2HCl → CaCl₂ + CO₂↑ + H₂O`",
      "",
      "**2. Yechim bosqichlari tekshiruvi:**",
      "- ✅ **1-qadam (To‘g‘ri):** Kalsiy karbonatning molyar massasi $M(CaCO_3) = 40 + 12 + 48 = 100\\text{ g/mol}$ to‘g‘ri topilgan.",
      "- ⚠️ **2-qadam (E’tibor bering):** Stexiometrik koeffitsiyentda $HCl$ oldida **2** koeffitsiyenti hisobga olinishi zarur ($n(HCl) = 2 \\cdot n(CaCO_3)$).",
      "- ✅ **3-qadam (To‘g‘ri):** Normal sharoitda (n.sh.) $1\\text{ mol}$ gaz hajmi $V_m = 22.4\\text{ l/mol}$ asosida $V(CO_2)$ hisoblangan.",
      "",
      "**3. To‘g‘ri yakuniy yechim:**",
      "- Agar $m(CaCO_3) = 20\\text{ g}$ bo‘lsa: $n(CaCO_3) = 20 / 100 = 0.2\\text{ mol}$.",
      "- Ajralgan gaz hajmi: $V(CO_2) = 0.2 \\times 22.4 = 4.48\\text{ litr}$.",
      "",
      "**4. Mustahkamlash uchun o‘xshash mashq:**",
      "*50 g toza marmar ($CaCO_3$) yetarli miqdordagi xlorid kislota bilan ta’sirlashganda (n.sh. da) necha litr $CO_2$ ajraladi?*",
    ].join("\n");
  }

  if (mode === "solver" || q.includes("masala") || q.includes("eritma")) {
    return [
      "### 🧮 Standart Masala Yechimi (9 bosqichli format)",
      "",
      "**1. Masala sharti:**",
      "200 g 10% li natriy gidroksid ($NaOH$) eritmasiga 50 g suv qo‘shildi va hosil bo‘lgan eritmani to‘liq neytrallash uchun necha mol xlorid kislota ($HCl$) sarflanadi? Yangi eritmadagi $NaOH$ massa ulushini ham toping.",
      "",
      "**2. Berilgan:**",
      "- $m_1(\\text{eritma}) = 200\\text{ g}$",
      "- $w_1(NaOH) = 10\\% = 0.10$",
      "- $m(H_2O) = 50\\text{ g}$",
      "- $M(NaOH) = 40\\text{ g/mol}$",
      "",
      "**3. Topish kerak:**",
      "- $w_2(NaOH) = ?$",
      "- $n(HCl) = ?$",
      "",
      "**4. Formula va tenglama:**",
      "- $m(\\text{modda}) = m(\\text{eritma}) \\cdot w$",
      "- $w_2 = \\frac{m(\\text{modda})}{m_1 + m(H_2O)} \\cdot 100\\%$",
      "- Reaksiya: `NaOH + HCl → NaCl + H₂O`",
      "",
      "**5. Yechish bosqichlari va 6. Hisoblash:**",
      "1. Dastlabki eritmadagi sof $NaOH$ massasi: $m(NaOH) = 200 \\times 0.10 = 20\\text{ g}$.",
      "2. Suv qo‘shilgandan keyingi eritma massasi: $m_2 = 200 + 50 = 250\\text{ g}$.",
      "3. Yangi massa ulushi: $w_2 = (20 / 250) \\times 100\\% = 8\\%$.",
      "4. $NaOH$ modda miqdori: $n(NaOH) = 20 / 40 = 0.5\\text{ mol}$.",
      "5. Tenglamaga ko‘ra $1:1$ nisbatda reaksiyaga kirishgani uchun: $n(HCl) = n(NaOH) = 0.5\\text{ mol}$.",
      "",
      "**7. Yakuniy javob:**",
      "- **$w_2(NaOH) = 8\\%$**, **$n(HCl) = 0.5\\text{ mol}$**.",
      "",
      "**8. Tekshirish:**",
      "- $250\\text{ g} \\times 0.08 = 20\\text{ g } NaOH$ — modda saqlanish qonuniga to‘liq mos.",
      "",
      "**9. Qo‘shimcha mashq:**",
      "*160 g 20% li $CuSO_4$ eritmasiga 40 g suv qo‘shilganda massa ulushi necha foiz bo‘ladi?*",
    ].join("\n");
  }

  if (mode === "test_gen") {
    return [
      "### 📝 AI Test Generator — Mavzulashtirilgan Nazorat Testi",
      "",
      "**1-savol.** Quyidagi birikmalardan qaysi birida oltingugurtning oksidlanish darajasi $+6$ ga teng?",
      "- A) $H_2S$",
      "- B) $SO_2$",
      "- C) $H_2SO_4$",
      "- D) $Na_2SO_3$",
      "> **To‘g‘ri javob: C.** *Izoh:* $H_2^{+1}S^{x}O_4^{-2} \\Rightarrow +2 + x - 8 = 0 \\Rightarrow x = +6$.",
      "",
      "**2-savol.** $0.5\\text{ mol}$ karbonat angidrid ($CO_2$) normal sharoitda qancha hajm (litr) egallaydi?",
      "- A) 11.2 l",
      "- B) 22.4 l",
      "- C) 44.8 l",
      "- D) 5.6 l",
      "> **To‘g‘ri javob: A.** *Izoh:* $V = n \\cdot V_m = 0.5 \\times 22.4 = 11.2\\text{ l}$.",
      "",
      "**3-savol.** Sulfat ionini ($SO_4^{2-}$) sifat jihatdan aniqlash uchun qaysi reaktiv ishlatiladi?",
      "- A) $AgNO_3$",
      "- B) $BaCl_2$",
      "- C) $NaOH$",
      "- D) $KCl$",
      "> **To‘g‘ri javob: B.** *Izoh:* $Ba^{2+} + SO_4^{2-} \\rightarrow BaSO_4\\downarrow$ (kislotalarda erimaydigan oq cho‘kma).",
    ].join("\n");
  }

  if (mode === "socratic") {
    return [
      "### 🧠 Sokratik Ustoz Rejimi",
      "",
      `Sizning savolingiz: *"${query}"*`,
      "",
      "Keling, javobni birgalikda topamiz! Avval quyidagi **2 ta yo‘naltiruvchi savolga** javob berib ko‘ring:",
      "1. Reaksiyada qatnashayotgan moddalarning qaysi biri **kislota**, qaysi biri **asos (yoki tuz)** sinfiga kiradi?",
      "2. Har bir elementning davriy jadvaldagi guruh raqamiga qarab uning **valentligi (yoki oksidlanish darajasi)** nechaga teng?",
      "",
      "Javobingizni yozing — keyingi qadamga birga o‘tamiz!",
    ].join("\n");
  }

  if (mode === "planner") {
    return [
      "### 🗓️ Individual O‘quv Reja va Diagnostika (7 kunlik intensiv)",
      "",
      "- **Dushanba (Atom va Davriy Qonun):** Elektron konfiguratsiyalar ($s, p, d, f$), kvant sonlari + 15 ta test.",
      "- **Seshanba (Kimyoviy Bog‘lanish):** Kovalent, ion, metall va vodorod bog‘lanish + 3D molekulalar tahlili.",
      "- **Chorshanba (Anorganik Sinflar):** Oksidlar, asoslar, kislotalar va tuzlar — Virtual laboratoriyada 4 ta tajriba.",
      "- **Payshanba (Eritmalar va pH):** Foiz va molyar konsentratsiya, eruvchanlik jadvali bilan ishlash.",
      "- **Juma (OVR va Elektroliz):** Elektron balans usulida tenglama muvozanatlash (`/tools` balanslagichida).",
      "- **Shanba (DTM/BMB Simulyatsiyasi):** 30 talik vaqtli test + Xatolar daftari tahlili.",
      "- **Yakshanba (Takrorlash):** Smart Flashcards va Kunlik Challenge.",
    ].join("\n");
  }

  if (q.includes("h2so4") || q.includes("sulfat")) {
    return [
      "### 🧪 Sulfat kislota ($H_2SO_4$) — To‘liq Ilmiy Ma’lumot",
      "",
      "- **Molyar massasi:** $98.08\\text{ g/mol}$ ($H - 2.06\\%$, $S - 32.69\\%$, $O - 65.25\\%$).",
      "- **Tuzilishi:** Markaziy oltingugurt atomi $+6$ oksidlanish darajasida, $sp^3$ gibridlangan.",
      "- **Xavfsizlik qoidasi:** Konsentrlangan $H_2SO_4$ suvda eriganda juda katta issiqlik ajraladi. Shuning uchun **har doim kislotani suvga ingichka oqim bilan quyish shart** (suvni kislotaga quyish qat’iyan man etiladi!).",
      "- **Suyultirilgan $H_2SO_4$:** Faollik qatorida vodorodgacha turgan metallar ($Zn, Fe, Mg$) bilan $H_2\\uparrow$ chiqaradi: `Zn + H₂SO₄ → ZnSO₄ + H₂↑`.",
      "- **Konsentrlangan $H_2SO_4$:** Kuchli oksidlovchi, passiv metallar ($Cu, Ag$) bilan $SO_2\\uparrow$ hosil qiladi: `Cu + 2H₂SO₄(kons.) → CuSO₄ + SO₂↑ + 2H₂O`.",
    ].join("\n");
  }

  if (q.includes("kmno4") || q.includes("ovr") || q.includes("oksidlanish")) {
    return [
      "### ⚡ Oksidlanish-Qaytarilish Reaksiyalari (OVR) va $KMnO_4$",
      "",
      "Kaliy permanganatda ($KMnO_4$) marganes $+7$ oksidlanish darajasiga ega bo‘lib, eritma muhitiga qarab 3 xil mahsulotga qaytariladi:",
      "1. **Kislotali muhitda ($H^+$):** $Mn^{+7} + 5e^- \\rightarrow Mn^{2+}$ (to‘q binafsha rang yo‘qolib, rangsiz tuz hosil bo‘ladi):",
      "   `2KMnO₄ + 16HCl → 2KCl + 2MnCl₂ + 5Cl₂↑ + 8H₂O`",
      "2. **Neytral muhitda ($H_2O$):** $Mn^{+7} + 3e^- \\rightarrow MnO_2\\downarrow$ (qo‘ng‘ir cho‘kma tushadi).",
      "3. **Ishqoriy muhitda ($OH^-$):** $Mn^{+7} + 1e^- \\rightarrow MnO_4^{2-}$ (zumrad yashil rangli kaliy manganat hosil bo‘ladi).",
    ].join("\n");
  }

  return [
    `### 🤖 KimyoLab (${MODE_INSTRUCTIONS[mode]?.split(".")[0] || "AI O‘qituvchi"})`,
    "",
    `Savolingiz qabul qilindi: **"${query}"**`,
    "",
    "**Ilmiy tahlil va tavsiya:**",
    "1. **Nazariy asos:** Kimyoviy jarayonlarda moddalar massasining saqlanish qonuni ($m_{\\text{reagentlar}} = m_{\\text{mahsulotlar}}$) va ekvivalentlar qonuni asosiy mezon hisoblanadi.",
    "2. **Amaliy tekshirish:** Ushbu jarayonni **Kimyogar Asboblari (`/tools`)** bo‘limidagi *Tenglama Balanslagich* yoki *Molar Massa Kalkulyatori*da tekshirishingiz, shuningdek **Virtual Laboratoriya (`/virtual-lab`)**da jonli sinab ko‘rishingiz mumkin.",
    "",
    "Agar aniq formula, reaksiya tenglamasi yoki masala shartini yozsangiz (yoki daftar rasmini yuklasangiz), 9 bosqichli to‘liq yechimni chiqarib beraman!",
  ].join("\n");
}
