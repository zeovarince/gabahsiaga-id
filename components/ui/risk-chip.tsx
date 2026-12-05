import type { Risk } from "@/lib/scheduling";
import { RISK_LABEL } from "@/lib/scheduling";

const styles: Record<Risk, { className: string; icon: string }> = {
  TINGGI: { className: "bg-risk-high-bg text-risk-high", icon: "▲" },
  SEDANG: { className: "bg-risk-med-bg text-risk-med", icon: "◆" },
  RENDAH: { className: "bg-risk-low-bg text-risk-low", icon: "●" },
};

export function RiskChip({
  risk,
  size = "md",
}: {
  risk: Risk;
  size?: "sm" | "md";
}) {
  const style = styles[risk];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${style.className} ${
        size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3 py-1 text-sm"
      }`}
    >
      <span aria-hidden="true">{style.icon}</span>
      Risiko {RISK_LABEL[risk]}
    </span>
  );
}

export function SmallFarmerBadge({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-small-farmer-bg font-semibold text-small-farmer ${
        size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3 py-1 text-sm"
      }`}
    >
      <span aria-hidden="true">◐</span>
      Petani kecil
    </span>
  );
}

export function SimBadge({ label = "Simulasi" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-waiting-bg px-3 py-1 text-xs font-semibold text-waiting">
      <span aria-hidden="true">◇</span>
      {label}
    </span>
  );
}
