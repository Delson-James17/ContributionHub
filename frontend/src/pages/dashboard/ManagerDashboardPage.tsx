import { useEffect, useState, useCallback } from "react";
import { dashboardApi } from "../../api/dashboardApi";
import type { ManagerDashboardData, MonthlyContributionRow } from "../../api/dashboardApi";
import { Link } from "react-router-dom";

// 🎨 Recharts
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const COLORS = ["#2ECC71", "#3498DB", "#F1C40F", "#E74C3C"];

const ManagerDashboardPage = () => {
  const [stats, setStats] = useState<ManagerDashboardData | null>(null);
  const [monthly, setMonthly] = useState<MonthlyContributionRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try {
      const res = await dashboardApi.getManagerStats();
      setStats(res.data);

      const monthlyRes = await dashboardApi.getMonthlyContributions();
      setMonthly(monthlyRes.data || []);
    } catch (err) {
      console.error("Dashboard error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading) return <p className="text-center mt-5 text-white">Loading...</p>;
  if (!stats) return <p className="text-center mt-5 text-danger">Failed to load data.</p>;

  const totalMonthly = monthly.reduce(
    (sum, row) => sum + (row.total_amount ?? 0),
    0
  );

  // Format month like "November 2025"
  const formatMonth = (monthStr: string): string => {
    const [year, month] = monthStr.split("-");
    return new Date(Number(year), Number(month) - 1).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  };

  // Pie chart data
  const projectPieData = [
    { name: "Active", value: stats.activeProjects ?? 0 },
    { name: "Completed", value: stats.completedProjects ?? 0 },
    { name: "Pending Approval", value: stats.pendingApprovals ?? 0 },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "40px 20px",
        background: "linear-gradient(135deg, #0A2540, #1D4350, #4EA5D9)",
        color: "white",
      }}
    >
      <div className="container">
        <h2 className="fw-bold mb-4" style={{ letterSpacing: "1px" }}>
          Manager Dashboard
        </h2>

        {/* STATS CARDS */}
        <div className="row g-4 mb-4">
          {[
            { label: "Total Projects", value: stats.totalProjects ?? 0, color: "#4EA5D9" },
            { label: "Pending Approvals", value: stats.pendingApprovals ?? 0, color: "#F1C40F" },
            { label: "Active Projects", value: stats.activeProjects ?? 0, color: "#3498DB" },
            { label: "Completed Projects", value: stats.completedProjects ?? 0, color: "#2ECC71" },
            {
              label: "Total Monthly Contribution (₱)",
              value: totalMonthly.toLocaleString(),
              color: "#FFFFFF",
            },
          ].map((c, i) => (
            <div className="col-md-4" key={i}>
              <div
                className="p-4 shadow-lg"
                style={{
                  background: "rgba(255,255,255,0.15)",
                  borderRadius: "18px",
                  backdropFilter: "blur(8px)",
                  transition: "0.3s",
                }}
              >
                <h6 className="fw-bold" style={{ color: c.color }}>
                  {c.label}
                </h6>
                <p className="display-5 fw-bold">{c.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* CHARTS SECTION */}
        <div className="row g-4">

          {/* 📊 Monthly Contributions Bar Chart */}
          <div className="col-md-8">
            <div
              className="p-4 shadow-lg"
              style={{
                background: "rgba(255,255,255,0.15)",
                borderRadius: "18px",
                backdropFilter: "blur(10px)",
              }}
            >
              <h5 className="fw-bold mb-3">Monthly Contributions</h5>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthly.map(m => ({
                  month: formatMonth(m.month),
                  total: m.total_amount,
                }))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" stroke="#fff" />
                  <YAxis stroke="#fff" />
                  <Tooltip />
                  <Bar dataKey="total" fill="#4EA5D9" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 🧁 Project Status Pie Chart */}
          <div className="col-md-4">
            <div
              className="p-4 shadow-lg"
              style={{
                background: "rgba(255,255,255,0.15)",
                borderRadius: "18px",
                backdropFilter: "blur(10px)",
              }}
            >
              <h5 className="fw-bold mb-3">Project Status Overview</h5>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={projectPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                   {projectPieData.map((entry, index) => (
                      <Cell
                        key={index}
                        fill={COLORS[index % COLORS.length]}
                        name={`${entry.name} (${entry.value})`}
                      />
                    ))}
                    
                  </Pie>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="mt-5 d-flex gap-3">
          <Link
            to="/projects/create"
            className="btn btn-lg"
            style={{
              background: "#4EA5D9",
              color: "white",
              borderRadius: "12px",
              fontWeight: 600,
              padding: "12px 20px",
            }}
          >
            + Create New Project
          </Link>

          <Link
            to="/projects"
            className="btn btn-lg btn-outline-light"
            style={{
              borderRadius: "12px",
              fontWeight: 600,
              padding: "12px 20px",
            }}
          >
            View All Projects
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ManagerDashboardPage;
