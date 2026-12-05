import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSession } from "@/lib/auth/session";

export const instant = false;

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const session = await getSession();

  return (
    <>
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-button focus:bg-green-900 focus:px-4 focus:py-2 focus:text-paper"
      >
        Lewati ke konten
      </a>
      <SiteHeader user={session} />
      <main id="konten">{children}</main>
      <SiteFooter />
    </>
  );
}
