import React, { useEffect, useState } from "react";
import api from "../api";

export default function WeatherCard({ lat, lon }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const { data } = await api.get("/weather", { params: { lat, lon } });
        if (mounted) setData(data);
      } catch (e) {
        if (mounted) setError("Failed to fetch weather");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [lat, lon]);

  if (loading) return <div>Loading weather…</div>;
  if (error) return <div style={{ color: "red" }}>{error}</div>;
  if (!data) return null;

  return (
    <div style={{ fontSize: "0.85rem", marginTop: 4 }}>
      <div>
        <strong>Weather</strong>
      </div>
      <div>
        {data.weather?.main} — {data.weather?.description}
      </div>
      <div>
        🌡 Temp: {data.main?.temp} °C (feels {data.main?.feels_like} °C)
      </div>
      <div>💨 Wind: {data.wind?.speed} m/s</div>
      <div>💧 Humidity: {data.main?.humidity}%</div>
    </div>
  );
}
