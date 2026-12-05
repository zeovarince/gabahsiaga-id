import type { ReactNode } from "react";
import { Container } from "@/components/ui/section";

export function PageHero({
  eyebrow,
  title,
  description,
  children,
  aside,
  compact = false,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
  aside?: ReactNode;
  compact?: boolean;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-gradient-to-br from-paper via-green-50 to-green-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-green-500/10 blur-3xl"
      />
      <Container
        className={`relative grid items-center gap-10 ${
          aside ? "lg:grid-cols-[1.05fr_0.95fr]" : ""
        } ${compact ? "py-10 sm:py-14" : "py-12 sm:py-16 lg:py-20"}`}
      >
        <div className={aside ? "" : "max-w-3xl"}>
          <p className="inline-flex items-center gap-2 rounded-full border border-green-500/25 bg-paper px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-green-700">
            {eyebrow}
          </p>
          <h1 className="mt-4 text-3xl leading-tight text-green-900 sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-600 sm:text-lg">
            {description}
          </p>
          {children ? <div className="mt-7">{children}</div> : null}
        </div>
        {aside}
      </Container>
    </section>
  );
}
