import { Link, Outlet } from "react-router-dom";

export default function DashboardLayout() {
  return (
    <div style={styles.container}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <h2 style={styles.logo}>BloodBank</h2>

        <Link to="/dashboard" style={styles.link}>🏠 Dashboard</Link>
        <Link to="/donors" style={styles.link}>🩸 Donors</Link>
        <Link to="/stock" style={styles.link}>📦 Blood Stock</Link>
        <Link to="/requests" style={styles.link}>📨 Requests</Link>
        <Link to="/settings" style={styles.link}>⚙️ Settings</Link>
      </div>

      {/* Main area */}
      <div style={styles.main}>
        <div style={styles.header}>Admin Panel</div>

        <div style={styles.content}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    height: "100vh",
  },
  sidebar: {
    width: "220px",
    background: "#1b2430",
    color: "white",
    display: "flex",
    flexDirection: "column",
    padding: "20px",
    gap: "15px",
  },
  logo: {
    fontSize: "22px",
    fontWeight: "bold",
    marginBottom: "20px",
  },
  link: {
    color: "#dcdcdc",
    textDecoration: "none",
    fontSize: "18px",
  },
  main: {
    flex: 1,
    background: "#f5f6fa",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    background: "white",
    padding: "15px",
    fontSize: "20px",
    borderBottom: "1px solid #ddd",
  },
  content: {
    padding: "20px",
    overflowY: "auto",
  },
};
