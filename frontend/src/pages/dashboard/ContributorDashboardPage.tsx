import { useEffect, useState, useCallback } from "react";
import { dashboardApi } from "../../api/dashboardApi";
import type {
  ContributorDashboardData,
  MonthlyContributionRow
} from "../../api/dashboardApi";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// Convert "2025-11" → "November 2025"
const formatMonth = (monthStr: string): string => {
  if (!monthStr) return "";
  const [year, month] = monthStr.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);

  return date.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });
};

// Colors for Pie Chart (Top Contributors)
const PIE_COLORS = ["#4EA5D9", "#6FC3F7", "#00C49F", "#FFBB28", "#FF8042"];

const ContributorDashboardPage = () => {
  const [stats, setStats] = useState<ContributorDashboardData | null>(null);
  const [monthly, setMonthly] = useState<MonthlyContributionRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try {
      const res = await dashboardApi.getContributorStats();
      setStats(res.data);

      const m = await dashboardApi.getMonthlyContributions();
      setMonthly(m.data);
    } catch (err) {
      console.error("Dashboard error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading || !stats)
    return <p className="text-center mt-5 text-white">Loading...</p>;

  const totalMonthlyContributions = monthly.reduce(
    (sum, row) => sum + (row.total_amount || 0),
    0
  );

  // Prepare chart data
  const monthlyChartData = monthly.map((m) => ({
    name: formatMonth(m.month),
    total: m.total_amount,
  }));

  const rankingChartData = stats.ranking.map((r) => ({
    name: r.name,
    value: r.total,
  }));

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
          Contributor Dashboard
        </h2>

        {/* Stats Cards */}
        <div className="row g-4">

          {/* Total Contributions */}
          <div className="col-md-6">
            <div className="p-4 shadow-lg" style={cardStyle}>
              <h6 className="fw-bold text-info">My Total Contributions</h6>
              <p className="display-5 fw-bold">
                ₱{stats.my_total_contribution.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Monthly Contribution */}
          <div className="col-md-6">
            <div className="p-4 shadow-lg" style={cardStyle}>
              <h6 className="fw-bold text-success">Monthly Contribution</h6>
              <p className="display-5 fw-bold">
                ₱{totalMonthlyContributions.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Monthly Chart */}
        <div className="mt-5">
          <h4 className="fw-bold mb-3">Monthly Contribution Chart</h4>

          <div style={chartBoxStyle}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyChartData}>
                <XAxis dataKey="name" stroke="#fff" />
                <YAxis stroke="#fff" />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1D4350", color: "#fff" }}
                />
                <Bar dataKey="total" fill="#4EA5D9" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Ranking */}
        <div className="mt-5">
          <h4 className="fw-bold mb-3">Top Contributors</h4>

          <div className="row">
            {/* Pie Chart */}
            <div className="col-md-6">
              <div style={chartBoxStyle}>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={rankingChartData}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={120}
                      label
                    >
                      {rankingChartData.map((_, index) => (
                        <Cell
                          key={index}
                          fill={PIE_COLORS[index % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Ranking List */}
            <div className="col-md-6">
              <div className="p-4 shadow-lg" style={listCardStyle}>
                {stats.ranking.map((r, i) => (
                  <div
                    key={i}
                    className="d-flex justify-content-between py-2 px-3 mb-2"
                    style={{
                      background: "rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                    }}
                  >
                    <strong>{i + 1}. {r.name}</strong>
                    <span>₱{r.total.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

const cardStyle: React.CSSProperties = {
  background: "rgba(255,255,255,0.15)",
  borderRadius: "18px",
  backdropFilter: "blur(10px)",
};

const chartBoxStyle: React.CSSProperties = {
  background: "rgba(255,255,255,0.12)",
  borderRadius: "16px",
  padding: "20px",
  backdropFilter: "blur(8px)",
};

const listCardStyle: React.CSSProperties = {
  background: "rgba(255,255,255,0.12)",
  borderRadius: "16px",
  backdropFilter: "blur(8px)",
};

export default ContributorDashboardPage;
