import { AlertTriangle, Flame, Clock, Minus } from "lucide-react";
import { Urgency } from "../../types";

const CONFIG: Record<Urgency, { label: string; color: string; bg: string; Icon: typeof AlertTriangle }> = {
  critical: { label: "Critical", color: "text-urgency-critical", bg: "bg-red-50 border-red-200", Icon: Flame },
  high: { label: "High", color: "text-urgency-high", bg: "bg-orange-50 border-orange-200", Icon: AlertTriangle },
  medium: { label: "Medium", color: "text-urgency-medium", bg: "bg-amber-50 border-amber-200", Icon: Clock },
  low: { label: "Low", color: "text-urgency-low", bg: "bg-lime-50 border-lime-200", Icon: Minus },
};

export default function UrgencyBadge({ urgency, size = "md" }: { urgency: Urgency; size?: "sm" | "md" }) {
  const { label, color, bg, Icon } = CONFIG[urgency];
  const sizeCls = size === "sm" ? "text-[11px] px-1.5 py-0.5 gap-1" : "text-xs px-2 py-1 gap-1.5";
  return (
    <span
      className={`inline-flex items-center rounded-md border font-bold uppercase tracking-wide ${bg} ${color} ${sizeCls}`}
    >
      <Icon size={size === "sm" ? 11 : 13} strokeWidth={2.75} />
      {label}
    </span>
  );
}
