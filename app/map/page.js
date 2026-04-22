"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Layout from "@/app/components/Layout";
import { saveVisit, uploadVisitImage, updateVisit } from "@/services/visitService";
import { auth } from "@/lib/auth";
import VisitForm from "@/app/components/VisitForm";
import { updateMyLocation, markOffline } from "@/services/locationService";

const MapComponent = dynamic(() => import("@/app/components/MapComponent"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Pls wait Map is loading....</p>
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
  const [checkInTime, setCheckInTime] = useState(null);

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


    // GPS tracking — update every 2 minutes
useEffect(() => {
  const unsub = auth.onAuthStateChanged(async (user) => {
    if (!user) return;

    // Update location immediately
    await updateMyLocation(user.uid, user.email);

    // Update every 2 minutes
    const interval = setInterval(async () => {
      await updateMyLocation(user.uid, user.email);
    }, 120000);

    // Mark offline on page close
    window.addEventListener("beforeunload", () => markOffline(user.uid));

    return () => {
      clearInterval(interval);
      markOffline(user.uid);
    };
  });

  return () => unsub();
}, []);
  return (
    <Layout>
      <div className="flex flex-col" style={{ height: "100vh" }}>

       {/* Top Bar */}
<div className="bg-white px-4 sm:px-6 py-3 shadow flex items-center justify-between flex-wrap gap-2 z-10">
  <h1 className="text-base sm:text-xl font-bold text-blue-600">🗺️ Nearby Leads</h1>

  {/* Filter Buttons — Scrollable on mobile */}
  <div className="flex gap-2 overflow-x-auto pb-1 flex-1 sm:flex-none">
    {["all", "architect", "contractor", "interior", "builder"].map((cat) => (
      <button
        key={cat}
        onClick={() => setActiveFilter(cat)}
        className={`px-3 py-1 rounded-full text-xs font-medium border transition whitespace-nowrap
          ${activeFilter === cat
            ? "bg-blue-600 text-white border-blue-600"
            : "bg-white text-gray-600 border-gray-300"}`}>
        {cat === "all" ? "🌐 All" :
          cat === "architect" ? "🟢 Architect" :
          cat === "contractor" ? "🟠 Contractor" :
          cat === "interior" ? "🟡 Interior" : "🟤 Builder"}
      </button>
    ))}
  </div>

  <span className="text-xs text-gray-500 hidden sm:block">
    {filteredLeads.length} leads
  </span>
</div>

        {/* Map */}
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

          {/* Lead Info Popup */}
          {selectedLead && !showVisitForm && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white rounded-2xl shadow-2xl p-5 z-999 w-80 border-t-4"
              style={{
                borderColor:
                  selectedLead.category === "architect" ? "#22c55e" :
                  selectedLead.category === "contractor" ? "#f97316" :
                  selectedLead.category === "interior" ? "#eab308" : "#92400e"
              }}>
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-bold px-2 py-1 rounded-full text-white capitalize"
                    style={{
                      backgroundColor:
                        selectedLead.category === "architect" ? "#22c55e" :
                        selectedLead.category === "contractor" ? "#f97316" :
                        selectedLead.category === "interior" ? "#eab308" : "#92400e"
                    }}>
                    {selectedLead.category}
                  </span>
                  <h3 className="font-bold text-gray-800 text-base mt-2">{selectedLead.name}</h3>
                  <p className="text-gray-500 text-sm">📍 {selectedLead.address}</p>
                  <p className="text-gray-500 text-sm">📞 {selectedLead.phone}</p>
                </div>
                <button
                  onClick={() => setSelectedLead(null)}
                  className="text-gray-400 hover:text-gray-600 text-xl font-bold">×</button>
              </div>
              <button
                onClick={() => {
                  setCheckInTime(new Date().toISOString());
                  setShowVisitForm(true);
                }}
                className="mt-3 w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition">
                ✅ Add Visit
              </button>
            </div>
          )}

          {/* Visit Form */}
          {showVisitForm && selectedLead && (
            <div className="absolute bottom-0 left-0 right-0 z-50">
              <VisitForm
                lead={selectedLead}
                checkInTime={checkInTime}
                onClose={() => {
                  setShowVisitForm(false);
                  setSelectedLead(null);
                }}
                onSaved={() => {
                  setShowVisitForm(false);
                  setSelectedLead(null);
                }}
              />
            </div>
          )}

          {/* Legend */}
          <div className="absolute top-4 right-4 bg-white rounded-xl shadow-lg p-4 z-40">
            <p className="text-xs font-bold text-gray-600 mb-2 uppercase">Legend</p>
            {[
              { color: "#22c55e", label: "Architect" },
              { color: "#f97316", label: "Contractor" },
              { color: "#eab308", label: "Interior" },
              { color: "#92400e", label: "Builder" },
              { color: "#3b82f6", label: "Aap (You)" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 mb-1">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                <span className="text-xs text-gray-600">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}