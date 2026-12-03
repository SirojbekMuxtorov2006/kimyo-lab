import { z } from "zod";
import { getCurrentUser } from "@/server/auth";
import { getDb, newId, now } from "@/server/db";
import { sendMail } from "@/server/mailer";
import { handler, ok, parseBody, rateLimit } from "@/server/http";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().max(254),
  role: z.enum(["student", "teacher", "school", "other"]),
  message: z.string().trim().min(10).max(5000),
  consent: z.literal(true),
});

export const POST = handler(
  async (request) => {
    const limited = rateLimit(request, "contact", 5, 60 * 60_000);
    if (limited) return limited;

    const { data, error } = await parseBody(request, schema);
    if (error) return error;

    const user = await getCurrentUser();
    const id = newId();
    getDb()
      .prepare("INSERT INTO contact_messages (id, name, email, role, message, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(id, data.name, data.email.toLowerCase(), data.role, data.message, user?.id ?? null, now());

    const inbox = process.env.CONTACT_INBOX;
    if (inbox) {
      await sendMail(inbox, `KimyoLab aloqa: ${data.name} (${data.role})`, `${data.message}\n\n— ${data.name} <${data.email}>`);
    }
    return ok({ id }, { status: 201 });
  },
  { mutating: true }
);
