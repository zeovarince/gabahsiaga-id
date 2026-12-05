import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";

export const instant = false;

export const metadata: Metadata = {
  title: "Ajukan Pengeringan — GABAHSIAGA-ID",
  description: "Mulai pengajuan pengeringan gabah dari HP. Masuk atau ajukan sebagai petani.",
};

export default async function AjukanRedirectPage() {
  const session = await getSession();

  if (!session) {
    redirect("/masuk?next=%2Fpetani%2Fajukan");
  }

  if (session.role === "petani") {
    redirect("/petani/ajukan");
  }

  if (session.role === "gapoktan") {
    redirect("/gapoktan/ajukan");
  }

  redirect(session.role === "operator" ? "/operator" : session.role === "admin" ? "/admin" : "/dasbor");
}
