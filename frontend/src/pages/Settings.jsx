import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function Settings() {
  const [admin, setAdmin] = useState({ username: "", name: "", email: "" });
  const [loading, setLoading] = useState(false);
  const [pw, setPw] = useState({ oldPassword: "", newPassword: "" });

  // fetch admin details - adapt depending on your auth design
  useEffect(() => {
    // if you have an endpoint to fetch admin, call it
    // else you can hardcode/admin seed info
    // For now we skip fetching and show placeholders
    setAdmin({ username: "admin", name: "Admin", email: "admin@example.com" });
  }, []);

  const changePassword = async () => {
    if (!pw.oldPassword || !pw.newPassword) { toast.error("Enter both passwords"); return; }
    try {
      const res = await fetch("/api/auth/change-password", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ username: admin.username, oldPassword: pw.oldPassword, newPassword: pw.newPassword }) });
      const data = await res.json();
      if (res.ok) {
        toast.success("Password updated");
        setPw({ oldPassword: "", newPassword: "" });
      } else {
        toast.error(data.error || "Failed");
      }
    } catch {
      toast.error("Request failed");
    }
  };

  return (
    <div>
      <h2>Settings</h2>

      <div style={{ maxWidth: 560 }}>
        <h4>Admin Details</h4>
        <div style={{ marginBottom: 12 }}>
          <label>Username</label>
          <input value={admin.username} readOnly style={{ width: "100%", padding:8, marginTop:4 }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Name</label>
          <input value={admin.name} onChange={e=>setAdmin({...admin, name: e.target.value})} style={{ width: "100%", padding:8, marginTop:4 }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Email</label>
          <input value={admin.email} onChange={e=>setAdmin({...admin, email: e.target.value})} style={{ width: "100%", padding:8, marginTop:4 }} />
        </div>

        <button style={{ padding:8, background:"#0b5ed7", color:"#fff", border:"none", borderRadius:6 }}>Save Details</button>

        <hr style={{ margin: "20px 0" }} />

        <h4>Change Password</h4>
        <input type="password" placeholder="Old Password" value={pw.oldPassword} onChange={e=>setPw({...pw, oldPassword: e.target.value})} style={{ width: "100%", padding:8, marginTop:8 }} />
        <input type="password" placeholder="New Password" value={pw.newPassword} onChange={e=>setPw({...pw, newPassword: e.target.value})} style={{ width: "100%", padding:8, marginTop:8 }} />
        <div style={{ marginTop:10 }}>
          <button onClick={changePassword} style={{ padding:8, background:"#28a745", color:"#fff", border:"none", borderRadius:6 }}>Change Password</button>
        </div>
      </div>
    </div>
  );
}
