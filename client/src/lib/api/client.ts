"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export type Role =
  | "student"
  | "parent"
  | "teacher"
  | "tutor"
  | "school_admin"
  | "district_admin"
  | "admin";

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: Role;
  grade?: string | null;
  region?: string | null;
  district?: string | null;
  emailVerified: boolean;
  locale: string;
  referralCode?: string | null;
  passwordless?: boolean;
  createdAt: string;
}

export class ApiError extends Error {
  constructor(
    public code: string,
    public status: number,
    public details?: unknown
  ) {
    super(code);
  }
}

/** Typed fetch wrapper for the app's own `/api/*` route handlers. */
export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method: init.method ?? (init.body === undefined ? "GET" : "POST"),
      headers: init.body === undefined ? undefined : { "Content-Type": "application/json" },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new ApiError("network", 0);
  }
  const json = (await res.json().catch(() => null)) as
    | { ok: true; data: T }
    | { ok: false; error: { code: string; details?: unknown } }
    | null;
  if (!json) throw new ApiError("server_error", res.status);
  if (!json.ok) throw new ApiError(json.error.code, res.status, json.error.details);
  return json.data;
}

export const SESSION_KEY = ["session"] as const;

const subscribeNothing = () => () => {};

export function useSession() {
  const query = useQuery({
    queryKey: SESSION_KEY,
    queryFn: async () => (await api<{ user: SessionUser | null }>("/auth/me")).user,
    staleTime: 30_000,
  });
  // The server never knows the session, but the client cache may already hold it
  // when a late Suspense boundary hydrates. Report "loading" until hydration is
  // done so the first client render matches the server HTML.
  const hydrated = React.useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false
  );
  return hydrated ? query : { ...query, data: undefined, isLoading: true };
}

export function useSetSession() {
  const qc = useQueryClient();
  return (user: SessionUser | null) => qc.setQueryData(SESSION_KEY, user);
}
