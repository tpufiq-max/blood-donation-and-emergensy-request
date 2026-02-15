import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function Donors() {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(false);

  // modals
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    bloodGroup: "",
    phone: "",
    email: "",
  });

  const [search, setSearch] = useState("");
  const [bloodFilter, setBloodFilter] = useState("All");

  // fetch donors
  const fetchDonors = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/donors");
      const data = await res.json();
      setDonors(data || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load donors");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDonors();
  }, []);

  // create donor
  const handleCreateDonor = async () => {
    const { name, bloodGroup, phone, email } = formData;

    if (!name || !bloodGroup || !phone) {
      toast.error("Name, blood group and phone are required");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/donors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Create failed");

      const saved = await res.json();
      setDonors((prev) => [...prev, saved]);
      toast.success("Donor added successfully");

      setFormData({ name: "", bloodGroup: "", phone: "", email: "" });
      setShowCreateModal(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to add donor");
    }
  };

  // delete donor
  const deleteDonor = async (id) => {
    if (!confirm("Delete this donor?")) return;

    try {
      const res = await fetch(`http://localhost:5000/api/donors/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Delete failed");

      setDonors((d) => d.filter((x) => x._id !== id));
      toast.success("Donor deleted");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete donor");
    }
  };

  // filtering donors
  const filtered = donors.filter((d) => {
    const matchName = d.name.toLowerCase().includes(search.toLowerCase());
    const matchBlood =
      bloodFilter === "All" || d.bloodGroup === bloodFilter;

    return matchName && matchBlood;
  });

  const Spinner = () => (
    <div style={spinnerWrapper}>
      <div style={spinner} />
    </div>
  );

  return (
    <div style={{ width: "100%" }}>
      <h2>Donors</h2>

      {/* top controls */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <button
          onClick={() => setShowCreateModal(true)}
          style={primaryBtn}
        >
          + Add Donor
        </button>

        <div style={{ display: "flex", gap: 10 }}>
          <input
            placeholder="Search donor name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={searchInput}
          />

          <select
            value={bloodFilter}
            onChange={(e) => setBloodFilter(e.target.value)}
            style={smallSelect}
          >
            <option value="All">All</option>
            <option>A+</option>
            <option>A-</option>
            <option>B+</option>
            <option>B-</option>
            <option>O+</option>
            <option>O-</option>
            <option>AB+</option>
            <option>AB-</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <table
          border="1"
          cellPadding="10"
          style={{ width: "100%", borderCollapse: "collapse" }}
        >
          <thead>
            <tr style={{ background: "#f2f2f2" }}>
              <th>Name</th>
              <th>Blood Group</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: "center" }}>
                  No donors found
                </td>
              </tr>
            ) : (
              filtered.map((d) => (
                <tr key={d._id}>
                  <td>{d.name}</td>
                  <td>{d.bloodGroup}</td>
                  <td>{d.phone}</td>
                  <td>{d.email || "-"}</td>

                  <td>
                    <button
                      onClick={() => deleteDonor(d._id)}
                      style={smallActionBtnRed}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div style={modalBackdrop}>
          <div style={modalBox}>
            <h3>Add New Donor</h3>

            <input
              placeholder="Name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              style={input}
            />

            <select
              value={formData.bloodGroup}
              onChange={(e) =>
                setFormData({ ...formData, bloodGroup: e.target.value })
              }
              style={input}
            >
              <option value="">Select Blood Group</option>
              <option>A+</option>
              <option>A-</option>
              <option>B+</option>
              <option>B-</option>
              <option>O+</option>
              <option>O-</option>
              <option>AB+</option>
              <option>AB-</option>
            </select>

            <input
              placeholder="Phone"
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              style={input}
            />

            <input
              placeholder="Email (optional)"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              style={input}
            />

            <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
              <button onClick={handleCreateDonor} style={primaryBtnSmall}>
                Save
              </button>
              <button
                onClick={() => setShowCreateModal(false)}
                style={secondaryBtnSmall}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* Styles */

const primaryBtn = {
  background: "#0b5ed7",
  color: "white",
  padding: "8px 14px",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
};

const primaryBtnSmall = {
  background: "#0b5ed7",
  color: "white",
  padding: "6px 10px",
  border: "none",
  borderRadius: 5,
  cursor: "pointer",
};

const secondaryBtnSmall = {
  background: "#6c757d",
  color: "white",
  padding: "6px 10px",
  border: "none",
  borderRadius: 5,
  cursor: "pointer",
};

const smallActionBtnRed = {
  padding: "6px 10px",
  background: "red",
  color: "#fff",
  border: "none",
  borderRadius: 5,
  cursor: "pointer",
};

const searchInput = {
  padding: "8px 10px",
  borderRadius: 6,
  border: "1px solid #ccc",
};

const smallSelect = {
  padding: "8px 10px",
  borderRadius: 6,
  border: "1px solid #ccc",
};

const input = {
  padding: "10px",
  width: "100%",
  borderRadius: 6,
  border: "1px solid #ccc",
  marginTop: 8,
};

const modalBackdrop = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  background: "rgba(0,0,0,0.45)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 9999,
};

const modalBox = {
  background: "#fff",
  padding: 20,
  borderRadius: 8,
  width: 400,
};

const spinnerWrapper = {
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  height: 120,
};

const spinner = {
  width: 40,
  height: 40,
  borderRadius: "50%",
  border: "5px solid #ddd",
  borderTop: "5px solid #0b5ed7",
  animation: "spin 1s linear infinite",
};
