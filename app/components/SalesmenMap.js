"use client";

import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";

const onlineIcon = L.divIcon({
  className: "",
  html: `<div style="
    width: 20px; height: 20px;
    background: #22c55e;
    border: 3px solid white;
    border-radius: 50%;
    box-shadow: 0 0 0 3px rgba(34,197,94,0.3);
  "></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const offlineIcon = L.divIcon({
  className: "",
  html: `<div style="
    width: 16px; height: 16px;
    background: #9ca3af;
    border: 3px solid white;
    border-radius: 50%;
  "></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function AutoCenter({ locations }) {
  const map = useMap();
  useEffect(() => {
    const online = locations.filter(l => l.isOnline && l.lat && l.lng);
    if (online.length > 0) {
      map.setView([online[0].lat, online[0].lng], 12);
    }
  }, [locations]);
  return null;
}

export default function SalesmenMap({ locations, salesmen }) {
  const defaultCenter = [28.6139, 77.209];

  return (
    <MapContainer
      center={defaultCenter}
      zoom={11}
      style={{ height: "100%", width: "100%", borderRadius: "12px", zIndex: 0 }}>
      <TileLayer
        attribution='&copy; OpenStreetMap'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      <AutoCenter locations={locations} />

      {locations.map(location => {
        if (!location.lat || !location.lng) return null;
        const salesman = salesmen.find(s => s.id === location.id);
        const name = salesman?.name || salesman?.email?.split("@")[0] || "Salesman";

        return (
          <Marker
            key={location.id}
            position={[location.lat, location.lng]}
            icon={location.isOnline ? onlineIcon : offlineIcon}>
            <Popup>
              <div className="text-sm">
                <p className="font-bold">{name}</p>
                <p className="text-gray-500 text-xs">{salesman?.email}</p>
                <p className={`text-xs font-medium mt-1 ${location.isOnline ? "text-green-600" : "text-gray-500"}`}>
                  {location.isOnline ? "🟢 Online" : "⚫ Offline"}
                </p>
                <p className="text-gray-400 text-xs">
                  Updated: {new Date(location.updatedAt).toLocaleTimeString("en-IN")}
                </p>
                <button
                  onClick={() => window.open(
                    `https://www.google.com/maps?q=${location.lat},${location.lng}`,
                    "_blank"
                  )}
                  className="mt-2 text-blue-600 text-xs underline">
                  View on Google Maps
                </button>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}