require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const reliefRouter = require("./routes/relief");
app.use("/relief", reliefRouter);

const weatherRouter = require("./routes/weather");
app.use("/weather", weatherRouter);

// health
app.get("/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// (Step 1 later): add /relief endpoints (JSON store)
// (Step 4 later): add /weather proxy

const PORT = process.env.PORT || 4020;
app.listen(PORT, () => {
  console.log(`DisasterAlert API running on http://localhost:${PORT}`);
});
