"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Layout from "@/app/components/Layout";
import { saveVisit } from "@/services/visitService";
import { auth } from "@/lib/auth";

// Leaflet SSR issue fix — dynamic import
const MapComponent = dynamic(() => import("@/app/components/MapComponent"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Map load ho raha hai...</p>
      </div>
    </div>
  ),
});

const DUMMY_LEADS = [
  { id: 1, name: "Sharma Architects", category: "architect", lat_offset: 0.01, lng_offset: 0.02, phone: "9876543210", address: "MG Road" },
  { id: 2, name: "Raj Contractors", category: "contractor", lat_offset: -0.02, lng_offset: 0.01, phone: "9876543211", address: "Civil Lines" },
  { id: 3, name: "Interior Plus", category: "interior", lat_offset: 0.03, lng_offset: -0.01, phone: "9876543212", address: "Sector 18" },
  { id: 4, name: "BuildWell Pvt Ltd", category: "builder", lat_offset: -0.01, lng_offset: -0.02, phone: "9876543213", address: "Industrial Area" },
  { id: 5, name: "Design Studio", category: "interior", lat_offset: 0.02, lng_offset: 0.03, phone: "9876543214", address: "Connaught Place" },
  { id: 6, name: "Verma Architects", category: "architect", lat_offset: -0.03, lng_offset: 0.02, phone: "9876543215", address: "Lajpat Nagar" },
  { id: 7, name: "Singh Builders", category: "builder", lat_offset: 0.04, lng_offset: -0.02, phone: "9876543216", address: "Dwarka Sector 10" },
  { id: 8, name: "Gupta Construction", category: "contractor", lat_offset: -0.02, lng_offset: -0.03, phone: "9876543217", address: "Rohini" },
  { id: 9, name: "Modern Interiors", category: "interior", lat_offset: 0.01, lng_offset: -0.04, phone: "9876543218", address: "Greater Kailash" },
  { id: 10, name: "Kumar Architects", category: "architect", lat_offset: -0.04, lng_offset: 0.01, phone: "9876543219", address: "Vasant Kunj" },
  { id: 11, name: "Mehta Builders", category: "builder", lat_offset: 0.025, lng_offset: 0.035, phone: "9876543220", address: "Noida Sector 62" },
  { id: 12, name: "Creative Interiors", category: "interior", lat_offset: -0.035, lng_offset: -0.015, phone: "9876543221", address: "South Extension" },
];

export default function MapPage() {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [leads, setLeads] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedLead, setSelectedLead] = useState(null);
  const [showVisitForm, setShowVisitForm] = useState(false);
  const [visitData, setVisitData] = useState({
    notes: "", product: "", status: "visited", followUp: ""
  });
  const [visitSaved, setVisitSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCurrentLocation(loc);
        setLeads(DUMMY_LEADS.map((l) => ({
          ...l,
          lat: loc.lat + l.lat_offset,
          lng: loc.lng + l.lng_offset,
        })));
      },
      () => {
        const def = { lat: 28.6139, lng: 77.209 };
        setCurrentLocation(def);
        setLeads(DUMMY_LEADS.map((l) => ({
          ...l,
          lat: def.lat + l.lat_offset,
          lng: def.lng + l.lng_offset,
        })));
      }
    );
  }, []);

  const filteredLeads = activeFilter === "all"
    ? leads
    : leads.filter((l) => l.category === activeFilter);

  const handleSaveVisit = async () => {
    if (!visitData.notes || !visitData.product) {
      alert("Notes aur Product bharna zaroori hai!");
      return;
    }
    setSaving(true);
    const user = auth.currentUser;
    const result = await saveVisit({
      leadId: selectedLead.id,
      leadName: selectedLead.name,
      leadCategory: selectedLead.category,
      leadAddress: selectedLead.address,
      leadPhone: selectedLead.phone,
      notes: visitData.notes,
      product: visitData.product,
      status: visitData.status,
      followUpDate: visitData.followUp,
      salesmanId: user?.uid || "unknown",
      salesmanEmail: user?.email || "unknown",
    });
    setSaving(false);
    if (result.success) {
      setVisitSaved(true);
      setTimeout(() => {
        setShowVisitForm(false);
        setVisitSaved(false);
        setSelectedLead(null);
        setVisitData({ notes: "", product: "", status: "visited", followUp: "" });
      }, 1500);
    } else {
      alert("Visit save nahi hui, dobara try karo!");
    }
  };

  return (
    <Layout>
      <div className="flex flex-col" style={{ height: "calc(100vh - 0px)" }}>

        {/* Top Bar */}
        <div className="bg-white px-6 py-3 shadow flex items-center justify-between flex-wrap gap-3 z-10">
          <h1 className="text-xl font-bold text-blue-600">🗺️ Nearby Leads</h1>
          <div className="flex gap-2 flex-wrap">
            {["all", "architect", "contractor", "interior", "builder"].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveFilter(cat)}
                className={`px-3 py-1 rounded-full text-sm font-medium border transition
                  ${activeFilter === cat
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-600 border-gray-300 hover:border-blue-400"}`}
              >
                {cat === "all" ? "🌐 All" :
                  cat === "architect" ? "🟢 Architect" :
                  cat === "contractor" ? "🟠 Contractor" :
                  cat === "interior" ? "🟡 Interior" : "🟤 Builder"}
              </button>
            ))}
          </div>
          <span className="text-sm text-gray-500">{filteredLeads.length} leads</span>
        </div>

        {/* Map Area */}
        <div className="flex-1 relative">
          {currentLocation && (
            <MapComponent
              currentLocation={currentLocation}
              leads={filteredLeads}
              onLeadClick={(lead) => {
                setSelectedLead(lead);
                setShowVisitForm(false);
              }}
            />
          )}

          {/* Visit Form Panel */}
          {showVisitForm && selectedLead && (
            <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl p-6 z-50 border-t-4 border-blue-600">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-800">Visit Add Karo</h2>
                  <p className="text-sm text-gray-500">{selectedLead.name}</p>
                </div>
                <button onClick={() => setShowVisitForm(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl font-bold">×</button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                  <textarea rows={2} value={visitData.notes}
                    onChange={(e) => setVisitData({ ...visitData, notes: e.target.value })}
                    placeholder="Client se kya baat hui..."
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                  <select value={visitData.product}
                    onChange={(e) => setVisitData({ ...visitData, product: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">Select karo</option>
                    <option value="tiles">Tiles</option>
                    <option value="sanitary">Sanitary</option>
                    <option value="paint">Paint</option>
                    <option value="cement">Cement</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select value={visitData.status}
                    onChange={(e) => setVisitData({ ...visitData, status: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="visited">Visited ✅</option>
                    <option value="interested">Interested 🔥</option>
                    <option value="not_interested">Not Interested ❌</option>
                    <option value="follow_up">Follow Up 📅</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Follow-up Date</label>
                  <input type="date" value={visitData.followUp}
                    onChange={(e) => setVisitData({ ...visitData, followUp: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>

              <button onClick={handleSaveVisit} disabled={saving}
                className="mt-4 w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition disabled:opacity-50">
                {saving ? "Save ho raha hai..." : visitSaved ? "✅ Saved!" : "💾 Visit Save Karo"}
              </button>
            </div>
          )}

          {/* Lead Info Popup */}
          {selectedLead && !showVisitForm && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white rounded-2xl shadow-2xl p-5 z-50 w-80 border-t-4"
              style={{ borderColor: selectedLead.category === "architect" ? "#22c55e" : selectedLead.category === "contractor" ? "#f97316" : selectedLead.category === "interior" ? "#eab308" : "#92400e" }}>
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-bold px-2 py-1 rounded-full text-white"
                    style={{ backgroundColor: selectedLead.category === "architect" ? "#22c55e" : selectedLead.category === "contractor" ? "#f97316" : selectedLead.category === "interior" ? "#eab308" : "#92400e" }}>
                    {selectedLead.category}
                  </span>
                  <h3 className="font-bold text-gray-800 text-base mt-2">{selectedLead.name}</h3>
                  <p className="text-gray-500 text-sm">📍 {selectedLead.address}</p>
                  <p className="text-gray-500 text-sm">📞 {selectedLead.phone}</p>
                </div>
                <button onClick={() => setSelectedLead(null)}
                  className="text-gray-400 hover:text-gray-600 text-xl font-bold">×</button>
              </div>
              <button onClick={() => setShowVisitForm(true)}
                className="mt-3 w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition">
                ✅ Visit Add Karo
              </button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}