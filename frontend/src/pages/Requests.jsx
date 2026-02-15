import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import "./requests.css"; // <-- you will create this file

export default function Requests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    bloodGroup: "",
    units: "",
  });

  // Fetch all requests
  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/requests");
      const data = await res.json();
      setRequests(data);
    } catch {
      toast.error("Failed to load requests");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Update status (PUT)
  const updateStatus = async (id, newStatus) => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/requests/${id}/status`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (!res.ok) throw new Error();

      const updated = await res.json();
      setRequests((prev) => prev.map((r) => (r._id === id ? updated : r)));

      toast.success(`Status updated to ${newStatus}`);
    } catch {
      toast.error("Failed to update");
    }
  };

  // Create request
  const handleCreateRequest = async () => {
    const { name, bloodGroup, units } = formData;

    if (!name || !bloodGroup || !units) {
      toast.error("All fields required");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          bloodGroup,
          units,
          status: "Pending",
        }),
      });

      const saved = await res.json();
      setRequests((prev) => [...prev, saved]);

      toast.success("Request added");
      setShowCreateModal(false);
      setFormData({ name: "", bloodGroup: "", units: "" });
    } catch {
      toast.error("Failed");
    }
  };

  // Delete request
  const deleteRequest = async (id) => {
    if (!confirm("Delete this request?")) return;

    try {
      await fetch(`http://localhost:5000/api/requests/${id}`, {
        method: "DELETE",
      });

      setRequests((prev) => prev.filter((r) => r._id !== id));
      toast.success("Deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="hospital-bg">
      <div className="page-wrapper">
        <h2 className="page-title">Blood Requests</h2>

        <button className="btn-add" onClick={() => setShowCreateModal(true)}>
          + Add New Request
        </button>

        {loading ? (
          <p className="loading">Loading...</p>
        ) : (
          <table className="hospital-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Blood Group</th>
                <th>Units</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {requests.map((req) => (
                <tr key={req._id}>
                  <td>{req.name}</td>
                  <td>{req.bloodGroup}</td>
                  <td>{req.units}</td>
                  <td>
                    <span
                      className={`status-badge status-${req.status.toLowerCase()}`}
                    >
                      {req.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="btn btn-approve"
                      onClick={() => updateStatus(req._id, "Approved")}
                    >
                      Approve
                    </button>

                    <button
                      className="btn btn-reject"
                      onClick={() => updateStatus(req._id, "Rejected")}
                    >
                      Reject
                    </button>

                    <button
                      className="btn btn-delete"
                      onClick={() => deleteRequest(req._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Create Modal */}
        {showCreateModal && (
          <div className="modal-backdrop">
            <div className="modal-box">
              <h3>Add New Request</h3>

              <input
                placeholder="Name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />

              <select
                value={formData.bloodGroup}
                onChange={(e) =>
                  setFormData({ ...formData, bloodGroup: e.target.value })
                }
              >
                <option value="">Select Blood Group</option>
                <option>A+</option><option>A-</option>
                <option>B+</option><option>B-</option>
                <option>O+</option><option>O-</option>
                <option>AB+</option><option>AB-</option>
              </select>

              <input
                placeholder="Units"
                type="number"
                value={formData.units}
                onChange={(e) =>
                  setFormData({ ...formData, units: e.target.value })
                }
              />

              <div className="modal-actions">
                <button className="btn-save" onClick={handleCreateRequest}>
                  Save
                </button>
                <button
                  className="btn-cancel"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
