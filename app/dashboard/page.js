"use client";

import { useEffect, useState } from "react";
import Layout from "@/app/components/Layout";
import { getAllVisitsAdmin, getAllSalesmen, getAllLocations, getStock, saveStock } from "@/services/adminService";
import dynamic from "next/dynamic";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts";

const SalesmenMap = dynamic(() => import("@/app/components/SalesmenMap"), {
  ssr: false,
  loading: () => (
    <div className="h-64 flex items-center justify-center bg-gray-100 rounded-2xl">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  ),
});

const TABS = ["Overview", "Salesmen", "Clients", "Stock", "Live Photos"];

const STOCK_PRODUCTS = [
  { key: "italian_marble", label: "Italian Marble", unit: "sq ft" },
  { key: "granite", label: "Granite", unit: "sq ft" },
  { key: "onyx", label: "Onyx", unit: "sq ft" },
  { key: "ceramic_tiles", label: "Ceramic Tiles", unit: "boxes" },
];

export default function DashboardPage() {
  const [visits, setVisits] = useState([]);
  const [salesmen, setSalesmen] = useState([]);
  const [locations, setLocations] = useState([]);
  const [stock, setStock] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Overview");
  const [editingStock, setEditingStock] = useState(false);
  const [stockForm, setStockForm] = useState({});
  const [clientFilter, setClientFilter] = useState({ salesman: "all", city: "all", status: "all" });
  const [selectedSalesman, setSelectedSalesman] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [v, s, l, st] = await Promise.all([
      getAllVisitsAdmin(),
      getAllSalesmen(),
      getAllLocations(),
      getStock(),
    ]);
    setVisits(v);
    setSalesmen(s);
    setLocations(l);
    if (st) {
      setStock(st);
      setStockForm(st);
    }
    setLoading(false);
  };

  // Stats
  const stats = {
    totalVisits: visits.length,
    totalClients: [...new Set(visits.map(v => v.prospectName).filter(Boolean))].length,
    activeSalesmen: salesmen.length,
    onlineSalesmen: locations.filter(l => l.isOnline).length,
    interested: visits.filter(v => v.status === "interested").length,
    followUps: visits.filter(v => v.status === "follow_up").length,
    todayVisits: visits.filter(v => {
      if (!v.createdAt) return false;
      const parts = v.createdAt.split("/");
      const d = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
      const today = new Date();
      return d.toDateString() === today.toDateString();
    }).length,
  };

  // Salesman wise stats
  const salesmanStats = salesmen.map(s => {
    const sv = visits.filter(v => v.salesmanId === s.id);
    const location = locations.find(l => l.id === s.id);
    return {
      ...s,
      totalVisits: sv.length,
      interested: sv.filter(v => v.status === "interested").length,
      followUps: sv.filter(v => v.status === "follow_up").length,
      isOnline: location?.isOnline || false,
      lastSeen: location?.updatedAt
        ? new Date(location.updatedAt).toLocaleTimeString("en-IN")
        : "Never",
      lat: location?.lat,
      lng: location?.lng,
    };
  });

  // Chart data
  const salesmanChartData = salesmanStats.map(s => ({
    name: s.email?.split("@")[0] || s.name,
    visits: s.totalVisits,
    interested: s.interested,
  }));

  const pieData = [
    { name: "Visited", value: visits.filter(v => v.status === "visited").length, color: "#22c55e" },
    { name: "Interested", value: visits.filter(v => v.status === "interested").length, color: "#f97316" },
    { name: "Not Interested", value: visits.filter(v => v.status === "not_interested").length, color: "#ef4444" },
    { name: "Follow Up", value: visits.filter(v => v.status === "follow_up").length, color: "#3b82f6" },
  ].filter(d => d.value > 0);

  // Filtered clients
  const allCities = [...new Set(visits.map(v => v.prospectAddress).filter(Boolean))];
  const allSalesmenEmails = [...new Set(visits.map(v => v.salesmanEmail).filter(Boolean))];

  const filteredClients = visits.filter(v => {
    if (clientFilter.salesman !== "all" && v.salesmanEmail !== clientFilter.salesman) return false;
    if (clientFilter.status !== "all" && v.status !== clientFilter.status) return false;
    return true;
  });

  // Visit photos
  const visitPhotos = visits.filter(v => v.imageUrl);

  // Save stock
  const handleSaveStock = async () => {
    await saveStock(stockForm);
    setStock(stockForm);
    setEditingStock(false);
  };

  return (
    <Layout>
      <div className="p-4 sm:p-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">📊 Admin Dashboard</h1>
            <p className="text-gray-500 text-sm">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "long", year: "numeric",
                month: "long", day: "numeric"
              })}
            </p>
          </div>
          <button onClick={loadData}
            className="bg-blue-50 text-blue-600 border border-blue-200 px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-100 transition">
            🔄 Refresh
          </button>
        </div>

        {loading && (
          <div className="flex justify-center mt-20">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {!loading && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {[
                { label: "Total Visits", value: stats.totalVisits, color: "text-blue-600", bg: "bg-blue-50", icon: "📋" },
                { label: "Total Clients", value: stats.totalClients, color: "text-green-600", bg: "bg-green-50", icon: "👥" },
                { label: "Interested", value: stats.interested, color: "text-orange-500", bg: "bg-orange-50", icon: "🔥" },
                { label: "Follow Ups", value: stats.followUps, color: "text-purple-600", bg: "bg-purple-50", icon: "📅" },
                { label: "Today Visits", value: stats.todayVisits, color: "text-blue-600", bg: "bg-blue-50", icon: "📍" },
                { label: "Active Salesmen", value: stats.activeSalesmen, color: "text-green-600", bg: "bg-green-50", icon: "🧑‍💼" },
                { label: "Online Now", value: stats.onlineSalesmen, color: "text-emerald-600", bg: "bg-emerald-50", icon: "🟢" },
                { label: "Total Salesmen", value: salesmen.length, color: "text-gray-600", bg: "bg-gray-50", icon: "👤" },
              ].map((card, i) => (
                <div key={i} className={`${card.bg} rounded-2xl p-4 shadow-sm`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{card.icon}</span>
                    <p className="text-gray-500 text-xs">{card.label}</p>
                  </div>
                  <p className={`text-2xl sm:text-3xl font-bold ${card.color}`}>{card.value}</p>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-6 border-b overflow-x-auto">
              {TABS.map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-sm font-medium border-b-2 transition whitespace-nowrap
                    ${activeTab === tab
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"}`}>
                  {tab}
                </button>
              ))}
            </div>

            {/* TAB 1 — Overview */}
            {activeTab === "Overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                  {/* Pie Chart */}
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
                      <div className="text-center py-10 text-gray-400">No data yet</div>
                    )}
                  </div>

                  {/* Salesman Bar Chart */}
                  <div className="bg-white rounded-2xl shadow p-5">
                    <h3 className="font-bold text-gray-700 mb-4">Salesman Performance</h3>
                    {salesmanChartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={salesmanChartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 11 }} />
                          <Tooltip />
                          <Bar dataKey="visits" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Total Visits" />
                          <Bar dataKey="interested" fill="#f97316" radius={[4, 4, 0, 0]} name="Interested" />
                          <Legend />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-center py-10 text-gray-400">No data yet</div>
                    )}
                  </div>
                </div>

                {/* Recent Visits */}
                <div className="bg-white rounded-2xl shadow overflow-hidden">
                  <div className="px-5 py-4 border-b">
                    <h3 className="font-bold text-gray-700">Recent Visits</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                        <tr>
                          <th className="px-4 py-3 text-left">Client</th>
                          <th className="px-4 py-3 text-left">Category</th>
                          <th className="px-4 py-3 text-left">Products</th>
                          <th className="px-4 py-3 text-left">Salesman</th>
                          <th className="px-4 py-3 text-left">Status</th>
                          <th className="px-4 py-3 text-left">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {visits.slice(0, 10).map(visit => (
                          <tr key={visit.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <p className="font-medium text-gray-800">{visit.prospectName}</p>
                              <p className="text-gray-400 text-xs">{visit.companyName}</p>
                            </td>
                            <td className="px-4 py-3 capitalize text-gray-600 text-xs">
                              {visit.category}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-1">
                                {(visit.products || []).slice(0, 2).map(p => (
                                  <span key={p}
                                    className="bg-blue-50 text-blue-700 text-xs px-1.5 py-0.5 rounded">
                                    {p}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-gray-500 text-xs">
                              {visit.salesmanEmail?.split("@")[0]}
                            </td>
                            <td className="px-4 py-3">
                              <span className={`text-xs px-2 py-1 rounded-full font-medium
                                ${visit.status === "visited" ? "bg-green-100 text-green-700" :
                                visit.status === "interested" ? "bg-orange-100 text-orange-700" :
                                visit.status === "not_interested" ? "bg-red-100 text-red-700" :
                                "bg-blue-100 text-blue-700"}`}>
                                {visit.status?.replace("_", " ")}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-gray-400 text-xs">{visit.createdAt}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2 — Salesmen */}
            {activeTab === "Salesmen" && (
              <div className="space-y-6">

                {/* Live Map */}
                <div className="bg-white rounded-2xl shadow p-5">
                  <h3 className="font-bold text-gray-700 mb-4">
                    🗺️ Live Salesman Locations
                  </h3>
                  <div style={{ height: "350px" }}>
                    <SalesmenMap locations={locations} salesmen={salesmen} />
                  </div>
                </div>

                {/* Salesman Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {salesmanStats.map(s => (
                    <div key={s.id}
                      className="bg-white rounded-2xl shadow p-5 cursor-pointer hover:shadow-md transition"
                      onClick={() => setSelectedSalesman(
                        selectedSalesman?.id === s.id ? null : s
                      )}>

                      {/* Header */}
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-lg font-bold text-blue-600">
                              {(s.name || s.email || "?")[0].toUpperCase()}
                            </div>
                            <div>
                              <p className="font-bold text-gray-800 text-sm">
                                {s.name || s.email?.split("@")[0]}
                              </p>
                              <p className="text-gray-400 text-xs">{s.email}</p>
                            </div>
                          </div>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium
                          ${s.isOnline
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"}`}>
                          {s.isOnline ? "🟢 Online" : "⚫ Offline"}
                        </span>
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-3 gap-2 mb-3">
                        <div className="text-center bg-blue-50 rounded-xl p-2">
                          <p className="text-lg font-bold text-blue-600">{s.totalVisits}</p>
                          <p className="text-xs text-gray-500">Visits</p>
                        </div>
                        <div className="text-center bg-orange-50 rounded-xl p-2">
                          <p className="text-lg font-bold text-orange-500">{s.interested}</p>
                          <p className="text-xs text-gray-500">Interested</p>
                        </div>
                        <div className="text-center bg-purple-50 rounded-xl p-2">
                          <p className="text-lg font-bold text-purple-600">{s.followUps}</p>
                          <p className="text-xs text-gray-500">Follow Ups</p>
                        </div>
                      </div>

                      <p className="text-gray-400 text-xs">
                        Last seen: {s.lastSeen}
                      </p>

                      {/* Location Button */}
                      {s.lat && s.lng && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(
                              `https://www.google.com/maps?q=${s.lat},${s.lng}`,
                              "_blank"
                            );
                          }}
                          className="mt-3 w-full bg-blue-50 text-blue-600 border border-blue-200 text-xs px-3 py-2 rounded-xl font-medium hover:bg-blue-100 transition">
                          📍 View Exact Location
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Selected Salesman Detail */}
                {selectedSalesman && (
                  <div className="bg-white rounded-2xl shadow p-5">
                    <h3 className="font-bold text-gray-700 mb-4">
                      📋 {selectedSalesman.name || selectedSalesman.email?.split("@")[0]}'s Recent Visits
                    </h3>
                    <div className="space-y-3">
                      {visits
                        .filter(v => v.salesmanId === selectedSalesman.id)
                        .slice(0, 5)
                        .map(visit => (
                          <div key={visit.id}
                            className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                            <div>
                              <p className="font-medium text-gray-800 text-sm">{visit.prospectName}</p>
                              <p className="text-gray-400 text-xs">{visit.prospectAddress}</p>
                            </div>
                            <div className="text-right">
                              <span className={`text-xs px-2 py-1 rounded-full
                                ${visit.status === "interested"
                                  ? "bg-orange-100 text-orange-700"
                                  : "bg-green-100 text-green-700"}`}>
                                {visit.status?.replace("_", " ")}
                              </span>
                              <p className="text-gray-400 text-xs mt-1">{visit.createdAt}</p>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3 — Clients */}
            {activeTab === "Clients" && (
              <div className="space-y-4">

                {/* Filters */}
                <div className="bg-white rounded-2xl shadow p-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={clientFilter.salesman}
                      onChange={e => setClientFilter({ ...clientFilter, salesman: e.target.value })}
                      className="border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="all">All Salesmen</option>
                      {allSalesmenEmails.map(s => (
                        <option key={s} value={s}>{s.split("@")[0]}</option>
                      ))}
                    </select>
                    <select
                      value={clientFilter.status}
                      onChange={e => setClientFilter({ ...clientFilter, status: e.target.value })}
                      className="border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="all">All Status</option>
                      <option value="visited">Visited</option>
                      <option value="interested">Interested</option>
                      <option value="not_interested">Not Interested</option>
                      <option value="follow_up">Follow Up</option>
                    </select>
                    <div className="flex items-center text-sm text-gray-500">
                      Showing {filteredClients.length} clients
                    </div>
                  </div>
                </div>

                {/* Client Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredClients.map(visit => (
                    <div key={visit.id} className="bg-white rounded-2xl shadow p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-bold text-gray-800">{visit.prospectName}</h3>
                          <p className="text-gray-500 text-xs">{visit.companyName}</p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium
                          ${visit.status === "visited" ? "bg-green-100 text-green-700" :
                          visit.status === "interested" ? "bg-orange-100 text-orange-700" :
                          visit.status === "not_interested" ? "bg-red-100 text-red-700" :
                          "bg-blue-100 text-blue-700"}`}>
                          {visit.status?.replace("_", " ")}
                        </span>
                      </div>

                      <p className="text-gray-400 text-xs">📍 {visit.prospectAddress}</p>
                      <p className="text-gray-400 text-xs">📞 {visit.contactNo}</p>
                      <p className="text-gray-400 text-xs">
                        👤 {visit.salesmanEmail?.split("@")[0]}
                      </p>

                      <div className="flex flex-wrap gap-1 mt-2">
                        {(visit.products || []).map(p => (
                          <span key={p}
                            className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full">
                            {p}
                          </span>
                        ))}
                      </div>

                      {/* Projects */}
                      {visit.projects?.length > 0 && (
                        <div className="mt-2 pt-2 border-t">
                          <p className="text-xs text-gray-400 mb-1">
                            🏗️ {visit.projects.length} project(s)
                          </p>
                          {visit.projects.slice(0, 2).map((proj, i) => (
                            <p key={i} className="text-xs text-gray-600">
                              • {proj.name} — {proj.city} ({proj.status})
                            </p>
                          ))}
                        </div>
                      )}

                      {/* Action */}
                      <div className="flex gap-2 mt-3">
                        {visit.contactNo && (
                          <button
                            onClick={() => window.location.href = `tel:${visit.contactNo}`}
                            className="flex-1 bg-green-50 text-green-700 border border-green-200 text-xs py-1.5 rounded-lg font-medium hover:bg-green-100">
                            📞 Call
                          </button>
                        )}
                        {visit.prospectAddress && (
                          <button
                            onClick={() => window.open(
                              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(visit.prospectAddress)}`,
                              "_blank"
                            )}
                            className="flex-1 bg-blue-50 text-blue-700 border border-blue-200 text-xs py-1.5 rounded-lg font-medium hover:bg-blue-100">
                            📍 Map
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4 — Stock */}
            {activeTab === "Stock" && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl shadow p-5">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-gray-700 text-lg">🪨 Product Stock Management</h3>
                    <button
                      onClick={() => editingStock ? handleSaveStock() : setEditingStock(true)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition
                        ${editingStock
                          ? "bg-green-600 text-white hover:bg-green-700"
                          : "bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100"}`}>
                      {editingStock ? "💾 Save Stock" : "✏️ Edit Stock"}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {STOCK_PRODUCTS.map(product => (
                      <div key={product.key}
                        className="border border-gray-100 rounded-2xl p-5 bg-gray-50">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-bold text-gray-800">{product.label}</h4>
                            <p className="text-gray-400 text-xs">Unit: {product.unit}</p>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full font-medium
                            ${(stock[product.key]?.available || 0) > (stock[product.key]?.minimum || 100)
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"}`}>
                            {(stock[product.key]?.available || 0) > (stock[product.key]?.minimum || 100)
                              ? "✅ In Stock"
                              : "⚠️ Low Stock"}
                          </span>
                        </div>

                        {editingStock ? (
                          <div className="space-y-2">
                            <div>
                              <label className="text-xs text-gray-500 mb-1 block">
                                Total Stock ({product.unit})
                              </label>
                              <input
                                type="number"
                                value={stockForm[product.key]?.total || ""}
                                onChange={e => setStockForm({
                                  ...stockForm,
                                  [product.key]: {
                                    ...stockForm[product.key],
                                    total: parseInt(e.target.value) || 0
                                  }
                                })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
                            </div>
                            <div>
                              <label className="text-xs text-gray-500 mb-1 block">
                                Available Stock ({product.unit})
                              </label>
                              <input
                                type="number"
                                value={stockForm[product.key]?.available || ""}
                                onChange={e => setStockForm({
                                  ...stockForm,
                                  [product.key]: {
                                    ...stockForm[product.key],
                                    available: parseInt(e.target.value) || 0
                                  }
                                })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
                            </div>
                            <div>
                              <label className="text-xs text-gray-500 mb-1 block">
                                Minimum Alert Level
                              </label>
                              <input
                                type="number"
                                value={stockForm[product.key]?.minimum || ""}
                                onChange={e => setStockForm({
                                  ...stockForm,
                                  [product.key]: {
                                    ...stockForm[product.key],
                                    minimum: parseInt(e.target.value) || 0
                                  }
                                })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Total</span>
                              <span className="font-bold text-gray-800">
                                {stock[product.key]?.total || 0} {product.unit}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Available</span>
                              <span className="font-bold text-green-600">
                                {stock[product.key]?.available || 0} {product.unit}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Alert Level</span>
                              <span className="font-bold text-orange-500">
                                {stock[product.key]?.minimum || 0} {product.unit}
                              </span>
                            </div>

                            {/* Stock Bar */}
                            <div className="mt-2">
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className="h-2 rounded-full transition-all"
                                  style={{
                                    width: stock[product.key]?.total > 0
                                      ? `${Math.min((stock[product.key]?.available / stock[product.key]?.total) * 100, 100)}%`
                                      : "0%",
                                    backgroundColor:
                                      (stock[product.key]?.available || 0) > (stock[product.key]?.minimum || 100)
                                        ? "#22c55e"
                                        : "#ef4444"
                                  }} />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Product demand from visits */}
                  <div className="mt-6 pt-6 border-t">
                    <h4 className="font-bold text-gray-700 mb-4">📊 Product Demand from Visits</h4>
                    <div className="space-y-3">
                      {(() => {
                        const demand = {};
                        visits.forEach(v => {
                          (v.products || []).forEach(p => {
                            demand[p] = (demand[p] || 0) + 1;
                          });
                        });
                        return Object.entries(demand).map(([product, count]) => (
                          <div key={product} className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">{product}</span>
                            <div className="flex items-center gap-3">
                              <div className="w-32 bg-gray-100 rounded-full h-2">
                                <div className="h-2 bg-blue-500 rounded-full"
                                  style={{
                                    width: `${(count / visits.length) * 100}%`
                                  }} />
                              </div>
                              <span className="text-sm font-bold text-blue-600 w-16 text-right">
                                {count} visits
                              </span>
                            </div>
                          </div>
                        ));
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5 — Live Photos */}
            {activeTab === "Live Photos" && (
              <div>
                <div className="mb-4 flex justify-between items-center">
                  <h3 className="font-bold text-gray-700">
                    📸 Visit Photos ({visitPhotos.length})
                  </h3>
                </div>

                {visitPhotos.length === 0 ? (
                  <div className="text-center mt-20 text-gray-400">
                    <p className="text-5xl mb-3">📷</p>
                    <p>No visit photos uploaded yet</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {visitPhotos.map(visit => (
                      <div key={visit.id} className="bg-white rounded-2xl shadow overflow-hidden">
                        <img
                          src={visit.imageUrl}
                          alt="Visit"
                          className="w-full h-48 object-cover" />
                        <div className="p-4">
                          <h4 className="font-bold text-gray-800 text-sm">{visit.prospectName}</h4>
                          <p className="text-gray-500 text-xs">{visit.companyName}</p>
                          <p className="text-gray-400 text-xs">📍 {visit.prospectAddress}</p>
                          <div className="flex justify-between items-center mt-2">
                            <span className="text-gray-400 text-xs">
                              👤 {visit.salesmanEmail?.split("@")[0]}
                            </span>
                            <span className="text-gray-400 text-xs">{visit.createdAt}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}