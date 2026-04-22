"use client";

import { useEffect, useState } from "react";
import Layout from "@/app/components/Layout";
import { getVisitsBySalesman, updateVisit, deleteVisit } from "@/services/visitService";
import { auth } from "@/lib/auth";

const STATUS_STYLES = {
  visited: "bg-green-100 text-green-700",
  interested: "bg-orange-100 text-orange-700",
  not_interested: "bg-red-100 text-red-700",
  follow_up: "bg-blue-100 text-blue-700",
};

const STATUS_LABELS = {
  visited: "✅ Visited",
  interested: "🔥 Interested",
  not_interested: "❌ Not Interested",
  follow_up: "📅 Follow Up",
};

const TABS = ["All Visits", "Follow Up", "Stats"];

export default function MyVisitsPage() {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [filter, setFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("All Visits");
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const fetchVisits = async (uid) => {
    const data = await getVisitsBySalesman(uid);
    setVisits(data);
    setLoading(false);
  };

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      if (user) fetchVisits(user.uid);
    });
    return () => unsub();
  }, []);

  const handleEdit = (visit) => {
    setEditingId(visit.id);
    setEditData({
      notes: visit.notes || "",
      status: visit.status || "visited",
      followUpDate: visit.followUpDate || "",
      projectType: visit.projectType || "",
      products: visit.products || [],
    });
  };

  const handleSaveEdit = async (visitId) => {
    await updateVisit(visitId, editData);
    setEditingId(null);
    const user = auth.currentUser;
    if (user) fetchVisits(user.uid);
  };

  const handleDelete = async (visitId) => {
    await deleteVisit(visitId);
    setDeleteConfirm(null);
    const user = auth.currentUser;
    if (user) fetchVisits(user.uid);
  };

  const handleCall = (contactNo) => {
    if (!contactNo) return;
    window.location.href = `tel:${contactNo}`;
  };

  const handleLocation = (address) => {
    if (!address) return;
    const encoded = encodeURIComponent(address);
    window.open(`https://www.google.com/maps/search/?api=1&query=${encoded}`, "_blank");
  };

  const stats = {
    total: visits.length,
    visited: visits.filter(v => v.status === "visited").length,
    interested: visits.filter(v => v.status === "interested").length,
    not_interested: visits.filter(v => v.status === "not_interested").length,
    follow_up: visits.filter(v => v.status === "follow_up").length,
    thisWeek: visits.filter(v => {
      if (!v.createdAt) return false;
      const visitDate = new Date(v.createdAt.split("/").reverse().join("-"));
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return visitDate >= weekAgo;
    }).length,
    thisMonth: visits.filter(v => {
      if (!v.createdAt) return false;
      const parts = v.createdAt.split("/");
      const visitMonth = parseInt(parts[1]);
      const visitYear = parseInt(parts[2]);
      const now = new Date();
      return visitMonth === now.getMonth() + 1 && visitYear === now.getFullYear();
    }).length,
  };

  const productCount = {};
  visits.forEach(v => {
    (v.products || []).forEach(p => {
      productCount[p] = (productCount[p] || 0) + 1;
    });
  });

  const categoryCount = {};
  visits.forEach(v => {
    if (v.category) {
      categoryCount[v.category] = (categoryCount[v.category] || 0) + 1;
    }
  });

  const filteredVisits = filter === "all"
    ? visits
    : visits.filter((v) => v.status === filter);

  const followUpVisits = visits.filter(v =>
    v.status === "follow_up" && v.followUpDate
  ).sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate));

  return (
    <Layout>
      <div className="p-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">📋 My Visits</h1>
            <p className="text-gray-500 text-sm">Total: {visits.length} visits</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b">
          {TABS.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition
                ${activeTab === tab
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"}`}>
              {tab === "All Visits" ? "📋 All Visits" :
                tab === "Follow Up" ? "📅 Follow Up" : "📊 Stats"}
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex justify-center mt-20">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {/* TAB 1 — All Visits */}
        {activeTab === "All Visits" && !loading && (
          <>
            <div className="flex gap-2 flex-wrap mb-4">
              {["all", "visited", "interested", "not_interested", "follow_up"].map((s) => (
                <button key={s} onClick={() => setFilter(s)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition
                    ${filter === s ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-600 border-gray-300"}`}>
                  {s === "all" ? `All (${visits.length})` : `${STATUS_LABELS[s]} (${stats[s]})`}
                </button>
              ))}
            </div>

            {filteredVisits.length === 0 && (
              <div className="text-center mt-20 text-gray-400">
                <p className="text-5xl mb-3">📭</p>
                <p>No visits found.</p>
              </div>
            )}

            <div className="space-y-4">
              {filteredVisits.map((visit) => (
                <div key={visit.id} className="bg-white rounded-2xl shadow overflow-hidden">

                  {/* Card Header */}
                  <div className="p-5">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className="font-bold text-gray-800 text-base">
                            {visit.prospectName || visit.leadName}
                          </h3>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[visit.status]}`}>
                            {STATUS_LABELS[visit.status]}
                          </span>
                        </div>
                        <p className="text-gray-500 text-xs font-medium">{visit.companyName}</p>
                        <p className="text-gray-400 text-xs">📍 {visit.prospectAddress}</p>
                        <p className="text-gray-400 text-xs">📞 {visit.contactNo}
                          {visit.alternateContact && ` / ${visit.alternateContact}`}
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 ml-3 flex-wrap justify-end">
                        <button
                          onClick={() => setExpandedId(expandedId === visit.id ? null : visit.id)}
                          className="text-gray-400 hover:text-blue-600 text-xs px-2 py-1 border rounded-lg">
                          {expandedId === visit.id ? "▲ Less" : "▼ More"}
                        </button>
                        <button onClick={() => handleEdit(visit)}
                          className="text-blue-600 text-xs px-2 py-1 border border-blue-200 rounded-lg hover:bg-blue-50">
                          ✏️ Edit
                        </button>
                        <button onClick={() => setDeleteConfirm(visit.id)}
                          className="text-red-500 text-xs px-2 py-1 border border-red-200 rounded-lg hover:bg-red-50">
                          🗑️
                        </button>
                      </div>
                    </div>

                    {/* Products + Category */}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {(visit.products || []).map((p) => (
                        <span key={p} className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full">
                          🪨 {p}
                        </span>
                      ))}
                      {visit.category && (
                        <span className="bg-green-50 text-green-700 text-xs px-2 py-0.5 rounded-full capitalize">
                          👤 {visit.category}
                        </span>
                      )}
                    </div>

                    {/* Time Row */}
                    <div className="flex gap-4 text-xs text-gray-400 mt-2">
                      <span>⏰ In: {visit.checkInTime
                        ? new Date(visit.checkInTime).toLocaleTimeString("en-IN")
                        : "—"}</span>
                      <span>⏰ Out: {visit.checkOutTime
                        ? new Date(visit.checkOutTime).toLocaleTimeString("en-IN")
                        : "—"}</span>
                      <span>📅 {visit.createdAt}</span>
                    </div>

                    {/* ✅ Call + Location Buttons */}
                    <div className="flex gap-2 mt-3">
                      {visit.contactNo && (
                        <button
                          onClick={() => handleCall(visit.contactNo)}
                          className="flex items-center gap-1.5 bg-green-50 text-green-700 border border-green-200 text-xs px-3 py-1.5 rounded-lg font-medium hover:bg-green-100 transition">
                          📞 Call Now
                        </button>
                      )}
                      {visit.alternateContact && (
                        <button
                          onClick={() => handleCall(visit.alternateContact)}
                          className="flex items-center gap-1.5 bg-green-50 text-green-700 border border-green-200 text-xs px-3 py-1.5 rounded-lg font-medium hover:bg-green-100 transition">
                          📞 Alt. Call
                        </button>
                      )}
                      {visit.prospectAddress && (
                        <button
                          onClick={() => handleLocation(visit.prospectAddress)}
                          className="flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200 text-xs px-3 py-1.5 rounded-lg font-medium hover:bg-blue-100 transition">
                          📍 View Location
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {expandedId === visit.id && (
                    <div className="px-5 pb-5 border-t pt-4 bg-gray-50">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Sender Name</p>
                          <p className="font-medium text-gray-700">{visit.senderName || "—"}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Follow Up Date</p>
                          <p className="font-medium text-gray-700">{visit.followUpDate || "—"}</p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-xs text-gray-400 mb-1">Notes</p>
                          <p className="text-gray-700">{visit.notes || "No notes added."}</p>
                        </div>
                      </div>

                      {/* Projects Section */}
                      {visit.projects && visit.projects.length > 0 && (
                        <div className="mt-4">
                          <p className="text-xs font-bold text-gray-500 mb-2">
                            🏗️ Current Projects ({visit.projects.length})
                          </p>
                          <div className="space-y-2">
                            {visit.projects.map((proj, i) => (
                              <div key={i} className="bg-white border border-blue-100 rounded-lg p-3">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <p className="font-bold text-gray-700 text-sm">
                                      {proj.name || "Unnamed Project"}
                                    </p>
                                    <p className="text-gray-500 text-xs mt-0.5">
                                      📍 {proj.city || "—"} • 🏢 {proj.type || "—"}
                                    </p>
                                    {proj.budget && (
                                      <p className="text-gray-500 text-xs">💰 {proj.budget}</p>
                                    )}
                                    {/* Location button for project */}
                                    {proj.city && (
                                      <button
                                        onClick={() => handleLocation(`${proj.name} ${proj.city}`)}
                                        className="mt-1 text-blue-600 text-xs underline hover:text-blue-800">
                                        📍 View on Map
                                      </button>
                                    )}
                                  </div>
                                  <span className={`px-2 py-1 rounded-full font-medium text-xs
                                    ${proj.status === "Under Construction"
                                      ? "bg-yellow-100 text-yellow-700" :
                                      proj.status === "Planning"
                                      ? "bg-blue-100 text-blue-700" :
                                      proj.status === "Nearly Complete"
                                      ? "bg-green-100 text-green-700" :
                                      "bg-red-100 text-red-700"}`}>
                                    {proj.status}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Image */}
                      {visit.imageUrl && (
                        <img src={visit.imageUrl} alt="Visit"
                          className="w-full h-40 object-cover rounded-xl mt-3" />
                      )}
                    </div>
                  )}

                  {/* Edit Mode */}
                  {editingId === visit.id && (
                    <div className="px-5 pb-5 border-t pt-4 space-y-3">
                      <p className="text-sm font-bold text-gray-700">✏️ Edit Visit</p>
                      <textarea rows={2} value={editData.notes}
                        onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
                        placeholder="Update notes..."
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-xs text-gray-500 mb-1 block">Status</label>
                          <select value={editData.status}
                            onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="visited">Visited ✅</option>
                            <option value="interested">Interested 🔥</option>
                            <option value="not_interested">Not Interested ❌</option>
                            <option value="follow_up">Follow Up 📅</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 mb-1 block">Follow Up Date</label>
                          <input type="date" value={editData.followUpDate}
                            onChange={(e) => setEditData({ ...editData, followUpDate: e.target.value })}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => setEditingId(null)}
                          className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg text-sm font-medium">
                          Cancel
                        </button>
                        <button onClick={() => handleSaveEdit(visit.id)}
                          className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-medium">
                          💾 Save Changes
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Delete Confirm */}
                  {deleteConfirm === visit.id && (
                    <div className="px-5 pb-5 border-t pt-4 bg-red-50">
                      <p className="text-sm font-medium text-red-700 mb-3">
                        ⚠️ Are you sure you want to delete this visit?
                      </p>
                      <div className="flex gap-2">
                        <button onClick={() => setDeleteConfirm(null)}
                          className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg text-sm font-medium">
                          Cancel
                        </button>
                        <button onClick={() => handleDelete(visit.id)}
                          className="flex-1 bg-red-600 text-white py-2 rounded-lg text-sm font-medium">
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {/* TAB 2 — Follow Up */}
        {activeTab === "Follow Up" && !loading && (
          <div className="space-y-3">
            {followUpVisits.length === 0 ? (
              <div className="text-center mt-20 text-gray-400">
                <p className="text-5xl mb-3">📅</p>
                <p>No pending follow-ups.</p>
              </div>
            ) : (
              followUpVisits.map((visit) => (
                <div key={visit.id}
                  className="bg-white rounded-2xl shadow p-5 border-l-4 border-orange-400">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-gray-800">{visit.prospectName}</h3>
                      <p className="text-gray-500 text-xs">{visit.companyName}</p>
                      <p className="text-gray-400 text-xs">📞 {visit.contactNo}</p>
                      <p className="text-orange-600 text-sm font-medium mt-1">
                        📅 Follow Up: {visit.followUpDate}
                      </p>
                    </div>
                    <div className="text-right">
                      {(visit.products || []).map(p => (
                        <span key={p}
                          className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full block mb-1">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Call + Location */}
                  <div className="flex gap-2 mt-3">
                    {visit.contactNo && (
                      <button
                        onClick={() => handleCall(visit.contactNo)}
                        className="bg-green-50 text-green-700 border border-green-200 text-xs px-3 py-1.5 rounded-lg font-medium hover:bg-green-100 transition">
                        📞 Call Now
                      </button>
                    )}
                    {visit.prospectAddress && (
                      <button
                        onClick={() => handleLocation(visit.prospectAddress)}
                        className="bg-blue-50 text-blue-700 border border-blue-200 text-xs px-3 py-1.5 rounded-lg font-medium hover:bg-blue-100 transition">
                        📍 View Location
                      </button>
                    )}
                  </div>

                  {visit.notes && (
                    <p className="text-gray-600 text-sm mt-2 pt-2 border-t">{visit.notes}</p>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3 — Stats */}
        {activeTab === "Stats" && !loading && (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl shadow p-5 text-center">
                <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
                <p className="text-gray-500 text-sm mt-1">Total Visits</p>
              </div>
              <div className="bg-white rounded-2xl shadow p-5 text-center">
                <p className="text-3xl font-bold text-green-600">{stats.thisWeek}</p>
                <p className="text-gray-500 text-sm mt-1">This Week</p>
              </div>
              <div className="bg-white rounded-2xl shadow p-5 text-center">
                <p className="text-3xl font-bold text-purple-600">{stats.thisMonth}</p>
                <p className="text-gray-500 text-sm mt-1">This Month</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow p-5">
              <h3 className="font-bold text-gray-700 mb-4">📊 Status Breakdown</h3>
              {Object.entries(STATUS_LABELS).map(([key, label]) => (
                <div key={key} className="mb-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">{label}</span>
                    <span className="font-bold text-gray-800">{stats[key]} visits</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="h-2 rounded-full transition-all"
                      style={{
                        width: stats.total > 0 ? `${(stats[key] / stats.total) * 100}%` : "0%",
                        backgroundColor:
                          key === "visited" ? "#22c55e" :
                          key === "interested" ? "#f97316" :
                          key === "not_interested" ? "#ef4444" : "#3b82f6"
                      }} />
                  </div>
                </div>
              ))}
            </div>

            {Object.keys(productCount).length > 0 && (
              <div className="bg-white rounded-2xl shadow p-5">
                <h3 className="font-bold text-gray-700 mb-4">🪨 Product Wise Visits</h3>
                {Object.entries(productCount).map(([product, count]) => (
                  <div key={product}
                    className="flex justify-between items-center py-2 border-b last:border-0">
                    <span className="text-gray-600 text-sm">{product}</span>
                    <span className="bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full font-bold">
                      {count} visits
                    </span>
                  </div>
                ))}
              </div>
            )}

            {Object.keys(categoryCount).length > 0 && (
              <div className="bg-white rounded-2xl shadow p-5">
                <h3 className="font-bold text-gray-700 mb-4">👤 Category Wise Visits</h3>
                {Object.entries(categoryCount).map(([cat, count]) => (
                  <div key={cat}
                    className="flex justify-between items-center py-2 border-b last:border-0">
                    <span className="text-gray-600 text-sm capitalize">{cat}</span>
                    <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full font-bold">
                      {count} visits
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </Layout>
  );
}