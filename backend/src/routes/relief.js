const express = require("express");
const router = express.Router();
const { readJson, writeJson } = require("../store/fileStore");

// ---------- helpers ----------
function validateLocation(body) {
  const errors = [];
  if (!body.name || typeof body.name !== "string" || !body.name.trim())
    errors.push("name is required");
  if (typeof body.lat !== "number") errors.push("lat must be a number");
  if (typeof body.lng !== "number") errors.push("lng must be a number");
  if (body.type && typeof body.type !== "string")
    errors.push("type must be a string");
  if (body.notes && typeof body.notes !== "string")
    errors.push("notes must be a string");
  return errors;
}
function genId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
function loadAll() {
  return readJson("relief.json") || [];
}
function saveAll(list) {
  writeJson("relief.json", list);
}
function findIndexById(list, id) {
  return list.findIndex((x) => String(x.id) === String(id));
}

// ---------- routes ----------

// LIST with simple filters: ?type=&q=
router.get("/", (req, res) => {
  const all = loadAll();
  const { type, q } = req.query;

  let items = all;
  if (type)
    items = items.filter(
      (x) => (x.type || "").toLowerCase() === String(type).toLowerCase()
    );
  if (q && q.trim()) {
    const s = q.trim().toLowerCase();
    items = items.filter(
      (x) =>
        (x.name && x.name.toLowerCase().includes(s)) ||
        (x.notes && x.notes.toLowerCase().includes(s))
    );
  }
  res.json({ total: items.length, items });
});

// CREATE
router.post("/", (req, res) => {
  const errors = validateLocation(req.body || {});
  if (errors.length) return res.status(400).json({ errors });

  const all = loadAll();
  const doc = {
    id: genId(),
    name: req.body.name.trim(),
    lat: Number(req.body.lat),
    lng: Number(req.body.lng),
    type: (req.body.type || "").trim(),
    notes: (req.body.notes || "").trim(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  all.push(doc);
  saveAll(all);
  res.status(201).json(doc);
});

// UPDATE (partial)
router.put("/:id", (req, res) => {
  const all = loadAll();
  const idx = findIndexById(all, req.params.id);
  if (idx === -1) return res.status(404).json({ error: "not found" });

  const current = all[idx];
  const next = { ...current };

  if (req.body.name != null) {
    if (typeof req.body.name !== "string" || !req.body.name.trim()) {
      return res.status(400).json({ error: "name must be a non-empty string" });
    }
    next.name = req.body.name.trim();
  }
  if (req.body.lat != null) {
    const n = Number(req.body.lat);
    if (Number.isNaN(n))
      return res.status(400).json({ error: "lat must be a number" });
    next.lat = n;
  }
  if (req.body.lng != null) {
    const n = Number(req.body.lng);
    if (Number.isNaN(n))
      return res.status(400).json({ error: "lng must be a number" });
    next.lng = n;
  }
  if (req.body.type != null) {
    if (typeof req.body.type !== "string")
      return res.status(400).json({ error: "type must be a string" });
    next.type = req.body.type.trim();
  }
  if (req.body.notes != null) {
    if (typeof req.body.notes !== "string")
      return res.status(400).json({ error: "notes must be a string" });
    next.notes = req.body.notes.trim();
  }

  next.updatedAt = new Date().toISOString();
  all[idx] = next;
  saveAll(all);
  res.json(next);
});

// DELETE
router.delete("/:id", (req, res) => {
  const all = loadAll();
  const idx = findIndexById(all, req.params.id);
  if (idx === -1) return res.status(404).json({ error: "not found" });

  all.splice(idx, 1);
  saveAll(all);
  res.status(204).end();
});

// GEOJSON feed
router.get("/.geojson", (_req, res) => {
  const all = loadAll();
  const features = all.map((p) => ({
    type: "Feature",
    geometry: { type: "Point", coordinates: [p.lng, p.lat] },
    properties: {
      id: p.id,
      name: p.name,
      type: p.type || "",
      notes: p.notes || "",
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    },
  }));
  res.json({ type: "FeatureCollection", features });
});

module.exports = router;
