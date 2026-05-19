const styles = {
  Critical: "bg-rose-600 text-white",
  Urgent: "bg-amber-500 text-white",
  Normal: "bg-slate-200 text-slate-700",
};

export default function PriorityBadge({ priority }) {
  const cls = styles[priority] || styles.Normal;
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold ${cls}`}>
      {priority === "Critical" && <span aria-hidden>●</span>}
      {priority || "Normal"}
    </span>
  );
}
