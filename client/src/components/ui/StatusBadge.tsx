import { Circle, UserCheck, Navigation, CheckCircle2, Copy, HelpCircle } from "lucide-react";
import { RequestStatus } from "../../types";

const CONFIG: Record<RequestStatus, { label: string; color: string; bg: string; Icon: typeof Circle }> = {
  open: { label: "Open", color: "text-status-open", bg: "bg-slate-50 border-slate-200", Icon: Circle },
  claimed: { label: "Claimed", color: "text-status-claimed", bg: "bg-blue-50 border-blue-200", Icon: UserCheck },
  en_route: { label: "En Route", color: "text-status-enroute", bg: "bg-violet-50 border-violet-200", Icon: Navigation },
  resolved: { label: "Resolved", color: "text-status-resolved", bg: "bg-green-50 border-green-200", Icon: CheckCircle2 },
  duplicate: { label: "Duplicate", color: "text-ink-soft", bg: "bg-gray-50 border-gray-200", Icon: Copy },
  cannot_verify: { label: "Unverified", color: "text-ink-soft", bg: "bg-gray-50 border-gray-200", Icon: HelpCircle },
};

export default function StatusBadge({ status, size = "md" }: { status: RequestStatus; size?: "sm" | "md" }) {
  const { label, color, bg, Icon } = CONFIG[status];
  const sizeCls = size === "sm" ? "text-[11px] px-1.5 py-0.5 gap-1" : "text-xs px-2 py-1 gap-1.5";
  return (
    <span className={`inline-flex items-center rounded-md border font-semibold ${bg} ${color} ${sizeCls}`}>
      <Icon size={size === "sm" ? 11 : 13} strokeWidth={2.5} />
      {label}
    </span>
  );
}
