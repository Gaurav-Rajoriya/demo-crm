"use client";

import { useEffect, useState } from "react";
import Layout from "@/app/components/Layout";
import { getAllVisits } from "@/services/visitService";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie,
  Cell, Legend, LineChart, Line
} from "recharts";

const TABS = ["Overview", "Salesmen", "Products", "Categories", "Timeline"];

export default function AdminReportsPage() {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Overview");
  const [period, setPeriod] = useState("month");

  useEffect(() => {
    const fetchData = async () => {
      const data = await getAllVisits();
      setVisits(data);
      setLoading(false);
    };
    fetchData();
  }, []);

  // Filter by period
  const filteredVisits = visits.filter(v => {
    if (period === "all") return true;
    if (!v.createdAt) return false;
    const parts = v.createdAt.split("/");
    const visitDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
    const now = new Date();
    if (period === "week") {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return visitDate >= weekAgo;
    }
    if (period === "month") {
      return visitDate.getMonth() === now.getMonth() &&
        visitDate.getFullYear() === now.getFullYear();
    }
    if (period === "year") {
      return visitDate.getFullYear() === now.getFullYear();
    }
    return true;
  });

  const stats = {
    total: filteredVisits.length,
    visited: filteredVisits.filter(v => v.status === "visited").length,
    interested: filteredVisits.filter(v => v.status === "interested").length,
    not_interested: filteredVisits.filter(v => v.status === "not_interested").length,
    follow_up: filteredVisits.filter(v => v.status === "follow_up").length,
  };

  // Salesman wise data
  const salesmanMap = {};
  filteredVisits.forEach(v => {
    const email = v.salesmanEmail || "Unknown";
    if (!salesmanMap[email]) {
      salesmanMap[email] = { name: email, total: 0, visited: 0, interested: 0, follow_up: 0 };
    }
    salesmanMap[email].total++;
    if (v.status === "visited") salesmanMap[email].visited++;
    if (v.status === "interested") salesmanMap[email].interested++;
    if (v.status === "follow_up") salesmanMap[email].follow_up++;
  });
  const salesmanData = Object.values(salesmanMap);

  // Product data
  const productMap = {};
  filteredVisits.forEach(v => {
    (v.products || []).forEach(p => {
      productMap[p] = (productMap[p] || 0) + 1;
    });
  });
  const productData = Object.entries(productMap).map(([name, count]) => ({ name, count }));

  // Category data
  const categoryMap = {};
  filteredVisits.forEach(v => {
    if (v.category) categoryMap[v.category] = (categoryMap[v.category] || 0) + 1;
  });
  const categoryData = Object.entries(categoryMap).map(([name, count]) => ({ name, count }));

  // Pie data
  const pieData = [
    { name: "Visited", value: stats.visited, color: "#22c55e" },
    { name: "Interested", value: stats.interested, color: "#f97316" },
    { name: "Not Interested", value: stats.not_interested, color: "#ef4444" },
    { name: "Follow Up", value: stats.follow_up, color: "#3b82f6" },
  ].filter(d => d.value > 0);

  // Timeline
  const timelineMap = {};
  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
    timelineMap[key] = 0;
  }
  filteredVisits.forEach(v => {
    if (v.createdAt) {
      const parts = v.createdAt.split("/");
      const d = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
      const key = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
      if (timelineMap[key] !== undefined) timelineMap[key]++;
    }
  });
  const timelineData = Object.entries(timelineMap).map(([date, count]) => ({ date, count }));

  return (
    <Layout>
      <div className="p-4 sm:p-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">📈 Reports</h1>
            <p className="text-gray-500 text-sm">Complete sales performance overview</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {["week", "month", "year", "all"].map(p => (
              <button key={p} onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition
                  ${period === p
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-600 border-gray-300"}`}>
                {p === "week" ? "This Week" :
                  p === "month" ? "This Month" :
                  p === "year" ? "This Year" : "All Time"}
              </button>
            ))}
          </div>
        </div>

        {loading && (
          <div className="flex justify-center mt-20">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {!loading && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <div className="bg-white rounded-2xl shadow p-4 text-center">
                <p className="text-2xl sm:text-3xl font-bold text-blue-600">{stats.total}</p>
                <p className="text-gray-500 text-xs mt-1">Total Visits</p>
              </div>
              <div className="bg-white rounded-2xl shadow p-4 text-center">
                <p className="text-2xl sm:text-3xl font-bold text-green-600">{stats.visited}</p>
                <p className="text-gray-500 text-xs mt-1">Visited</p>
              </div>
              <div className="bg-white rounded-2xl shadow p-4 text-center">
                <p className="text-2xl sm:text-3xl font-bold text-orange-500">{stats.interested}</p>
                <p className="text-gray-500 text-xs mt-1">Interested</p>
              </div>
              <div className="bg-white rounded-2xl shadow p-4 text-center">
                <p className="text-2xl sm:text-3xl font-bold text-purple-600">
                  {Object.keys(salesmanMap).length}
                </p>
                <p className="text-gray-500 text-xs mt-1">Active Salesmen</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b overflow-x-auto">
              {TABS.map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-sm font-medium border-b-2 transition whitespace-nowrap
                    ${activeTab === tab
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-500"}`}>
                  {tab}
                </button>
              ))}
            </div>

            {/* Overview */}
            {activeTab === "Overview" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl shadow p-5">
                  <h3 className="font-bold text-gray-700 mb-4">Visit Status Distribution</h3>
                  {pieData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%"
                          outerRadius={80} dataKey="value"
                          label={({ name, value }) => `${name}: ${value}`}>
                          {pieData.map((entry, i) => (
                            <Cell key={i} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="text-center py-10 text-gray-400">No data available</div>
                  )}
                </div>

                <div className="bg-white rounded-2xl shadow p-5">
                  <h3 className="font-bold text-gray-700 mb-4">Status Breakdown</h3>
                  {[
                    { key: "visited", label: "Visited", color: "#22c55e" },
                    { key: "interested", label: "Interested", color: "#f97316" },
                    { key: "not_interested", label: "Not Interested", color: "#ef4444" },
                    { key: "follow_up", label: "Follow Up", color: "#3b82f6" },
                  ].map(item => (
                    <div key={item.key} className="mb-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">{item.label}</span>
                        <span className="font-bold">{stats[item.key]} / {stats.total}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2.5">
                        <div className="h-2.5 rounded-full"
                          style={{
                            width: stats.total > 0
                              ? `${(stats[item.key] / stats.total) * 100}%`
                              : "0%",
                            backgroundColor: item.color
                          }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Salesmen Tab */}
            {activeTab === "Salesmen" && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl shadow p-5">
                  <h3 className="font-bold text-gray-700 mb-4">Salesman Performance</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={salesmanData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name"
                        tick={{ fontSize: 10 }}
                        tickFormatter={v => v.split("@")[0]} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip
                        labelFormatter={v => v.split("@")[0]} />
                      <Bar dataKey="visited" fill="#22c55e" radius={[4, 4, 0, 0]} name="Visited" />
                      <Bar dataKey="interested" fill="#f97316" radius={[4, 4, 0, 0]} name="Interested" />
                      <Bar dataKey="follow_up" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Follow Up" />
                      <Legend />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Salesman Table */}
                <div className="bg-white rounded-2xl shadow overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
                      <tr>
                        <th className="px-4 py-3 text-left">Salesman</th>
                        <th className="px-4 py-3 text-center">Total</th>
                        <th className="px-4 py-3 text-center">Visited</th>
                        <th className="px-4 py-3 text-center">Interested</th>
                        <th className="px-4 py-3 text-center">Follow Up</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {salesmanData.map((s, i) => (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium text-gray-700">
                            {s.name.split("@")[0]}
                          </td>
                          <td className="px-4 py-3 text-center font-bold text-blue-600">
                            {s.total}
                          </td>
                          <td className="px-4 py-3 text-center text-green-600">{s.visited}</td>
                          <td className="px-4 py-3 text-center text-orange-500">{s.interested}</td>
                          <td className="px-4 py-3 text-center text-blue-500">{s.follow_up}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Products Tab */}
            {activeTab === "Products" && (
              <div className="bg-white rounded-2xl shadow p-5">
                <h3 className="font-bold text-gray-700 mb-4">Product Wise Visits</h3>
                {productData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={productData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-10 text-gray-400">No data</div>
                )}
              </div>
            )}

            {/* Categories Tab */}
            {activeTab === "Categories" && (
              <div className="bg-white rounded-2xl shadow p-5">
                <h3 className="font-bold text-gray-700 mb-4">Category Wise Visits</h3>
                {categoryData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={categoryData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#22c55e" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-10 text-gray-400">No data</div>
                )}
              </div>
            )}

            {/* Timeline Tab */}
            {activeTab === "Timeline" && (
              <div className="bg-white rounded-2xl shadow p-5">
                <h3 className="font-bold text-gray-700 mb-4">Daily Visits — Last 14 Days</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={timelineData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                    <Tooltip />
                    <Line type="monotone" dataKey="count"
                      stroke="#3b82f6" strokeWidth={2}
                      dot={{ fill: "#3b82f6" }} name="Visits" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}