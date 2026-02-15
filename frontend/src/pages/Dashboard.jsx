import { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import toast from "react-hot-toast";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);

    Promise.all([
      fetch("http://localhost:5000/api/stats/overview").then(r => r.json()),
      fetch("http://localhost:5000/api/stats/requests-per-day").then(r => r.json())
    ])
      .then(([overview, perDay]) => {
        setStats(overview);

        const labels = perDay.map(d => d._id);
        const dataSet = perDay.map(d => d.count);

        setChartData({
          labels,
          datasets: [
            {
              label: "Requests per day",
              data: dataSet,
              borderColor: "#0b5ed7",
              fill: false,
              tension: 0.2
            }
          ]
        });
      })
      .catch(err => {
        console.error(err);
        toast.error("Failed to load dashboard");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2>Dashboard</h2>

      {loading && <p>Loading...</p>}

      {stats && (
        <>
          <div style={{ display: "flex", gap: 20, marginTop: 12 }}>
            <div style={card}>
              <h4>Total Requests</h4>
              <div style={big}>{stats.totalRequests}</div>
            </div>

            <div style={card}>
              <h4>Total Donors</h4>
              <div style={big}>{stats.totalDonors}</div>
            </div>

            <div style={card}>
              <h4>Total Stock</h4>
              <div style={big}>{stats.totalStock}</div>
            </div>

            <div style={card}>
              <h4>Approved</h4>
              <div style={big}>{stats.approved}</div>
            </div>

            <div style={card}>
              <h4>Pending</h4>
              <div style={big}>{stats.pending}</div>
            </div>
          </div>

          <div style={{ marginTop: 24 }}>
            <h4>Requests (Last 14 Days)</h4>
            {chartData ? <Line data={chartData} /> : <p>No chart data</p>}
          </div>
        </>
      )}
    </div>
  );
}

const card = {
  background: "#fff",
  padding: 12,
  borderRadius: 8,
  boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
  minWidth: 150
};

const big = { fontSize: 28, fontWeight: 700, marginTop: 6 };
