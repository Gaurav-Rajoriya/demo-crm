"use client";

import { useEffect, useState } from "react";
import Layout from "@/app/components/Layout";
import { getStock, saveStock } from "@/services/adminService";
import { getAllVisitsAdmin } from "@/services/adminService";

const PRODUCTS = [
  { key: "italian_marble", label: "Italian Marble", icon: "🪨", unit: "sq ft", color: "blue" },
  { key: "granite", label: "Granite", icon: "🪨", unit: "sq ft", color: "gray" },
  { key: "onyx", label: "Onyx", icon: "💎", unit: "sq ft", color: "purple" },
  { key: "ceramic_tiles", label: "Ceramic Tiles", icon: "🟫", unit: "boxes", color: "orange" },
];

const COLOR_MAP = {
  blue: { bg: "bg-blue-50", text: "text-blue-600", border: "border-blue-200", bar: "#3b82f6" },
  gray: { bg: "bg-gray-50", text: "text-gray-600", border: "border-gray-200", bar: "#6b7280" },
  purple: { bg: "bg-purple-50", text: "text-purple-600", border: "border-purple-200", bar: "#8b5cf6" },
  orange: { bg: "bg-orange-50", text: "text-orange-600", border: "border-orange-200", bar: "#f97316" },
};

const TABS = ["Stock Overview", "Add / Update Stock", "Demand Analysis"];

export default function StockPage() {
  const [stock, setStock] = useState({});
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState("Stock Overview");
  const [stockForm, setStockForm] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [st, v] = await Promise.all([getStock(), getAllVisitsAdmin()]);
    if (st) {
      setStock(st);
      setStockForm(st);
    } else {
      // Default empty stock
      const defaultStock = {};
      PRODUCTS.forEach(p => {
        defaultStock[p.key] = { total: 0, available: 0, minimum: 0, price: 0 };
      });
      setStockForm(defaultStock);
    }
    setVisits(v);
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const result = await saveStock(stockForm);
    setSaving(false);
    if (result.success) {
      setStock(stockForm);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const updateField = (productKey, field, value) => {
    setStockForm(prev => ({
      ...prev,
      [productKey]: {
        ...prev[productKey],
        [field]: parseFloat(value) || 0,
      }
    }));
  };

  // Demand analysis
  const demandMap = {};
  PRODUCTS.forEach(p => { demandMap[p.key] = 0; });
  visits.forEach(v => {
    (v.products || []).forEach(p => {
      const key = p.toLowerCase().replace(/ /g, "_");
      if (demandMap[key] !== undefined) demandMap[key]++;
    });
  });

  // Total stock value
  const totalValue = PRODUCTS.reduce((sum, p) => {
    const s = stock[p.key] || {};
    return sum + ((s.available || 0) * (s.price || 0));
  }, 0);

  // Low stock items
  const lowStockItems = PRODUCTS.filter(p => {
    const s = stock[p.key] || {};
    return (s.available || 0) <= (s.minimum || 0) && (s.total || 0) > 0;
  });

  return (
    <Layout>
      <div className="p-4 sm:p-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">🪨 Stock Management</h1>
            <p className="text-gray-500 text-sm">Manage your product inventory</p>
          </div>
          <button
            onClick={loadData}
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
            {/* Low Stock Alert */}
            {lowStockItems.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6">
                <p className="text-red-700 font-bold text-sm mb-2">
                  ⚠️ Low Stock Alert!
                </p>
                <div className="flex flex-wrap gap-2">
                  {lowStockItems.map(p => (
                    <span key={p.key}
                      className="bg-red-100 text-red-700 text-xs px-3 py-1 rounded-full font-medium">
                      {p.label} — Only {stock[p.key]?.available || 0} {p.unit} left
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <div className="bg-blue-50 rounded-2xl p-4 text-center">
                <p className="text-2xl font-bold text-blue-600">{PRODUCTS.length}</p>
                <p className="text-gray-500 text-xs mt-1">Total Products</p>
              </div>
              <div className="bg-green-50 rounded-2xl p-4 text-center">
                <p className="text-2xl font-bold text-green-600">
                  {PRODUCTS.filter(p => (stock[p.key]?.available || 0) > (stock[p.key]?.minimum || 0)).length}
                </p>
                <p className="text-gray-500 text-xs mt-1">In Stock</p>
              </div>
              <div className="bg-red-50 rounded-2xl p-4 text-center">
                <p className="text-2xl font-bold text-red-600">{lowStockItems.length}</p>
                <p className="text-gray-500 text-xs mt-1">Low Stock</p>
              </div>
              <div className="bg-purple-50 rounded-2xl p-4 text-center">
                <p className="text-2xl font-bold text-purple-600">
                  ₹{totalValue.toLocaleString("en-IN")}
                </p>
                <p className="text-gray-500 text-xs mt-1">Total Value</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b overflow-x-auto">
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

            {/* TAB 1 — Stock Overview */}
            {activeTab === "Stock Overview" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {PRODUCTS.map(product => {
                  const s = stock[product.key] || {};
                  const available = s.available || 0;
                  const total = s.total || 0;
                  const minimum = s.minimum || 0;
                  const price = s.price || 0;
                  const isLow = available <= minimum && total > 0;
                  const percentage = total > 0 ? Math.min((available / total) * 100, 100) : 0;
                  const colors = COLOR_MAP[product.color];

                  return (
                    <div key={product.key}
                      className={`bg-white rounded-2xl shadow p-5 border-l-4 ${isLow ? "border-l-red-500" : "border-l-green-400"}`}>

                      {/* Product Header */}
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 ${colors.bg} rounded-xl flex items-center justify-center text-2xl`}>
                            {product.icon}
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-800">{product.label}</h3>
                            <p className="text-gray-400 text-xs">Unit: {product.unit}</p>
                          </div>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium
                          ${isLow
                            ? "bg-red-100 text-red-700"
                            : total === 0
                            ? "bg-gray-100 text-gray-500"
                            : "bg-green-100 text-green-700"}`}>
                          {total === 0 ? "Not Set" : isLow ? "⚠️ Low" : "✅ Good"}
                        </span>
                      </div>

                      {/* Stock Numbers */}
                      <div className="grid grid-cols-3 gap-2 mb-4">
                        <div className="text-center bg-gray-50 rounded-xl p-2">
                          <p className="text-lg font-bold text-gray-700">{total}</p>
                          <p className="text-xs text-gray-400">Total</p>
                        </div>
                        <div className={`text-center ${colors.bg} rounded-xl p-2`}>
                          <p className={`text-lg font-bold ${colors.text}`}>{available}</p>
                          <p className="text-xs text-gray-400">Available</p>
                        </div>
                        <div className="text-center bg-orange-50 rounded-xl p-2">
                          <p className="text-lg font-bold text-orange-500">{minimum}</p>
                          <p className="text-xs text-gray-400">Min Alert</p>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mb-3">
                        <div className="flex justify-between text-xs text-gray-400 mb-1">
                          <span>Stock Level</span>
                          <span>{percentage.toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-3">
                          <div
                            className="h-3 rounded-full transition-all"
                            style={{
                              width: `${percentage}%`,
                              backgroundColor: isLow ? "#ef4444" : colors.bar,
                            }} />
                        </div>
                      </div>

                      {/* Price */}
                      {price > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Price per {product.unit}</span>
                          <span className="font-bold text-gray-700">
                            ₹{price.toLocaleString("en-IN")}
                          </span>
                        </div>
                      )}
                      {price > 0 && available > 0 && (
                        <div className="flex justify-between text-sm mt-1">
                          <span className="text-gray-500">Stock Value</span>
                          <span className="font-bold text-green-600">
                            ₹{(available * price).toLocaleString("en-IN")}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 2 — Add / Update Stock */}
            {activeTab === "Add / Update Stock" && (
              <div className="space-y-4">
                {saved && (
                  <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm">
                    ✅ Stock updated successfully!
                  </div>
                )}

                {PRODUCTS.map(product => {
                  const colors = COLOR_MAP[product.color];
                  return (
                    <div key={product.key}
                      className="bg-white rounded-2xl shadow p-5">

                      {/* Product Title */}
                      <div className="flex items-center gap-3 mb-5">
                        <div className={`w-10 h-10 ${colors.bg} rounded-xl flex items-center justify-center text-xl`}>
                          {product.icon}
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">{product.label}</h3>
                          <p className="text-gray-400 text-xs">Update stock details</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {/* Total Stock */}
                        <div>
                          <label className="text-xs font-medium text-gray-600 mb-1 block">
                            Total Stock ({product.unit})
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={stockForm[product.key]?.total || ""}
                            onChange={e => updateField(product.key, "total", e.target.value)}
                            placeholder="0"
                            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>

                        {/* Available Stock */}
                        <div>
                          <label className="text-xs font-medium text-gray-600 mb-1 block">
                            Available ({product.unit})
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={stockForm[product.key]?.available || ""}
                            onChange={e => updateField(product.key, "available", e.target.value)}
                            placeholder="0"
                            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>

                        {/* Minimum Alert */}
                        <div>
                          <label className="text-xs font-medium text-gray-600 mb-1 block">
                            Min Alert Level
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={stockForm[product.key]?.minimum || ""}
                            onChange={e => updateField(product.key, "minimum", e.target.value)}
                            placeholder="0"
                            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>

                        {/* Price */}
                        <div>
                          <label className="text-xs font-medium text-gray-600 mb-1 block">
                            Price per {product.unit} (₹)
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={stockForm[product.key]?.price || ""}
                            onChange={e => updateField(product.key, "price", e.target.value)}
                            placeholder="0"
                            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Save Button */}
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full bg-blue-600 text-white py-3 rounded-2xl font-bold text-base hover:bg-blue-700 transition disabled:opacity-50">
                  {saving ? "Saving..." : "💾 Save All Stock"}
                </button>
              </div>
            )}

            {/* TAB 3 — Demand Analysis */}
            {activeTab === "Demand Analysis" && (
              <div className="space-y-4">

                {/* Demand from visits */}
                <div className="bg-white rounded-2xl shadow p-5">
                  <h3 className="font-bold text-gray-700 mb-5">
                    📊 Product Demand from {visits.length} Visits
                  </h3>

                  {PRODUCTS.map(product => {
                    const visitKey = product.label;
                    let demand = 0;
                    visits.forEach(v => {
                      if ((v.products || []).includes(visitKey)) demand++;
                    });
                    const percentage = visits.length > 0
                      ? ((demand / visits.length) * 100).toFixed(1)
                      : 0;
                    const colors = COLOR_MAP[product.color];
                    const s = stock[product.key] || {};

                    return (
                      <div key={product.key} className="mb-6">
                        <div className="flex justify-between items-center mb-2">
                          <div className="flex items-center gap-2">
                            <span>{product.icon}</span>
                            <span className="font-medium text-gray-700">{product.label}</span>
                          </div>
                          <div className="text-right">
                            <span className={`text-sm font-bold ${colors.text}`}>
                              {demand} visits
                            </span>
                            <span className="text-gray-400 text-xs ml-2">({percentage}%)</span>
                          </div>
                        </div>

                        {/* Demand Bar */}
                        <div className="w-full bg-gray-100 rounded-full h-3 mb-2">
                          <div
                            className="h-3 rounded-full transition-all"
                            style={{
                              width: `${percentage}%`,
                              backgroundColor: colors.bar
                            }} />
                        </div>

                        {/* Stock vs Demand */}
                        <div className="flex justify-between text-xs text-gray-400">
                          <span>Available: {s.available || 0} {product.unit}</span>
                          <span className={
                            demand > (s.available || 0)
                              ? "text-red-500 font-medium"
                              : "text-green-500 font-medium"
                          }>
                            {demand > (s.available || 0)
                              ? "⚠️ High demand vs stock"
                              : "✅ Stock sufficient"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Category Demand */}
                <div className="bg-white rounded-2xl shadow p-5">
                  <h3 className="font-bold text-gray-700 mb-4">
                    👤 Client Category Demand
                  </h3>
                  {(() => {
                    const cats = {};
                    visits.forEach(v => {
                      if (v.category) cats[v.category] = (cats[v.category] || 0) + 1;
                    });
                    return Object.entries(cats).map(([cat, count]) => (
                      <div key={cat} className="mb-3">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600 capitalize">{cat}</span>
                          <span className="font-bold text-gray-700">{count} visits</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div
                            className="h-2 bg-blue-500 rounded-full"
                            style={{
                              width: visits.length > 0
                                ? `${(count / visits.length) * 100}%`
                                : "0%"
                            }} />
                        </div>
                      </div>
                    ));
                  })()}
                </div>

              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}