export default function StatCard({ label, value, hint, accent = "slate", icon }) {
  const accents = {
    slate: "from-slate-500 to-slate-600",
    rose: "from-rose-500 to-rose-600",
    amber: "from-amber-500 to-amber-600",
    emerald: "from-emerald-500 to-emerald-600",
    sky: "from-sky-500 to-sky-600",
    indigo: "from-indigo-500 to-indigo-600",
  };

  return (
    <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {label}
        </span>
        {icon && (
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${accents[accent]} text-white text-sm`}
          >
            {icon}
          </span>
        )}
      </div>
      <div className="mt-2 text-3xl font-bold text-slate-800">{value ?? "—"}</div>
      {hint ? <div className="mt-1 text-xs text-slate-500">{hint}</div> : null}
    </div>
  );
}
