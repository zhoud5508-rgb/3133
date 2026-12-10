// DEMONSTRATION ONLY — never deploy this vulnerable pattern.
const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());
app.post("/api/v1/external/pharmacy", async (req, res) => {
  // Missing JWT verification and caller authorization.
  const order = await createPharmacyOrder(req.body);
  res.json({ status: "accepted", order });
});

