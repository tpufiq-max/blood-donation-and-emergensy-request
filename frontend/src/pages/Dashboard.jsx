import { useEffect, useState } from "react";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import toast from "react-hot-toast";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

import { api } from "../lib/api";
import StatCard from "../components/StatCard";
import Spinner from "../components/Spinner";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Dashboard() {
  const [overview, setOverview] = useState(null);
  const [perDay, setPerDay] = useState([]);
  const [stockByGroup, setStockByGroup] = useState([]);
  const [breakdown, setBreakdown] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/stats/overview"),
      api.get("/stats/requests-per-day"),
      api.get("/stats/stock-by-group"),
      api.get("/stats/request-status-breakdown"),
    ])
      .then(([o, pd, sbg, br]) => {
        setOverview(o);
        setPerDay(pd);
        setStockByGroup(sbg);
        setBreakdown(br);
      })
      .catch((err) => toast.error(err.message || "Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const lineData = {
    labels: perDay.map((d) => d._id.slice(5)),
    datasets: [
      {
        label: "Requests",
        data: perDay.map((d) => d.count),
        borderColor: "#e11d48",
        backgroundColor: "rgba(225,29,72,0.12)",
        fill: true,
        tension: 0.35,
        pointRadius: 3,
      },
    ],
  };

  const barData = {
    labels: stockByGroup.map((s) => s.bloodGroup),
    datasets: [
      {
        label: "Units",
        data: stockByGroup.map((s) => s.availableUnits),
        backgroundColor: stockByGroup.map((s) =>
          s.isLow ? "#e11d48" : "#0ea5e9"
        ),
        borderRadius: 6,
      },
    ],
  };

  const STATUS_COLORS = {
    Pending: "#f59e0b",
    Approved: "#10b981",
    Rejected: "#ef4444",
    Fulfilled: "#0ea5e9",
    Cancelled: "#94a3b8",
  };
  const doughnutData = {
    labels: breakdown.map((b) => b.status),
    datasets: [
      {
        data: breakdown.map((b) => b.count),
        backgroundColor: breakdown.map((b) => STATUS_COLORS[b.status] || "#94a3b8"),
        borderWidth: 0,
      },
    ],
  };

  const chartOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, ticks: { precision: 0 } },
    },
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Dashboard</h2>
        <p className="mt-1 text-sm text-slate-500">
          Overview of inventory, requests and donor activity.
        </p>
      </div>

      {/* Critical alert banner */}
      {overview?.criticalPending > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
          <span className="text-2xl" aria-hidden>🚨</span>
          <div className="text-sm text-rose-800">
            <div className="font-semibold">
              {overview.criticalPending} CRITICAL request
              {overview.criticalPending > 1 ? "s" : ""} pending
            </div>
            <div className="text-rose-700">
              Open the Requests page to triage immediately.
            </div>
          </div>
        </div>
      )}

      {overview?.lowStockCount > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <span className="text-2xl" aria-hidden>⚠️</span>
          <div className="text-sm text-amber-800">
            <div className="font-semibold">
              {overview.lowStockCount} blood group
              {overview.lowStockCount > 1 ? "s are" : " is"} low on stock
            </div>
            <div className="text-amber-700">
              Replenish from approved donors as soon as possible.
            </div>
          </div>
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Total units" value={overview?.totalUnits} accent="rose" icon="🩸" />
        <StatCard label="Donors" value={overview?.totalDonors} accent="indigo" icon="👥" hint={`${overview?.approvedDonors ?? 0} approved`} />
        <StatCard label="Requests" value={overview?.totalRequests} accent="sky" icon="📨" />
        <StatCard label="Pending" value={overview?.pending} accent="amber" icon="⏳" />
        <StatCard label="Approved" value={overview?.approved} accent="emerald" icon="✓" />
        <StatCard label="Rejected" value={overview?.rejected} accent="slate" icon="✕" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm lg:col-span-2">
          <h3 className="text-base font-semibold text-slate-700">Requests — last 14 days</h3>
          <div className="mt-2 h-64">
            <Line data={lineData} options={chartOpts} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <h3 className="text-base font-semibold text-slate-700">Request status</h3>
          {breakdown.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              No data yet
            </div>
          ) : (
            <div className="mt-2 h-64">
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: "bottom" } },
                }}
              />
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
        <h3 className="text-base font-semibold text-slate-700">Stock by blood group</h3>
        <div className="mt-2 h-64">
          {stockByGroup.length > 0 ? (
            <Bar data={barData} options={chartOpts} />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              No stock entries yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
