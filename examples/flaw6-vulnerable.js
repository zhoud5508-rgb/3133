const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());
app.post("/api/v1/external/pharmacy", async (req, res) => {
  const order = await createPharmacyOrder(req.body);
  res.json({ status: "accepted", order });
});
