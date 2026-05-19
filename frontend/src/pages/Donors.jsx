import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";
import Spinner from "../components/Spinner";
import EmptyState from "../components/EmptyState";
import StatusBadge from "../components/StatusBadge";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

export default function Donors() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [bloodFilter, setBloodFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const blank = {
    name: "",
    bloodGroup: "",
    phone: "",
    email: "",
    age: "",
    gender: "",
    address: "",
  };
  const [form, setForm] = useState(blank);

  const fetchDonors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("q", search);
      if (bloodFilter !== "All") params.set("bloodGroup", bloodFilter);
      if (statusFilter !== "All") params.set("status", statusFilter);
      const data = await api.get(`/donors?${params.toString()}`);
      setDonors(data);
    } catch (err) {
      toast.error(err.message || "Failed to load donors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bloodFilter, statusFilter]);

  const onSearchSubmit = (e) => {
    e.preventDefault();
    fetchDonors();
  };

  const openCreate = () => {
    setForm(blank);
    setEditing(null);
    setCreateOpen(true);
  };

  const openEdit = (d) => {
    setForm({
      name: d.name || "",
      bloodGroup: d.bloodGroup || "",
      phone: d.phone || "",
      email: d.email || "",
      age: d.age ?? "",
      gender: d.gender || "",
      address: d.address || "",
    });
    setEditing(d);
    setCreateOpen(true);
  };

  const submit = async () => {
    if (!form.name || !form.bloodGroup || !form.phone) {
      toast.error("Name, blood group and phone are required");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        age: form.age === "" ? undefined : Number(form.age),
      };
      if (editing) {
        const updated = await api.put(`/donors/${editing._id}`, payload);
        setDonors((prev) => prev.map((d) => (d._id === updated._id ? updated : d)));
        toast.success("Donor updated");
      } else {
        const created = await api.post("/donors", payload);
        setDonors((prev) => [created, ...prev]);
        toast.success("Donor added");
      }
      setCreateOpen(false);
    } catch (err) {
      toast.error(err.message || "Save failed");
    } finally {
      setSubmitting(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const updated = await api.put(`/donors/${id}/status`, { status });
      setDonors((prev) => prev.map((d) => (d._id === id ? updated : d)));
      toast.success(`Status: ${status}`);
    } catch (err) {
      toast.error(err.message || "Failed");
    }
  };

  const logDonation = async (id) => {
    try {
      const updated = await api.post(`/donors/${id}/log-donation`);
      setDonors((prev) => prev.map((d) => (d._id === id ? updated : d)));
      toast.success("Donation logged");
    } catch (err) {
      toast.error(err.message || "Failed");
    }
  };

  const remove = async (id) => {
    // eslint-disable-next-line no-alert
    if (!window.confirm("Delete this donor?")) return;
    try {
      await api.del(`/donors/${id}`);
      setDonors((prev) => prev.filter((d) => d._id !== id));
      toast.success("Donor deleted");
    } catch (err) {
      toast.error(err.message || "Delete failed");
    }
  };

  const summary = useMemo(() => {
    const eligible = donors.filter((d) => {
      if (d.status !== "approved") return false;
      if (!d.lastDonationDate) return true;
      const next = new Date(d.lastDonationDate);
      next.setDate(next.getDate() + 90);
      return new Date() >= next;
    }).length;
    return {
      total: donors.length,
      approved: donors.filter((d) => d.status === "approved").length,
      eligible,
    };
  }, [donors]);

  const inputCls =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Donors</h2>
          <p className="mt-1 text-sm text-slate-500">
            Approved donors are eligible to donate every 90 days.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-rose-700"
        >
          + Add Donor
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
          <div className="text-xs uppercase text-slate-500">Total</div>
          <div className="text-2xl font-bold text-slate-800">{summary.total}</div>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
          <div className="text-xs uppercase text-slate-500">Approved</div>
          <div className="text-2xl font-bold text-emerald-700">{summary.approved}</div>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
          <div className="text-xs uppercase text-slate-500">Eligible to donate</div>
          <div className="text-2xl font-bold text-sky-700">{summary.eligible}</div>
        </div>
      </div>

      {/* Filters */}
      <form
        onSubmit={onSearchSubmit}
        className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-100 bg-white p-3 shadow-sm"
      >
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name…"
          className={`${inputCls} max-w-xs`}
        />
        <select
          value={bloodFilter}
          onChange={(e) => setBloodFilter(e.target.value)}
          className={`${inputCls} max-w-[140px]`}
        >
          <option value="All">All groups</option>
          {BLOOD_GROUPS.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={`${inputCls} max-w-[160px]`}
        >
          <option value="All">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <button
          type="submit"
          className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-white hover:bg-slate-900"
        >
          Search
        </button>
      </form>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-100 bg-white shadow-sm">
        {loading ? (
          <div className="flex justify-center py-10">
            <Spinner />
          </div>
        ) : donors.length === 0 ? (
          <EmptyState title="No donors" message="Try clearing filters or add a new donor." />
        ) : (
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Group</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Donations</th>
                <th className="px-4 py-3">Eligible</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {donors.map((d) => {
                const isEligible =
                  d.status === "approved" &&
                  (!d.lastDonationDate ||
                    new Date() >=
                      new Date(
                        new Date(d.lastDonationDate).getTime() +
                          90 * 24 * 60 * 60 * 1000
                      ));
                return (
                  <tr key={d._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">{d.name}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
                        {d.bloodGroup}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{d.phone}</td>
                    <td className="px-4 py-3 text-slate-600">{d.email || "—"}</td>
                    <td className="px-4 py-3 text-slate-600">{d.totalDonations || 0}</td>
                    <td className="px-4 py-3">
                      {d.status === "approved" ? (
                        isEligible ? (
                          <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700 ring-1 ring-emerald-200">
                            Yes
                          </span>
                        ) : (
                          <span className="rounded bg-amber-50 px-2 py-0.5 text-xs text-amber-700 ring-1 ring-amber-200">
                            Cooling down
                          </span>
                        )
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={d.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-1">
                        {d.status === "pending" && (
                          <>
                            <button
                              onClick={() => updateStatus(d._id, "approved")}
                              className="rounded bg-emerald-600 px-2 py-1 text-xs text-white hover:bg-emerald-700"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => updateStatus(d._id, "rejected")}
                              className="rounded bg-rose-600 px-2 py-1 text-xs text-white hover:bg-rose-700"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {d.status === "approved" && isEligible && (
                          <button
                            onClick={() => logDonation(d._id)}
                            className="rounded bg-sky-600 px-2 py-1 text-xs text-white hover:bg-sky-700"
                          >
                            Log donation
                          </button>
                        )}
                        <button
                          onClick={() => openEdit(d)}
                          className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-700 hover:bg-slate-200"
                        >
                          Edit
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => remove(d._id)}
                            className="rounded bg-slate-800 px-2 py-1 text-xs text-white hover:bg-slate-900"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Create / edit modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={editing ? "Edit donor" : "Add new donor"}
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
              {submitting ? "Saving..." : "Save"}
            </button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-slate-600">Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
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
            <label className="text-xs font-medium text-slate-600">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Email (optional)</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Age</label>
            <input
              type="number"
              min="16"
              max="100"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Gender</label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className={inputCls}
            >
              <option value="">—</option>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-slate-600">Address</label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
