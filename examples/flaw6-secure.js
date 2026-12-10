// Secure pattern for Flaw 6 (Express + cors + jsonwebtoken).
// CORS limits browser origins; JWT verification protects the endpoint.
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const app = express();
app.use(express.json({ limit: "32kb" }));
const allowedOrigins = new Set((process.env.CORS_ALLOWED_ORIGINS || "")
  .split(",").map((origin) => origin.trim()).filter(Boolean));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error("Origin not allowed"));
  },
  methods: ["POST", "OPTIONS"],
  allowedHeaders: ["Authorization", "Content-Type"],
  credentials: false,
  maxAge: 600
}));
function requirePharmacyToken(req, res, next) {
  const match = /^Bearer\s+(.+)$/i.exec(req.get("authorization") || "");
  if (!match) return res.status(401).json({ error: "Authentication required" });
  try {
    req.auth = jwt.verify(match[1], process.env.JWT_PUBLIC_KEY, {
      algorithms: ["RS256"], issuer: process.env.JWT_ISSUER,
      audience: "healthtech-pharmacy-api"
    });
  } catch {
    return res.status(401).json({ error: "Invalid access token" });
  }
  if (!String(req.auth.scope || "").split(/\s+/).includes("pharmacy:orders")) {
    return res.status(403).json({ error: "Insufficient permissions" });
  }
  next();
}
app.post("/api/v1/external/pharmacy", requirePharmacyToken, async (req, res, next) => {
  try {
    const { patientId, medicationId, quantity } = req.body;
    if (typeof patientId !== "string" || typeof medicationId !== "string" ||
        !Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      return res.status(400).json({ error: "Invalid order data" });
    }
    const order = await createPharmacyOrder({ patientId, medicationId, quantity });
    return res.status(201).json({ status: "accepted", orderId: order.id });
  } catch (error) { return next(error); }
});
// Register after routes: log details internally; return generic errors to clients.
app.use((error, req, res, next) => {
  console.error("Pharmacy API request failed", { requestId: req.id });
  res.status(500).json({ error: "Internal server error" });
});


