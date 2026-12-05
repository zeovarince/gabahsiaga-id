import type { ReactNode } from "react";

export function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  center = false,
}: {
  index?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  center?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {(index || eyebrow) && (
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-green-700">
          {index ? (
            <span className="inline-grid min-w-8 place-items-center rounded-full bg-green-900 px-2 py-0.5 text-xs tracking-normal text-paper">
              {index}
            </span>
          ) : null}
          {eyebrow}
        </p>
      )}
      <h2 className="mt-3 text-2xl text-green-900 sm:text-4xl">{title}</h2>
      {description ? (
        <p className="mt-3 text-base leading-relaxed text-ink-600 sm:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  );
}
