export function StatCard({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "warn";
}) {
  return (
    <div className="border-line bg-card rounded-xl border px-4 py-4">
      <div className="text-muted text-xs font-medium tracking-wide uppercase">{label}</div>
      <div
        className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${tone === "warn" ? "text-warn" : ""}`}
      >
        {value}
      </div>
      {hint && <div className="text-muted mt-1 text-xs">{hint}</div>}
    </div>
  );
}
