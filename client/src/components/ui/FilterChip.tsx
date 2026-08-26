export default function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
        active
          ? "bg-ink text-white border-ink"
          : "bg-surface-raised text-ink-soft border-border hover:border-ink/30"
      }`}
    >
      {label}
    </button>
  );
}
