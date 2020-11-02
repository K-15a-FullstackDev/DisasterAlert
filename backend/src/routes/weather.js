const express = require("express");
const axios = require("axios");
const router = express.Router();

// tiny in-memory cache (per lat/lon rounded to 2 decimals) for 60s
const cache = new Map();
const TTL_MS = 60 * 1000;

function keyFor(lat, lon) {
  // round to 2 decimals to avoid key explosion (≈1km precision)
  const la = Math.round(Number(lat) * 100) / 100;
  const lo = Math.round(Number(lon) * 100) / 100;
  return `${la},${lo}`;
}

/**
 * GET /weather?lat=<num>&lon=<num>
 * Proxies to OpenWeather Current Weather Data API.
 * Returns a trimmed payload we control.
 */
router.get("/", async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (lat == null || lon == null) {
      return res.status(400).json({ error: "lat and lon are required" });
    }
    const k = keyFor(lat, lon);
    const hit = cache.get(k);
    const now = Date.now();
    if (hit && now - hit.t < TTL_MS) {
      return res.json(hit.data);
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;
    const units = process.env.OPENWEATHER_UNITS || "metric";
    if (!apiKey)
      return res.status(500).json({ error: "missing OPENWEATHER_API_KEY" });

    // OpenWeather Current Weather endpoint
    const url = "https://api.openweathermap.org/data/2.5/weather";
    const { data } = await axios.get(url, {
      params: { lat, lon, appid: apiKey, units },
    });

    // normalize minimal fields we need
    const out = {
      coord: data.coord, // { lon, lat }
      name: data.name,
      weather: Array.isArray(data.weather) ? data.weather[0] : null, // { main, description, icon }
      main: data.main, // { temp, feels_like, temp_min, temp_max, pressure, humidity }
      wind: data.wind, // { speed, deg, gust? }
      clouds: data.clouds,
      sys: data.sys, // { country, sunrise, sunset }
      dt: data.dt, // unix ts
      units,
    };

    cache.set(k, { t: now, data: out });
    res.json(out);
  } catch (err) {
    console.error(
      "[weather] error",
      err?.response?.status,
      err?.response?.data || err.message
    );
    // bubble up OpenWeather errors in a controlled way
    const code = err?.response?.status || 500;
    res.status(code).json({ error: "weather fetch failed", code });
  }
});

module.exports = router;
