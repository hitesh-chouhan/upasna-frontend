import React, { useState, useEffect } from "react";
import "./Dashboard.css";
import {
  Users,
  ShoppingCart,
  Package,
  IndianRupee,
  Clock,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import dashboardApi from "../api/dashboardApi";

function formatTimeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);

  const intervals = {
    year: 31536000,
    month: 2592000,
    day: 86400,
    hour: 3600,
    minute: 60,
  };

  for (let key in intervals) {
    const interval = Math.floor(seconds / intervals[key]);
    if (interval > 1) return `${interval} ${key}s ago`;
    if (interval === 1) return `1 ${key} ago`;
  }

  return "just now";
}

export default function Dashboard() {
  const [selectedMonth, setSelectedMonth] = useState("all");

  const [summary, setSummary] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    activeProducts: 0,
  });

  const [ordersOverview, setOrdersOverview] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    avgOrderValue: 0,
  });

  const [productStats, setProductStats] = useState({
    totalProducts: 0,
    totalValue: 0,
    lowStock: 0,
    outOfStock: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [trendData, setTrendData] = useState([]);
  const [trendsLoading, setTrendsLoading] = useState(true);
  const [trendsError, setTrendsError] = useState("");

  const [activities, setActivities] = useState([]);

  // Fallback graph data (used only if API call fails)
  const fallbackMonthlyData = [
    { month: "Jan", orders: 0, revenue: 0 },
    { month: "Feb", orders: 0, revenue: 0 },
    { month: "Mar", orders: 0, revenue: 0 },
    { month: "Apr", orders: 0, revenue: 0 },
    { month: "May", orders: 0, revenue: 0 },
    { month: "Jun", orders: 0, revenue: 0 },
  ];

  const monthlyData =
    Array.isArray(trendData) && trendData.length > 0
      ? trendData.map((item) => ({
          month: item.month,
          orders: item.totalOrders ?? 0,
          revenue: item.totalRevenue ?? 0,
        }))
      : fallbackMonthlyData;

  // Calculate max values for scaling
  const maxOrders =
    monthlyData.length > 0 ? Math.max(...monthlyData.map((d) => d.orders)) : 0;
  const maxRevenue =
    monthlyData.length > 0 ? Math.max(...monthlyData.map((d) => d.revenue)) : 0;

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError("");
      setTrendsLoading(true);
      setTrendsError("");

      const now = new Date();
      const month = `${now.getFullYear()}-${String(
        now.getMonth() + 1
      ).padStart(2, "0")}`;

      try {
        const [
          summaryRes,
          ordersOverviewRes,
          productsRes,
          trendsRes,
          activityRes,
        ] = await Promise.all([
          dashboardApi.get("/admin/dashboard/summary"),
          dashboardApi.get("/admin/dashboard/orders-overview", { params: { month } }),
          dashboardApi.get("/admin/products/dashboard"),
          dashboardApi.get("/admin/dashboard/monthly-trends"),
          dashboardApi.get("/admin/dashboard/recent-activity"),
        ]);

        // Backend returns payload directly in res.json(...), so response.data is the payload
        const summaryData = summaryRes.data || {};
        setSummary({
          totalUsers: summaryData.totalUsers ?? 0,
          totalOrders: summaryData.totalOrders ?? 0,
          totalProducts: summaryData.totalProducts ?? 0,
          totalRevenue: summaryData.totalRevenue ?? 0,
          pendingOrders: summaryData.pendingOrders ?? 0,
          activeProducts: summaryData.activeProducts ?? 0,
        });

        const overviewData = ordersOverviewRes.data || {};
        setOrdersOverview({
          totalOrders: overviewData.totalOrders ?? 0,
          totalRevenue: overviewData.totalRevenue ?? 0,
          avgOrderValue: overviewData.avgOrderValue ?? 0,
        });

        const productData = productsRes.data || {};
        setProductStats({
          totalProducts: productData.totalProducts ?? 0,
          totalValue: productData.totalValue ?? 0,
          lowStock: productData.lowStock ?? 0,
          outOfStock: productData.outOfStock ?? 0,
        });

        const trendsData = Array.isArray(trendsRes.data) ? trendsRes.data : [];
        setTrendData(trendsData);

        const activityData = Array.isArray(activityRes.data?.activities)
          ? activityRes.data.activities
          : [];
        setActivities(activityData);
      } catch (err) {
        console.error("Dashboard API error:", err);
        setError("Failed to load dashboard data.");
        setTrendData([]);
        setTrendsError("Failed to load monthly trends.");
        setActivities([]);
      } finally {
        setLoading(false);
        setTrendsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="dashboard">
        <h1 className="dashboard-title">Dashboard</h1>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h1 className="dashboard-title">Dashboard</h1>

      {error && <p style={{ color: "red", marginBottom: 16 }}>{error}</p>}

      {/* Top Stats */}
      <div className="stats-grid">
        <StatCard icon={<Users />} title="Total Users" value={summary.totalUsers} />
        <StatCard icon={<ShoppingCart />} title="Total Orders" value={summary.totalOrders} />
        <StatCard icon={<Package />} title="Total Products" value={summary.totalProducts} />
        <StatCard
          icon={<IndianRupee />}
          title="Total Revenue"
          value={`₹${summary.totalRevenue.toLocaleString()}`}
        />
        <StatCard icon={<Clock />} title="Pending Orders" value={summary.pendingOrders} />
        <StatCard icon={<TrendingUp />} title="Active Products" value={summary.activeProducts} />
      </div>

      {/* Orders Overview Section with Graph */}
      <div className="orders-section">
        <div className="orders-header">
          <div>
            <h2>Orders Overview</h2>
            <p>Monthly performance summary</p>
          </div>

          <select 
            className="month-select"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            <option value="all">All Months</option>
            <option value="jan">January</option>
            <option value="feb">February</option>
            <option value="mar">March</option>
            <option value="apr">April</option>
            <option value="may">May</option>
            <option value="jun">June</option>
          </select>
        </div>

        <div className="orders-stats">
          <div className="order-box">
            <p>Total Orders</p>
            <h3>{ordersOverview.totalOrders}</h3>
            <span>↑ 12.3% from last month</span>
          </div>

          <div className="order-box">
            <p>Total Revenue</p>
            <h3>₹{ordersOverview.totalRevenue.toLocaleString()}</h3>
            <span>↑ 8.7% from last month</span>
          </div>

          <div className="order-box">
            <p>Avg. Order Value</p>
            <h3>₹{ordersOverview.avgOrderValue.toLocaleString()}</h3>
            <span>↓ 2.1% from last month</span>
          </div>
        </div>

        {/* Graph Section */}
        <div className="chart-container">
          <div className="chart-title">
            <BarChart3 size={20} color="#F7C948" />
            Monthly Trends
            <span>Last 6 months</span>
          </div>

          <div className="bar-chart">
            {trendsLoading ? (
              <span>Loading monthly trends...</span>
            ) : (
              monthlyData.map((data, index) => {
                const barHeight =
                  maxOrders > 0 ? (data.orders / maxOrders) * 180 : 0;
                return (
                  <div key={index} className="bar-wrapper">
                    <div
                      className="bar"
                      style={{ height: `${Math.max(barHeight, 20)}px` }}
                    >
                      <span className="bar-value">{data.orders} orders</span>
                    </div>
                    <span className="bar-label">{data.month}</span>
                  </div>
                );
              })
            )}
          </div>

          <div className="chart-legend">
            <div className="legend-item">
              <span className="legend-color"></span>
              Order Volume
            </div>
            <div className="legend-item">
              <span className="legend-color total"></span>
              Revenue: ₹
              {monthlyData
                .reduce((sum, d) => sum + d.revenue, 0)
                .toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="recent-activity">
        <h3>Recent Activity</h3>
        <div className="activity-list">
          {activities.length === 0 ? (
            <div className="activity-item">
              <div className="activity-content">
                <div className="activity-title">No recent activity</div>
                <div className="activity-time">—</div>
              </div>
            </div>
          ) : (
            activities.map((activity, index) => (
              <div
                key={`${activity.type}-${activity.createdAt}-${index}`}
                className="activity-item"
              >
                <div className="activity-dot"></div>
                <div className="activity-content">
                  <div className="activity-title">{activity.message}</div>
                  <div className="activity-time">
                    {formatTimeAgo(activity.createdAt)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

const StatCard = ({ icon, title, value }) => (
  <div className="stat-card">
    <div className="stat-icon">{icon}</div>
    <div className="stat-info">
      <p>{title}</p>
      <h3>{value}</h3>
    </div>
  </div>
);