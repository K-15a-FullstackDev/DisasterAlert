import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import api from "../api";
import WeatherCard from "./WeatherCard";

// Fix default marker icons path for CRA
import iconUrl from "leaflet/dist/images/marker-icon.png";
import icon2xUrl from "leaflet/dist/images/marker-icon-2x.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";
const DefaultIcon = L.icon({
  iconUrl,
  iconRetinaUrl: icon2xUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

// Auto-fit map bounds when features change
function FitToData({ features }) {
  const map = useMap();
  useEffect(() => {
    if (!features?.length) return;
    const bounds = L.latLngBounds(
      features.map((f) =>
        L.latLng(f.geometry.coordinates[1], f.geometry.coordinates[0])
      )
    );
    map.fitBounds(bounds.pad(0.2));
  }, [features, map]);
  return null;
}

export default function ReliefMap() {
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");

  async function load() {
    setLoading(true);
    try {
      const params = {};
      if (query.trim()) params.q = query.trim();
      if (type) params.type = type;

      // fetch list endpoint instead of geojson to apply filters
      const { data } = await api.get("/relief", { params });

      // turn into GeoJSON-like features so map rendering still works
      const features = (data.items || []).map((p) => ({
        type: "Feature",
        geometry: {
          type: "Point",
          coordinates: [p.lng, p.lat],
        },
        properties: p,
      }));
      setFeatures(features);
    } catch (e) {
      console.error(e);
      setFeatures([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once on mount

  const center = [17.385, 78.4867]; // default center (Hyderabad), will auto-fit when data loads

  return (
    <div>
      {/* Filter controls */}
      <div
        style={{ display: "flex", gap: 8, margin: "8px 0", flexWrap: "wrap" }}
      >
        <input
          type="text"
          placeholder="Search by name/notes…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ flex: "1 1 200px", padding: 4 }}
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          style={{ padding: 4 }}
        >
          <option value="">All types</option>
          <option value="shelter">Shelter</option>
          <option value="clinic">Clinic</option>
          <option value="food">Food</option>
        </select>
        <button onClick={load} disabled={loading}>
          {loading ? "Loading…" : "Apply"}
        </button>
        <span style={{ opacity: 0.7 }}>
          Showing {features.length} locations
        </span>
      </div>

      <MapContainer
        center={center}
        zoom={10}
        style={{ height: "70vh", width: "100%", borderRadius: 8 }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitToData features={features} />
        {features.map((f) => {
          const [lng, lat] = f.geometry.coordinates;
          const p = f.properties || {};
          return (
            <Marker key={p.id} position={[lat, lng]}>
              <Popup>
                <div style={{ maxWidth: 220 }}>
                  <strong>{p.name || "Relief Location"}</strong>
                  <br />
                  {p.type ? (
                    <>
                      Type: {p.type}
                      <br />
                    </>
                  ) : null}
                  {p.notes ? (
                    <>
                      {p.notes}
                      <br />
                    </>
                  ) : null}
                  <small>
                    {new Date(p.updatedAt || p.createdAt).toLocaleString()}
                  </small>
                  <hr />
                  <WeatherCard lat={lat} lon={lng} />
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
