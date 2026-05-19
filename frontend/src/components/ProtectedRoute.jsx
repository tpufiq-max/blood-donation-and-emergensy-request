import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Spinner from "./Spinner";

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  if (roles && roles.length && !roles.includes(user.role)) {
    return (
      <div className="flex h-screen items-center justify-center text-slate-600">
        <div className="rounded-lg bg-white p-8 shadow">
          <h2 className="text-lg font-semibold">Access denied</h2>
          <p className="mt-1 text-sm">You don&apos;t have permission to view this page.</p>
        </div>
      </div>
    );
  }

  return children;
}
