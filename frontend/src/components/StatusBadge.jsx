const styles = {
  Pending:    "bg-amber-50 text-amber-700 ring-amber-200",
  Approved:   "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Rejected:   "bg-rose-50 text-rose-700 ring-rose-200",
  Fulfilled:  "bg-sky-50 text-sky-700 ring-sky-200",
  Cancelled:  "bg-slate-100 text-slate-600 ring-slate-200",
  pending:    "bg-amber-50 text-amber-700 ring-amber-200",
  approved:   "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rejected:   "bg-rose-50 text-rose-700 ring-rose-200",
};

export default function StatusBadge({ status }) {
  const cls = styles[status] || "bg-slate-100 text-slate-600 ring-slate-200";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${cls}`}
    >
      {status}
    </span>
  );
}
