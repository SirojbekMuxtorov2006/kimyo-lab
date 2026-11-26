import re
import httpx

from app.core.config import get_settings
from app.services.chemistry_engine import balance_equation, calc_molar_mass


async def solve_chemistry_problem(prompt: str, mode: str = "solver", image_base64: str | None = None) -> dict:
    """
    Provider-agnostic AI Chemistry Solver adapter.
    Always cross-checks detected formulas/equations with the deterministic Python chemistry engine.
    """
    verified_notes: list[str] = []
    if "->" in prompt or "→" in prompt:
        try:
            bal = balance_equation(prompt)
            verified_notes.append(f"Deterministik tekshiruv (Balans): {bal['result']}")
        except Exception:
            pass

    formula_match = re.findall(r"\b([A-Z][a-z]?\d*(?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*)+)\b", prompt)
    for f in dict.fromkeys(formula_match[:3]):
        try:
            mr = calc_molar_mass(f)
            verified_notes.append(f"Mr({f}) = {mr['result']} g/mol")
        except Exception:
            pass

    settings = get_settings()
    ai_text = ""

    if settings.AI_API_KEY and settings.AI_PROVIDER.lower() == "gemini":
        system_prompt = (
            "Siz Kimyo-Lab platformasining rasmiy AI Kimyo Ustozisiz. "
            "O‘zbek tilida aniq, bosqichma-bosqich (1. Masala sharti, 2. Berilgan, 3. Formula, "
            "4. Yechish jarayoni, 5. Hisob-kitob, 6. Yakuniy javob, 7. Izoh) javob bering. "
            "Xavfli/portlovchi moddalar tayyorlash bo‘yicha ko‘rsatma bermang."
        )
        parts: list[dict] = [{"text": prompt}]
        if image_base64:
            parts.append({"inline_data": {"mime_type": "image/jpeg", "data": image_base64.split(",")[-1]}})

        try:
            async with httpx.AsyncClient(timeout=25.0) as client:
                resp = await client.post(
                    f"https://generativelanguage.googleapis.com/v1beta/models/{settings.AI_MODEL}:generateContent",
                    headers={"Content-Type": "application/json", "x-goog-api-key": settings.AI_API_KEY},
                    json={
                        "systemInstruction": {"parts": [{"text": system_prompt}]},
                        "contents": [{"role": "user", "parts": parts}],
                    },
                )
                if resp.status_code == 200:
                    data = resp.json()
                    ai_text = data.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "")
        except httpx.HTTPError:
            ai_text = ""

    if not ai_text:
        verification_block = "\n".join(f"• {note}" for note in verified_notes) if verified_notes else "• Formula yoki reaksiya aniqlanmadi — aniqroq ma'lumot kiriting."
        ai_text = (
            f"### Kimyo-Lab Deterministik Tahlil ({mode})\n\n"
            f"**1. Masala sharti:** {prompt}\n\n"
            f"**2. Avtomatik kimyoviy tekshiruv:**\n{verification_block}\n\n"
            "**3. Izoh:** To‘liq generativ AI tushuntirish uchun backend `.env` faylida `AI_API_KEY` (Gemini) ni sozlang."
        )

    return {
        "answer": ai_text,
        "mode": mode,
        "deterministic_checks": verified_notes,
        "provider": settings.AI_PROVIDER if settings.AI_API_KEY else "deterministic_engine",
    }
