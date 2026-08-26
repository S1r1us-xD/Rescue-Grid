import { ReactNode } from "react";

export default function EmptyState({
  icon,
  title,
  subtitle,
}: {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6">
      {icon && <div className="text-ink-soft/50 mb-3">{icon}</div>}
      <p className="font-display font-bold text-ink mb-1">{title}</p>
      {subtitle && <p className="text-sm text-ink-soft max-w-xs">{subtitle}</p>}
    </div>
  );
}
