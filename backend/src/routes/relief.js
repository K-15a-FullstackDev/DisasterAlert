const express = require("express");
const router = express.Router();
const { readJson, writeJson } = require("../store/fileStore");

// Basic validator
function validateLocation(body) {
  const errors = [];
  if (!body.name || typeof body.name !== "string" || !body.name.trim())
    errors.push("name is required");
  if (typeof body.lat !== "number") errors.push("lat must be a number");
  if (typeof body.lng !== "number") errors.push("lng must be a number");
  // optional fields
  if (body.type && typeof body.type !== "string")
    errors.push("type must be a string");
  if (body.notes && typeof body.notes !== "string")
    errors.push("notes must be a string");
  return errors;
}

function genId() {
  // simple unique-ish id: timestamp + random
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * GET /relief
 * Optional filters:
 *   ?type=<string>
 *   ?q=<search text> (matches name or notes, case-insensitive)
 */
router.get("/", (req, res) => {
  const all = readJson("relief.json") || [];
  const { type, q } = req.query;

  let items = all;
  if (type) {
    items = items.filter(
      (x) => (x.type || "").toLowerCase() === String(type).toLowerCase()
    );
  }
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

/**
 * POST /relief
 * body: { name: string, lat: number, lng: number, type?: string, notes?: string }
 */
router.post("/", (req, res) => {
  const errors = validateLocation(req.body || {});
  if (errors.length) return res.status(400).json({ errors });

  const all = readJson("relief.json") || [];
  const doc = {
    id: genId(),
    name: req.body.name.trim(),
    lat: Number(req.body.lat),
    lng: Number(req.body.lng),
    type: (req.body.type || "").trim(), // e.g., "shelter", "clinic", "food"
    notes: (req.body.notes || "").trim(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  all.push(doc);
  writeJson("relief.json", all);
  res.status(201).json(doc);
});

module.exports = router;
