import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function Donors() {
  const [donors, setDonors] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "",
    bloodGroup: "",
    phone: "",
    email: "",
  });

  const API_URL = "http://localhost:5000/api/donors";

  const fetchDonors = async (q = "") => {
    try {
      const res = await fetch(`${API_URL}${q ? `?q=${encodeURIComponent(q)}` : ""}`);
      const data = await res.json();
      setDonors(data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load donors");
    }
  };

  useEffect(() => {
    fetchDonors();
  }, []);

  const handleAdd = async () => {
    if (!form.name || !form.bloodGroup) {
      toast.error("Name & blood group required");
      return;
    }

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error("Add failed");

      const saved = await res.json();
      setDonors((prev) => [saved, ...prev]);
      setShowModal(false);

      setForm({
        name: "",
        age: "",
        gender: "",
        bloodGroup: "",
        phone: "",
        email: "",
      });

      toast.success("Donor added");
    } catch {
      toast.error("Add failed");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete donor?")) return;

    try {
      await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      setDonors((prev) => prev.filter((d) => d._id !== id));
      toast.success("Donor deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_URL}/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) throw new Error("Status failed");

      const updated = await res.json();
      setDonors((prev) => prev.map((d) => (d._id === id ? updated : d)));
      toast.success("Status updated");
    } catch {
      toast.error("Status update failed");
    }
  };

  const doSearch = () => fetchDonors(search);

  return (
    <div>
      <h2>Donors</h2>

      <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name"
          style={{ padding: 8 }}
        />
        <button onClick={doSearch} style={primaryBtn}>Search</button>
        <button onClick={() => setShowModal(true)} style={primaryBtn}>+ Add Donor</button>
      </div>

      <table border="1" cellPadding="8" style={{ width: "100%" }}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Blood Group</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {donors.map((d) => (
            <tr key={d._id}>
              <td>{d.name}</td>
              <td>{d.bloodGroup}</td>
              <td>{d.phone}</td>
              <td>{d.email || "-"}</td>

              <td>
                {d.status === "pending" && (
                  <>
                    <button
                      style={approveBtn}
                      onClick={() => updateStatus(d._id, "approved")}
                    >
                      Approve
                    </button>

                    <button
                      style={rejectBtn}
                      onClick={() => updateStatus(d._id, "rejected")}
                    >
                      Reject
                    </button>
                  </>
                )}

                {d.status === "approved" && (
                  <span style={{ color: "green" }}>Approved</span>
                )}

                {d.status === "rejected" && (
                  <span style={{ color: "red" }}>Rejected</span>
                )}
              </td>

              <td>
                <button
                  onClick={() => {
                    const newName = prompt("New name", d.name);
                    if (newName) handleUpdate(d._id, { name: newName });
                  }}
                  style={smallActionBtn}
                >
                  Edit
                </button>
                <button onClick={() => handleDelete(d._id)} style={smallActionBtnBlack}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal */}
      {showModal && (
        <div style={modalBackdrop}>
          <div style={modalBox}>
            <h3>Add Donor</h3>

            <input
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              style={inputStyle}
            />

            <input
              placeholder="Age"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              style={inputStyle}
            />

            <input
              placeholder="Gender"
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              style={inputStyle}
            />

            <input
              placeholder="Blood Group"
              value={form.bloodGroup}
              onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
              style={inputStyle}
            />

            <input
              placeholder="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              style={inputStyle}
            />

            <input
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              style={inputStyle}
            />

            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button onClick={handleAdd} style={primaryBtnSmall}>Save</button>
              <button onClick={() => setShowModal(false)} style={secondaryBtnSmall}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Styles
const primaryBtn = {
  background: "#0b5ed7",
  color: "#fff",
  padding: 8,
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
};

const approveBtn = {
  background: "green",
  color: "#fff",
  padding: 6,
  marginRight: 6,
  borderRadius: 4,
};

const rejectBtn = {
  background: "red",
  color: "#fff",
  padding: 6,
  borderRadius: 4,
};

const smallActionBtn = { padding: 6, marginRight: 6, borderRadius: 4, cursor: "pointer" };
const smallActionBtnBlack = { ...smallActionBtn, background: "#000", color: "#fff" };

const modalBackdrop = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: "rgba(0,0,0,0.45)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
};

const modalBox = { background: "#fff", padding: 20, borderRadius: 8, width: 420 };
const inputStyle = { width: "100%", padding: 8, marginTop: 8, borderRadius: 6, border: "1px solid #ccc" };
const primaryBtnSmall = { ...primaryBtn, padding: 6 };
const secondaryBtnSmall = {
  background: "#6c757d",
  color: "#fff",
  padding: 6,
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
};
