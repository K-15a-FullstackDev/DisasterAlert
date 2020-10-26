import React from "react";
import ReliefMap from "./components/ReliefMap";
import "./index.css";

export default function App() {
  return (
    <div
      style={{
        maxWidth: 1000,
        margin: "16px auto",
        padding: "0 12px",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <h1>DisasterAlert</h1>
      <p style={{ marginTop: -8, opacity: 0.8 }}>
        Relief locations map with live data from /relief/.geojson
      </p>
      <ReliefMap />
    </div>
  );
}
