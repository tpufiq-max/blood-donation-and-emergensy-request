import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";
import Spinner from "../components/Spinner";
import EmptyState from "../components/EmptyState";
import StatusBadge from "../components/StatusBadge";
import PriorityBadge from "../components/PriorityBadge";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const PRIORITIES = ["Normal", "Urgent", "Critical"];
const STATUSES = ["Pending", "Approved", "Rejected", "Fulfilled", "Cancelled"];

export default function Requests() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [bloodFilter, setBloodFilter] = useState("All");

  const [createOpen, setCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const blank = {
    name: "",
    hospitalName: "",
    contactPhone: "",
    bloodGroup: "",
    units: 1,
    priority: "Normal",
    notes: "",
  };
  const [form, setForm] = useState(blank);

  const load = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "All") params.set("status", statusFilter);
      if (priorityFilter !== "All") params.set("priority", priorityFilter);
      if (bloodFilter !== "All") params.set("bloodGroup", bloodFilter);
      const data = await api.get(`/requests?${params.toString()}`);
      setRequests(data);
    } catch (err) {
      toast.error(err.message || "Failed to load requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, priorityFilter, bloodFilter]);

  const updateStatus = async (id, status) => {
    try {
      const updated = await api.put(`/requests/${id}/status`, { status });
      setRequests((prev) => prev.map((r) => (r._id === id ? updated : r)));
      toast.success(`Marked ${status}`);
    } catch (err) {
      toast.error(err.message || "Update failed");
    }
  };

  const submit = async () => {
    if (!form.name || !form.bloodGroup || !form.units) {
      toast.error("Name, blood group and units are required");
      return;
    }
    setSubmitting(true);
    try {
      const created = await api.post("/requests", {
        ...form,
        units: Number(form.units),
      });
      setRequests((prev) => [created, ...prev]);
      setCreateOpen(false);
      setForm(blank);
      toast.success("Request created");
    } catch (err) {
      toast.error(err.message || "Create failed");
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (id) => {
    // eslint-disable-next-line no-alert
    if (!window.confirm("Delete this request?")) return;
    try {
      await api.del(`/requests/${id}`);
      setRequests((prev) => prev.filter((r) => r._id !== id));
      toast.success("Deleted");
    } catch (err) {
      toast.error(err.message || "Delete failed");
    }
  };

  const summary = useMemo(() => {
    return {
      total: requests.length,
      pending: requests.filter((r) => r.status === "Pending").length,
      critical: requests.filter(
        (r) => r.priority === "Critical" && r.status === "Pending"
      ).length,
      approved: requests.filter((r) => r.status === "Approved").length,
    };
  }, [requests]);

  const inputCls =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Blood Requests</h2>
          <p className="mt-1 text-sm text-slate-500">
            Critical requests are surfaced first. Approving deducts stock atomically.
          </p>
        </div>
        <button
          onClick={() => {
            setForm(blank);
            setCreateOpen(true);
          }}
          className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-rose-700"
        >
          + New Request
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
          <div className="text-xs uppercase text-slate-500">Total</div>
          <div className="text-2xl font-bold text-slate-800">{summary.total}</div>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
          <div className="text-xs uppercase text-slate-500">Pending</div>
          <div className="text-2xl font-bold text-amber-700">{summary.pending}</div>
        </div>
        <div
          className={`rounded-xl border p-3 shadow-sm ${
            summary.critical > 0
              ? "border-rose-200 bg-rose-50"
              : "border-slate-100 bg-white"
          }`}
        >
          <div className="text-xs uppercase text-slate-500">Critical pending</div>
          <div
            className={`text-2xl font-bold ${
              summary.critical > 0 ? "text-rose-700" : "text-slate-800"
            }`}
          >
            {summary.critical}
          </div>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
          <div className="text-xs uppercase text-slate-500">Approved</div>
          <div className="text-2xl font-bold text-emerald-700">{summary.approved}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={`${inputCls} max-w-[160px]`}
        >
          <option value="All">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className={`${inputCls} max-w-[160px]`}
        >
          <option value="All">All priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <select
          value={bloodFilter}
          onChange={(e) => setBloodFilter(e.target.value)}
          className={`${inputCls} max-w-[160px]`}
        >
          <option value="All">All groups</option>
          {BLOOD_GROUPS.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-100 bg-white shadow-sm">
        {loading ? (
          <div className="flex justify-center py-10">
            <Spinner />
          </div>
        ) : requests.length === 0 ? (
          <EmptyState
            title="No requests"
            message="Create the first request to start tracking demand."
          />
        ) : (
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Patient / Hospital</th>
                <th className="px-4 py-3">Group</th>
                <th className="px-4 py-3">Units</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.map((r) => (
                <tr
                  key={r._id}
                  className={`hover:bg-slate-50 ${
                    r.priority === "Critical" && r.status === "Pending"
                      ? "bg-rose-50/40"
                      : ""
                  }`}
                >
                  <td className="px-4 py-3">
                    <PriorityBadge priority={r.priority} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-800">{r.name}</div>
                    {r.hospitalName && (
                      <div className="text-xs text-slate-500">{r.hospitalName}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
                      {r.bloodGroup}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-700">{r.units}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-1">
                      {r.status === "Pending" && (
                        <>
                          <button
                            onClick={() => updateStatus(r._id, "Approved")}
                            className="rounded bg-emerald-600 px-2 py-1 text-xs text-white hover:bg-emerald-700"
                            title="Approve & deduct stock"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => updateStatus(r._id, "Rejected")}
                            className="rounded bg-rose-600 px-2 py-1 text-xs text-white hover:bg-rose-700"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {r.status === "Approved" && (
                        <button
                          onClick={() => updateStatus(r._id, "Fulfilled")}
                          className="rounded bg-sky-600 px-2 py-1 text-xs text-white hover:bg-sky-700"
                        >
                          Fulfilled
                        </button>
                      )}
                      {isAdmin && (
                        <button
                          onClick={() => remove(r._id)}
                          className="rounded bg-slate-800 px-2 py-1 text-xs text-white hover:bg-slate-900"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New blood request"
        footer={
          <>
            <button
              onClick={() => setCreateOpen(false)}
              className="rounded-md bg-slate-100 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              onClick={submit}
              disabled={submitting}
              className="rounded-md bg-rose-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60"
            >
              {submitting ? "Saving..." : "Create"}
            </button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-slate-600">Patient name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Hospital</label>
            <input
              value={form.hospitalName}
              onChange={(e) => setForm({ ...form, hospitalName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Contact phone</label>
            <input
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Blood group</label>
            <select
              value={form.bloodGroup}
              onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
              className={inputCls}
            >
              <option value="">Select…</option>
              {BLOOD_GROUPS.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Units</label>
            <input
              type="number"
              min="1"
              value={form.units}
              onChange={(e) => setForm({ ...form, units: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-slate-600">Priority</label>
            <div className="mt-1 flex gap-2">
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setForm({ ...form, priority: p })}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm transition ${
                    form.priority === p
                      ? p === "Critical"
                        ? "border-rose-600 bg-rose-50 text-rose-700"
                        : p === "Urgent"
                        ? "border-amber-500 bg-amber-50 text-amber-700"
                        : "border-slate-400 bg-slate-50 text-slate-700"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-slate-600">Notes</label>
            <textarea
              rows="2"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
