const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "32kb" }));

app.post("/api/v1/external/pharmacy", (req, res) => {
  const { patientId, medicationId, quantity } = req.body;
  return res.status(201).json({
    status: "accepted",
    demoOrder: { patientId, medicationId, quantity }
  });
});

app.listen(3006, "127.0.0.1", () => {
  console.log("Vulnerable demo listening at http://127.0.0.1:3006");
});
