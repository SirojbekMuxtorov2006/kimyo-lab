import { destroySession } from "@/server/auth";
import { handler, ok } from "@/server/http";

export const POST = handler(
  async () => {
    await destroySession();
    return ok({ loggedOut: true });
  },
  { mutating: true }
);
