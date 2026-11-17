import { NextResponse } from "next/server";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: Request) {
  try {
    const { messages } = (await req.json()) as { messages: ChatMessage[] };
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Xabar topilmadi" }, { status: 400 });
    }

    const lastMsg = messages[messages.length - 1].content.trim();
    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: messages.map((m) => ({
                role: m.role === "user" ? "user" : "model",
                parts: [{ text: m.content }],
              })),
              systemInstruction: {
                parts: [
                  {
                    text:
                      "Siz 'Molarya UZ' platformasining bosh sun'iy intellekt kimyo ustozi (AI Tutor)siz. O'zbek tilida (lotin yozuvida) samimiy, ilmiy jihatdan 100% aniq va tushunarli javob bering. Kimyoviy formulalarni chiroyli formatda yozing (masalan, H₂SO₄, CaCO₃, pH). O'quvchi masala so'rasa, bosqichma-bosqich yechimini tushuntiring. O'quvchini doim fanga qiziqtiring.",
                  },
                ],
              },
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const replyText =
            data.candidates?.[0]?.content?.parts?.[0]?.text ??
            "Kechirasiz, javob shakllantirishda xatolik yuz berdi.";
          return NextResponse.json({ reply: replyText });
        }
      } catch {
        // Fall back to local reasoning below
      }
    }

    // High quality local educational fallback reasoning
    const q = lastMsg.toLowerCase();
    let reply = "";

    if (q.includes("h2so4") || q.includes("sulfat kislota")) {
      reply = `**Sulfat kislota ($H_2SO_4$) — kimyo sanoatining 'noni' hisoblanadi.**\n\n- **Molar massasi:** 98.08 g/mol.\n- **Fizik xossasi:** Og'ir, moynamo, rangsiz, gigroskopik (suvni o'ziga yutuvchi) suyuqlik.\n- **Muhim qoida:** Har doim *kislotani suvga oz-ozdan quyish kerak*, hech qachon suvni kislotaga quymang (qattiq qizib sachrab ketishi mumkin)!\n- **Konsentrlangan kislota:** Kuchli oksidlovchi bo'lib, mis ($Cu$) bilan reaksiyaga kirishganda $SO_2$ gazi ajraladi: \n$$Cu + 2H_2SO_4 \\rightarrow CuSO_4 + SO_2\\uparrow + 2H_2O$$`;
    } else if (q.includes("dtm") || q.includes("masala") || q.includes("test")) {
      reply = `**DTM Kimyo Masalasi (Eritmalar bo'yicha):**\n\n*Savol:* 200 gramm 10% li osh tuzi ($NaCl$) eritmasiga 50 gramm suv qo'shildi. Hosil bo'lgan yangi eritmaning foiz konsentratsiyasini toping?\n\n**Yechish bosqichlari:**\n1. Dastlabki erigan tuz massasini topamiz:\n$$m_{tuz} = 200 \\times 0.10 = 20\\text{ gramm}$$\n2. Yangi eritmaning umumiy massasi:\n$$m_{yangi\\_eritma} = 200 + 50 = 250\\text{ gramm}$$\n3. Yangi konsentratsiyani hisoblaymiz:\n$$w_2 = \\frac{20}{250} \\times 100\\% = 8\\%$$\n\n**Javob:** Yangi eritma **8%** li bo'ladi. Yana boshqa masala ko'rib chiqamizmi?`;
    } else if (q.includes("kmno4") || q.includes("ovr") || q.includes("oksidlanish")) {
      reply = `**Kaliy permanganat ($KMnO_4$) — eng mashhur kuchli oksidlovchi.**\n\nMarganesning oksidlanish darajasi $+7$ bo'lib, muhitga qarab turlicha qaytariladi:\n1. **Kislotali muhitda ($H^+$):** $Mn^{+7} + 5e^- \\rightarrow Mn^{2+}$ (rangsiz eritma hosil bo'ladi)\n$$2KMnO_4 + 16HCl \\rightarrow 2KCl + 2MnCl_2 + 5Cl_2\\uparrow + 8H_2O$$\n2. **Neytral muhitda ($H_2O$):** $Mn^{+7} + 3e^- \\rightarrow MnO_2\\downarrow$ (qo'ng'ir cho'kma)\n3. **Ishqoriy muhitda ($OH^-$):** $Mn^{+7} + 1e^- \\rightarrow MnO_4^{2-}$ (yashil rangli marganat).`;
    } else if (q.includes("ph") || q.includes("vodorod")) {
      reply = `**Vodorod ko'rsatkichi ($pH$):**\n\nEritmaning kislotalilik yoki ishqoriylik darajasini ko'rsatuvchi soniy qiymat.\n- $pH = -\\lg[H^+]$\n- **pH < 7:** Kislotali muhit (lakmus qizaradi, fenolftalein rangsiz)\n- **pH = 7:** Neytral muhit (toza suv)\n- **pH > 7:** Ishqoriy muhit (lakmus ko'karadi, fenolftalein to'q qizil/pushti bo'ladi).\n\nMasalan, $0.01\\text{ M } HCl$ eritmasida $[H^+] = 10^{-2}$, demak $pH = 2$.`;
    } else {
      reply = `Assalomu alaykum! Men **Molarya AI Ustozi**man. Sizga kimyo fanidan har qanday mavzu, reaksiya tenglamasi, masalalar yechimi yoki virtual laboratoriya tajribalari bo'yicha yordam berishga tayyorman.\n\nSizni qiziqtirgan savol, reaksiya yoki masalani yozing (masalan: *"Kislota va ishqor neytrallanishini tushuntir"*, *"Eritmalar masalasi"*, *"Elektron konfiguratsiya"*).`;
    }

    return NextResponse.json({ reply });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Xatolik yuz berdi";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
