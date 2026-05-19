import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

export default function Settings() {
  const { user, refreshUser } = useAuth();

  const [profile, setProfile] = useState({
    name: user?.name || "",
    organization: user?.organization || "",
    bloodType: user?.bloodType || "",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pw, setPw] = useState({ oldPassword: "", newPassword: "", confirmPassword: "" });
  const [savingPw, setSavingPw] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.patch("/auth/me", {
        name: profile.name,
        organization: profile.organization,
        bloodType: profile.bloodType || null,
      });
      await refreshUser();
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.message || "Update failed");
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (!pw.oldPassword || !pw.newPassword) {
      toast.error("Both passwords are required");
      return;
    }
    if (pw.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    if (pw.newPassword !== pw.confirmPassword) {
      toast.error("Password confirmation does not match");
      return;
    }
    setSavingPw(true);
    try {
      await api.post("/auth/change-password", {
        oldPassword: pw.oldPassword,
        newPassword: pw.newPassword,
      });
      toast.success("Password updated");
      setPw({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err.message || "Update failed");
    } finally {
      setSavingPw(false);
    }
  };

  const inputCls =
    "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100";

  return (
    <div className="mx-auto max-w-3xl">
      <h2 className="text-2xl font-bold text-slate-800">Settings</h2>
      <p className="mt-1 text-sm text-slate-500">
        Manage your account profile and password.
      </p>

      {/* Profile */}
      <form
        onSubmit={saveProfile}
        className="mt-6 rounded-xl border border-slate-100 bg-white p-5 shadow-sm"
      >
        <h3 className="text-base font-semibold text-slate-700">Profile</h3>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-slate-600">Email (read-only)</label>
            <input value={user?.email || ""} readOnly className={`${inputCls} bg-slate-50`} />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Role (read-only)</label>
            <input value={user?.role || ""} readOnly className={`${inputCls} bg-slate-50`} />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Name</label>
            <input
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Organization</label>
            <input
              value={profile.organization}
              onChange={(e) =>
                setProfile({ ...profile, organization: e.target.value })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Blood type</label>
            <select
              value={profile.bloodType}
              onChange={(e) => setProfile({ ...profile, bloodType: e.target.value })}
              className={inputCls}
            >
              <option value="">—</option>
              {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5">
          <button
            type="submit"
            disabled={savingProfile}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {savingProfile ? "Saving..." : "Save profile"}
          </button>
        </div>
      </form>

      {/* Password */}
      <form
        onSubmit={changePassword}
        className="mt-6 rounded-xl border border-slate-100 bg-white p-5 shadow-sm"
      >
        <h3 className="text-base font-semibold text-slate-700">Change password</h3>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div>
            <label className="text-xs font-medium text-slate-600">Current password</label>
            <input
              type="password"
              autoComplete="current-password"
              value={pw.oldPassword}
              onChange={(e) => setPw({ ...pw, oldPassword: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">New password</label>
            <input
              type="password"
              autoComplete="new-password"
              value={pw.newPassword}
              onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Confirm new password</label>
            <input
              type="password"
              autoComplete="new-password"
              value={pw.confirmPassword}
              onChange={(e) => setPw({ ...pw, confirmPassword: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>

        <div className="mt-5">
          <button
            type="submit"
            disabled={savingPw}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {savingPw ? "Updating..." : "Change password"}
          </button>
        </div>
      </form>
    </div>
  );
}
