"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const CATEGORY_COLORS = {
  architect: "#22c55e",
  contractor: "#f97316",
  interior: "#eab308",
  builder: "#92400e",
};

const createDotIcon = (color) =>
  L.divIcon({
    className: "",
    html: `<div style="
      width:16px;height:16px;
      background:${color};
      border:3px solid white;
      border-radius:50%;
      box-shadow:0 2px 6px rgba(0,0,0,0.4);
    "></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });

const currentIcon = L.divIcon({
  className: "",
  html: `<div style="
    width:18px;height:18px;
    background:#3b82f6;
    border:3px solid white;
    border-radius:50%;
    box-shadow:0 0 0 4px rgba(59,130,246,0.3);
  "></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => { map.setView(center, 13); }, [center]);
  return null;
}

export default function MapComponent({ currentLocation, leads, onLeadClick }) {
  return (
    <MapContainer
      center={[currentLocation.lat, currentLocation.lng]}
      zoom={13}
      style={{ height: "100%", width: "100%",  zIndex :0}}
    >
      <TileLayer
        attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <RecenterMap center={[currentLocation.lat, currentLocation.lng]} />

      {/* Aap yahan hain */}
      <Marker position={[currentLocation.lat, currentLocation.lng]} icon={currentIcon}>
        <Popup>📍 Aap yahan hain</Popup>
      </Marker>

      {/* 5km Circle */}
      <Circle
        center={[currentLocation.lat, currentLocation.lng]}
        radius={5000}
        pathOptions={{
          color: "#3b82f6",
          fillColor: "#3b82f6",
          fillOpacity: 0.05,
          weight: 2,
        }}
      />

      {/* Lead Markers */}
      {leads.map((lead) => (
        <Marker
          key={lead.id}
          position={[lead.lat, lead.lng]}
          icon={createDotIcon(CATEGORY_COLORS[lead.category])}
          eventHandlers={{ click: () => onLeadClick(lead) }}
        />
      ))}
    </MapContainer>
  );
}