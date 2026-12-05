import type { ReactNode } from "react";
import { PortalShell } from "@/components/portal/portal-shell";
import { SessionProvider } from "@/components/portal/session-context";
import { requireRole } from "@/lib/auth/session";

// Halaman ini membaca cookie sesi saat request, jadi tidak di-prerender.
export const instant = false;

export default async function GapoktanLayout({ children }: { children: ReactNode }) {
  const session = await requireRole(["gapoktan"], "/gapoktan");

  return (
    <SessionProvider user={session}>
      <PortalShell user={session}>{children}</PortalShell>
    </SessionProvider>
  );
}
