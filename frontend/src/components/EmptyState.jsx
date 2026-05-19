export default function EmptyState({ title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="text-3xl">📭</div>
      <div className="mt-2 text-base font-semibold text-slate-700">{title}</div>
      {message && <div className="mt-1 text-sm text-slate-500">{message}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
