const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json({ limit: "32kb" }));

const allowedOrigins = new Set(
  (process.env.CORS_ALLOWED_ORIGINS || "")
    .split(",").map((value) => value.trim()).filter(Boolean)
);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(null, false);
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
    req.auth = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: process.env.JWT_ISSUER,
      audience: "healthtech-pharmacy-api"
    });
  } catch {
    return res.status(401).json({ error: "Invalid access token" });
  }

  const scopes = String(req.auth.scope || "").split(/\s+/);
  if (!scopes.includes("pharmacy:orders")) {
    return res.status(403).json({ error: "Insufficient permissions" });
  }
  return next();
}

app.post("/api/v1/external/pharmacy", requirePharmacyToken, (req, res) => {
  const { patientId, medicationId, quantity } = req.body;
  if (typeof patientId !== "string" || patientId.length > 40 ||
      typeof medicationId !== "string" || medicationId.length > 40 ||
      !Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
    return res.status(400).json({ error: "Invalid order data" });
  }

  return res.status(201).json({
    status: "accepted",
    demoOrder: { patientId, medicationId, quantity }
  });
});

app.listen(3007, "127.0.0.1", () => {
  console.log("Secure demo listening at http://127.0.0.1:3007");
});
