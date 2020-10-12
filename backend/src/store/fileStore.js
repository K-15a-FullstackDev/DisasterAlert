const fs = require("fs");
const path = require("path");

function resolveDataPath(file) {
  // store files in ../data relative to this module
  return path.join(__dirname, "..", "..", "data", file);
}

function readJson(file) {
  const p = resolveDataPath(file);
  if (!fs.existsSync(p)) return null;
  const raw = fs.readFileSync(p, "utf8");
  try {
    return JSON.parse(raw || "[]");
  } catch (e) {
    console.error("[fileStore] JSON parse error for", file, e.message);
    return [];
  }
}

// atomic write: write to temp, then rename
function writeJson(file, data) {
  const p = resolveDataPath(file);
  const dir = path.dirname(p);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const tmp = p + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, p);
}

module.exports = { readJson, writeJson };
