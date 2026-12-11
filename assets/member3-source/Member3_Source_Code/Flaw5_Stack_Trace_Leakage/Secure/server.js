
const express = require("express");

const app = express();

app.use(express.json());

const patients = [
  { id: 1, name: "Patient A" },
  { id: 2, name: "Patient B" }
];

app.get("/api/v1/patients/:id", (req, res, next) => {
  try {
    const patientId = Number(req.params.id);

    if (patientId === 999) {
      throw new Error(
        "Database connection failed: HealthTech_DB"
      );
    }

    const patient = patients.find(
      p => p.id === patientId
    );

    if (!patient) {
      return res.status(404).json({
        error: "Patient not found"
      });
    }

    res.json(patient);

  } catch (error) {
    next(error);
  }
});

app.use((err, req, res, next) => {

    console.error("Internal Server Error:", err.stack);

    res.status(500).json({
        error: "An unexpected error occurred. Please try again later."
    });

});

app.listen(3003, () => {
    console.log("Secure server running on port 3003");
});
