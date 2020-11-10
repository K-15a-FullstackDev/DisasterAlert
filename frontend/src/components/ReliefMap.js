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

function FitToData({ features }) {
  const map = useMap();
  useEffect(() => {
    if (!features?.length) return;
    const bounds = L.latLngBounds(
      features.map((f) => (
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
      ))
    );
    map.fitBounds(bounds.pad(0.2));
  }, [features, map]);
  return null;
}

export default function ReliefMap() {
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/relief/.geojson");
      setFeatures(data.features || []);
    } catch (e) {
      console.error(e);
      setFeatures([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const center = [17.385, 78.4867]; // default center (e.g., Hyderabad), will auto-fit when data loads

  return (
    <div>
      <div style={{ display: "flex", gap: 8, margin: "8px 0" }}>
        <button onClick={load} disabled={loading}>
          {loading ? "Loading…" : "Refresh"}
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
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
