import { ReactNode } from "react";

export default function StatCard({
  label,
  value,
  icon,
  tone = "default",
}: {
  label: string;
  value: string | number;
  icon?: ReactNode;
  tone?: "default" | "critical" | "brown";
}) {
  const toneCls =
    tone === "critical"
      ? "text-urgency-critical"
      : tone === "brown"
      ? "text-brown-600"
      : "text-ink";
  return (
    <div className="card px-4 py-3 flex items-center gap-3 min-w-[130px]">
      {icon && <div className="text-ink-soft">{icon}</div>}
      <div>
        <div className={`font-mono text-2xl font-bold leading-none ${toneCls}`}>{value}</div>
        <div className="text-[11px] uppercase tracking-wide text-ink-soft font-semibold mt-1">{label}</div>
      </div>
    </div>
  );
}
