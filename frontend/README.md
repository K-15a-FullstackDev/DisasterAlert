# DisasterAlert

A small full-stack project: relief locations map + live weather overlay.

## Why

Help visualize disaster relief sites (shelters, clinics, food centers) on a simple web map, with live weather info for each point.

## Tech

- **Frontend:** React 17, react-leaflet v3, axios
- **Backend:** Node.js (Express), file-based JSON store for MVP
- **Weather:** OpenWeather API (proxied through backend, cached)
- **Data:** Relief locations stored in `backend/data/relief.json`

## Features

- Add/list/update/delete relief locations (JSON file storage)
- GeoJSON feed for map display
- React map UI (Leaflet)
- Click marker → weather card (temp, wind, humidity, description)
- Search + filter relief points by type/text

## Run Locally

### Backend

```bash
cd backend
# .env
# PORT=4020
# OPENWEATHER_API_KEY=your-key
# OPENWEATHER_UNITS=metric
npm i
npm run dev
```
