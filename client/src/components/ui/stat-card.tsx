interface StatCardProps {
  label: string;
  value: string | number;
  tone?: "default" | "danger" | "success";
  hint?: string;
}

const VALUE_TONES: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "text-[#1C1917]",
  danger: "text-[#B91C1C]",
  success: "text-[#15803D]",
};

export function StatCard({ label, value, tone = "default", hint }: StatCardProps) {
  return (
    <div className="rounded-lg border border-[#E7E5E4] bg-white p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">{label}</p>
      <p className={`mt-2 text-2xl font-bold tabular-nums ${VALUE_TONES[tone]}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-[#78716C]">{hint}</p>}
    </div>
  );
}

