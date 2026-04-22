"use client";

import { useEffect, useState } from "react";
import Layout from "@/app/components/Layout";
import { getAllSalesmen, deleteSalesman } from "@/services/adminService";
import { getAllVisitsAdmin, getAllLocations } from "@/services/adminService";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/auth";
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firestore";

export default function SalesmenPage() {
  const [salesmen, setSalesmen] = useState([]);
  const [visits, setVisits] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [selectedSalesman, setSelectedSalesman] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [newSalesman, setNewSalesman] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });

  const loadData = async () => {
    const [s, v, l] = await Promise.all([
      getAllSalesmen(),
      getAllVisitsAdmin(),
      getAllLocations(),
    ]);
    setSalesmen(s);
    setVisits(v);
    setLocations(l);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const getSalesmanStats = (salesmanId) => {
    const sv = visits.filter(v => v.salesmanId === salesmanId);
    const location = locations.find(l => l.id === salesmanId);
    return {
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
  };

  const handleAddSalesman = async () => {
    if (!newSalesman.name || !newSalesman.email || !newSalesman.password) {
      setError("Name, Email and Password are required!");
      return;
    }
    setSaving(true);
    setError("");
    try {
      // Create Firebase Auth user
      const result = await createUserWithEmailAndPassword(
        auth,
        newSalesman.email,
        newSalesman.password
      );
      const uid = result.user.uid;

      // Save to Firestore
      await setDoc(doc(db, "users", uid), {
        name: newSalesman.name,
        email: newSalesman.email,
        phone: newSalesman.phone,
        role: "sales",
        createdAt: new Date().toISOString(),
      });

      setSuccess("Salesman added successfully!");
      setNewSalesman({ name: "", email: "", password: "", phone: "" });
      setShowAddForm(false);
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to add salesman!");
    } finally {
      setSaving(false);
      setTimeout(() => setSuccess(""), 3000);
    }
  };

  const handleDelete = async (id) => {
    await deleteSalesman(id);
    setDeleteConfirm(null);
    await loadData();
  };

  return (
    <Layout>
      <div className="p-4 sm:p-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">👥 Salesmen</h1>
            <p className="text-gray-500 text-sm">{salesmen.length} total salesmen</p>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition">
            {showAddForm ? "✕ Cancel" : "+ Add Salesman"}
          </button>
        </div>

        {/* Success Message */}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl mb-4 text-sm">
            ✅ {success}
          </div>
        )}

        {/* Add Salesman Form */}
        {showAddForm && (
          <div className="bg-white rounded-2xl shadow p-5 mb-6 border-t-4 border-blue-600">
            <h3 className="font-bold text-gray-700 mb-4">Add New Salesman</h3>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-4 text-sm">
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">
                  Full Name *
                </label>
                <input
                  value={newSalesman.name}
                  onChange={e => setNewSalesman({ ...newSalesman, name: e.target.value })}
                  placeholder="Rahul Sharma"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={newSalesman.email}
                  onChange={e => setNewSalesman({ ...newSalesman, email: e.target.value })}
                  placeholder="rahul@company.com"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">
                  Password *
                </label>
                <input
                  type="password"
                  value={newSalesman.password}
                  onChange={e => setNewSalesman({ ...newSalesman, password: e.target.value })}
                  placeholder="Min 6 characters"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={newSalesman.phone}
                  onChange={e => setNewSalesman({ ...newSalesman, phone: e.target.value })}
                  placeholder="9876543210"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <button
              onClick={handleAddSalesman}
              disabled={saving}
              className="mt-4 w-full sm:w-auto bg-blue-600 text-white px-8 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50">
              {saving ? "Adding..." : "Add Salesman"}
            </button>
          </div>
        )}

        {loading && (
          <div className="flex justify-center mt-20">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {/* Salesmen Grid */}
        {!loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {salesmen.length === 0 && (
              <div className="col-span-3 text-center mt-20 text-gray-400">
                <p className="text-5xl mb-3">👥</p>
                <p>No salesmen added yet.</p>
              </div>
            )}
            {salesmen.map(salesman => {
              const stats = getSalesmanStats(salesman.id);
              return (
                <div key={salesman.id}
                  className="bg-white rounded-2xl shadow overflow-hidden">

                  {/* Card Header */}
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-xl font-bold text-blue-600">
                          {(salesman.name || salesman.email || "?")[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-gray-800">
                            {salesman.name || "No Name"}
                          </p>
                          <p className="text-gray-400 text-xs">{salesman.email}</p>
                          {salesman.phone && (
                            <p className="text-gray-400 text-xs">📞 {salesman.phone}</p>
                          )}
                        </div>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium shrink-0
                        ${stats.isOnline
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"}`}>
                        {stats.isOnline ? "🟢 Online" : "⚫ Offline"}
                      </span>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      <div className="text-center bg-blue-50 rounded-xl p-2">
                        <p className="text-lg font-bold text-blue-600">{stats.totalVisits}</p>
                        <p className="text-xs text-gray-500">Visits</p>
                      </div>
                      <div className="text-center bg-orange-50 rounded-xl p-2">
                        <p className="text-lg font-bold text-orange-500">{stats.interested}</p>
                        <p className="text-xs text-gray-500">Interested</p>
                      </div>
                      <div className="text-center bg-purple-50 rounded-xl p-2">
                        <p className="text-lg font-bold text-purple-600">{stats.followUps}</p>
                        <p className="text-xs text-gray-500">Follow Ups</p>
                      </div>
                    </div>

                    <p className="text-gray-400 text-xs mb-3">
                      Last active: {stats.lastSeen}
                    </p>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      {stats.lat && stats.lng && (
                        <button
                          onClick={() => window.open(
                            `https://www.google.com/maps?q=${stats.lat},${stats.lng}`,
                            "_blank"
                          )}
                          className="flex-1 bg-blue-50 text-blue-600 border border-blue-200 text-xs py-2 rounded-xl font-medium hover:bg-blue-100 transition">
                          📍 Location
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedSalesman(
                          selectedSalesman?.id === salesman.id ? null : salesman
                        )}
                        className="flex-1 bg-gray-50 text-gray-600 border border-gray-200 text-xs py-2 rounded-xl font-medium hover:bg-gray-100 transition">
                        📋 Visits
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(salesman.id)}
                        className="bg-red-50 text-red-500 border border-red-200 text-xs px-3 py-2 rounded-xl font-medium hover:bg-red-100 transition">
                        🗑️
                      </button>
                    </div>
                  </div>

                  {/* Delete Confirm */}
                  {deleteConfirm === salesman.id && (
                    <div className="px-5 pb-5 border-t pt-4 bg-red-50">
                      <p className="text-sm font-medium text-red-700 mb-3">
                        ⚠️ Are you sure you want to remove this salesman?
                      </p>
                      <div className="flex gap-2">
                        <button onClick={() => setDeleteConfirm(null)}
                          className="flex-1 bg-white text-gray-700 border py-2 rounded-lg text-sm">
                          Cancel
                        </button>
                        <button onClick={() => handleDelete(salesman.id)}
                          className="flex-1 bg-red-600 text-white py-2 rounded-lg text-sm">
                          Remove
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Salesman Visit History */}
                  {selectedSalesman?.id === salesman.id && (
                    <div className="border-t px-5 pb-5 pt-4">
                      <p className="text-sm font-bold text-gray-700 mb-3">
                        Recent Visits
                      </p>
                      {visits
                        .filter(v => v.salesmanId === salesman.id)
                        .slice(0, 5)
                        .map(visit => (
                          <div key={visit.id}
                            className="flex justify-between items-center py-2 border-b last:border-0">
                            <div>
                              <p className="text-sm font-medium text-gray-700">
                                {visit.prospectName}
                              </p>
                              <p className="text-xs text-gray-400">{visit.createdAt}</p>
                            </div>
                            <span className={`text-xs px-2 py-1 rounded-full
                              ${visit.status === "interested"
                                ? "bg-orange-100 text-orange-700"
                                : visit.status === "visited"
                                ? "bg-green-100 text-green-700"
                                : visit.status === "follow_up"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-red-100 text-red-700"}`}>
                              {visit.status?.replace("_", " ")}
                            </span>
                          </div>
                        ))}
                      {visits.filter(v => v.salesmanId === salesman.id).length === 0 && (
                        <p className="text-gray-400 text-sm text-center py-4">
                          No visits yet
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}