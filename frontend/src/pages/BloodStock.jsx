import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";
import Spinner from "../components/Spinner";
import EmptyState from "../components/EmptyState";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

export default function BloodStock() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [stock, setStock] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Modals
  const [adjustOpen, setAdjustOpen] = useState(null); // { stock, mode: "inc"|"dec" }
  const [adjustUnits, setAdjustUnits] = useState("");
  const [adjustSubmitting, setAdjustSubmitting] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    bloodGroup: "",
    availableUnits: 0,
    lowStockThreshold: 10,
  });
  const [createSubmitting, setCreateSubmitting] = useState(false);

  const [thresholdEdit, setThresholdEdit] = useState(null); // stock id

  const loadAll = async () => {
    try {
      const [s, h] = await Promise.all([
        api.get("/stock"),
        api.get("/stock/history/all?limit=50"),
      ]);
      setStock(s);
      setHistory(h);
    } catch (err) {
      toast.error(err.message || "Failed to load stock");
    } finally {
      setLoading(false);
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalUnits = useMemo(
    () => stock.reduce((acc, s) => acc + (s.availableUnits || 0), 0),
    [stock]
  );
  const lowStockCount = useMemo(
    () =>
      stock.filter(
        (s) => (s.availableUnits ?? 0) <= (s.lowStockThreshold ?? 0)
      ).length,
    [stock]
  );
  const missingGroups = useMemo(
    () => BLOOD_GROUPS.filter((g) => !stock.find((s) => s.bloodGroup === g)),
    [stock]
  );

  const openAdjust = (s, mode) => {
    setAdjustOpen({ stock: s, mode });
    setAdjustUnits("");
  };

  const submitAdjust = async () => {
    const units = parseInt(adjustUnits, 10);
    if (!Number.isFinite(units) || units <= 0) {
      toast.error("Enter a positive number of units");
      return;
    }
    setAdjustSubmitting(true);
    try {
      const path = `/stock/${adjustOpen.stock._id}/${
        adjustOpen.mode === "inc" ? "increment" : "decrement"
      }`;
      const updated = await api.post(path, { units });
      setStock((prev) => prev.map((x) => (x._id === updated._id ? updated : x)));
      toast.success(
        `${adjustOpen.mode === "inc" ? "Added" : "Removed"} ${units} unit${units > 1 ? "s" : ""}`
      );
      setAdjustOpen(null);
      // Refresh history
      api.get("/stock/history/all?limit=50").then(setHistory).catch(() => {});
    } catch (err) {
      toast.error(err.message || "Operation failed");
    } finally {
      setAdjustSubmitting(false);
    }
  };

  const submitCreate = async () => {
    if (!createForm.bloodGroup) {
      toast.error("Select a blood group");
      return;
    }
    setCreateSubmitting(true);
    try {
      const created = await api.post("/stock", {
        bloodGroup: createForm.bloodGroup,
        availableUnits: Number(createForm.availableUnits) || 0,
        lowStockThreshold: Number(createForm.lowStockThreshold) || 10,
      });
      setStock((prev) =>
        [...prev, created].sort((a, b) =>
          a.bloodGroup.localeCompare(b.bloodGroup)
        )
      );
      toast.success("Stock entry created");
      setCreateOpen(false);
      setCreateForm({ bloodGroup: "", availableUnits: 0, lowStockThreshold: 10 });
    } catch (err) {
      toast.error(err.message || "Create failed");
    } finally {
      setCreateSubmitting(false);
    }
  };

  const saveThreshold = async (s, value) => {
    try {
      const updated = await api.patch(`/stock/${s._id}`, {
        lowStockThreshold: value,
      });
      setStock((prev) => prev.map((x) => (x._id === updated._id ? updated : x)));
      toast.success("Threshold updated");
      setThresholdEdit(null);
    } catch (err) {
      toast.error(err.message || "Update failed");
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Blood Stock</h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage inventory by blood group. Adjustments are recorded in history.
          </p>
        </div>
        {isAdmin && missingGroups.length > 0 && (
          <button
            onClick={() => setCreateOpen(true)}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-rose-700"
          >
            + Add Blood Group
          </button>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="text-xs uppercase tracking-wide text-slate-500">
            Total units in stock
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-800">{totalUnits}</div>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="text-xs uppercase tracking-wide text-slate-500">
            Blood groups tracked
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-800">
            {stock.length} / {BLOOD_GROUPS.length}
          </div>
        </div>
        <div
          className={`rounded-xl border p-4 shadow-sm ${
            lowStockCount > 0
              ? "border-rose-200 bg-rose-50"
              : "border-slate-100 bg-white"
          }`}
        >
          <div className="text-xs uppercase tracking-wide text-slate-500">
            Low-stock alerts
          </div>
          <div
            className={`mt-2 text-3xl font-bold ${
              lowStockCount > 0 ? "text-rose-700" : "text-slate-800"
            }`}
          >
            {lowStockCount}
          </div>
        </div>
      </div>

      {/* Stock cards */}
      {stock.length === 0 ? (
        <EmptyState
          title="No stock entries yet"
          message="Add your first blood group to start tracking inventory."
          action={
            isAdmin && (
              <button
                onClick={() => setCreateOpen(true)}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white"
              >
                + Add Blood Group
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stock.map((s) => {
            const isLow = (s.availableUnits ?? 0) <= (s.lowStockThreshold ?? 0);
            return (
              <div
                key={s._id}
                className={`relative rounded-xl border bg-white p-4 shadow-sm transition ${
                  isLow ? "border-rose-300 ring-2 ring-rose-100" : "border-slate-100"
                }`}
              >
                {isLow && (
                  <span className="absolute right-3 top-3 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                    Low
                  </span>
                )}
                <div className="text-3xl font-extrabold text-rose-600">
                  {s.bloodGroup}
                </div>
                <div className="mt-2 text-4xl font-bold text-slate-800">
                  {s.availableUnits}
                </div>
                <div className="text-xs text-slate-500">units available</div>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <span>Low threshold:</span>
                  {thresholdEdit === s._id ? (
                    <ThresholdInput
                      initial={s.lowStockThreshold}
                      onCancel={() => setThresholdEdit(null)}
                      onSave={(v) => saveThreshold(s, v)}
                    />
                  ) : (
                    <button
                      onClick={() => isAdmin && setThresholdEdit(s._id)}
                      disabled={!isAdmin}
                      className={`rounded px-1.5 py-0.5 ${
                        isAdmin ? "hover:bg-slate-100" : "cursor-default"
                      }`}
                      title={isAdmin ? "Click to edit (admin)" : "Admin only"}
                    >
                      {s.lowStockThreshold}
                    </button>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => openAdjust(s, "inc")}
                    className="rounded-md bg-emerald-50 py-1.5 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                  >
                    + Add
                  </button>
                  <button
                    onClick={() => openAdjust(s, "dec")}
                    className="rounded-md bg-rose-50 py-1.5 text-sm font-medium text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
                  >
                    − Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* History */}
      <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-700">Recent activity</h3>
          <span className="text-xs text-slate-500">last {history.length} events</span>
        </div>

        {historyLoading ? (
          <div className="flex justify-center py-6">
            <Spinner />
          </div>
        ) : history.length === 0 ? (
          <p className="py-4 text-sm text-slate-500">No activity yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {history.map((h) => (
              <li key={h._id} className="flex items-center justify-between py-2 text-sm">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                      h.action === "increment"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {h.action === "increment" ? "+" : "−"}
                  </span>
                  <div>
                    <div className="font-medium text-slate-700">
                      {Math.abs(h.change)} unit{Math.abs(h.change) > 1 ? "s" : ""} of{" "}
                      <span className="font-semibold text-rose-600">{h.bloodGroup}</span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {h.previous} → {h.newAmount} · {h.source}
                      {h.performedBy?.name ? ` · by ${h.performedBy.name}` : ""}
                    </div>
                  </div>
                </div>
                <time className="text-xs text-slate-500">
                  {new Date(h.createdAt).toLocaleString()}
                </time>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Adjust modal */}
      <Modal
        open={!!adjustOpen}
        onClose={() => setAdjustOpen(null)}
        title={
          adjustOpen
            ? `${adjustOpen.mode === "inc" ? "Add to" : "Remove from"} ${adjustOpen.stock.bloodGroup} stock`
            : ""
        }
        footer={
          <>
            <button
              onClick={() => setAdjustOpen(null)}
              className="rounded-md bg-slate-100 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              onClick={submitAdjust}
              disabled={adjustSubmitting}
              className={`rounded-md px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60 ${
                adjustOpen?.mode === "inc"
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-rose-600 hover:bg-rose-700"
              }`}
            >
              {adjustSubmitting ? "Saving..." : "Confirm"}
            </button>
          </>
        }
      >
        {adjustOpen && (
          <div>
            <p className="text-sm text-slate-600">
              Current: <strong>{adjustOpen.stock.availableUnits}</strong> units
            </p>
            <label className="mt-3 block text-xs font-medium text-slate-600">
              Units
            </label>
            <input
              type="number"
              min="1"
              autoFocus
              value={adjustUnits}
              onChange={(e) => setAdjustUnits(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
            />
          </div>
        )}
      </Modal>

      {/* Create modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add blood group"
        footer={
          <>
            <button
              onClick={() => setCreateOpen(false)}
              className="rounded-md bg-slate-100 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              onClick={submitCreate}
              disabled={createSubmitting}
              className="rounded-md bg-rose-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60"
            >
              {createSubmitting ? "Creating..." : "Create"}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-slate-600">Blood group</label>
            <select
              value={createForm.bloodGroup}
              onChange={(e) =>
                setCreateForm({ ...createForm, bloodGroup: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
            >
              <option value="">Select…</option>
              {missingGroups.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600">
                Initial units
              </label>
              <input
                type="number"
                min="0"
                value={createForm.availableUnits}
                onChange={(e) =>
                  setCreateForm({ ...createForm, availableUnits: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">
                Low-stock threshold
              </label>
              <input
                type="number"
                min="0"
                value={createForm.lowStockThreshold}
                onChange={(e) =>
                  setCreateForm({ ...createForm, lowStockThreshold: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function ThresholdInput({ initial, onSave, onCancel }) {
  const [val, setVal] = useState(initial);
  return (
    <div className="flex items-center gap-1">
      <input
        autoFocus
        type="number"
        min="0"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        className="w-14 rounded border border-slate-200 px-1 text-xs"
      />
      <button
        onClick={() => onSave(Number(val))}
        className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] text-white"
      >
        ✓
      </button>
      <button
        onClick={onCancel}
        className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px]"
      >
        ✕
      </button>
    </div>
  );
}
