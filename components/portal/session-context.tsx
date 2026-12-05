"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { DemoUser } from "@/lib/auth/demo-users";

const SessionContext = createContext<DemoUser | null>(null);

export function SessionProvider({
  user,
  children,
}: {
  user: DemoUser;
  children: ReactNode;
}) {
  return <SessionContext.Provider value={user}>{children}</SessionContext.Provider>;
}

export function useSessionUser(): DemoUser {
  const user = useContext(SessionContext);
  if (!user) {
    throw new Error("useSessionUser harus dipakai di dalam SessionProvider.");
  }
  return user;
}
