

const express = require('express');
const app = express();
app.use(express.json());


const patientsDB = {
  "1002": {
    patient_id: "1002",
    owner_user_id: "user_alice",
    full_name: "Demo Patient A",
    ic_number: "DEMO-ID-1002",
    diagnosis: "Demo diagnosis A",
    blood_type: "O+"
  },
  "1003": {
    patient_id: "1003",
    owner_user_id: "user_bob",
    full_name: "Demo Patient B",
    ic_number: "DEMO-ID-1003",
    diagnosis: "Demo diagnosis B",
    blood_type: "A-"
  }
};


const mockSession = {
  isAuthenticated: true,
  user_id: "user_alice",
  role: "patient"
};


app.get('/api/v1/patients/:id/profile', (req, res) => {
  if (!mockSession.isAuthenticated) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const patientId = req.params.id;
  const profile = patientsDB[patientId];

  if (!profile) {
    return res.status(404).json({ error: "Patient profile not found" });
  }

  return res.status(200).json({ status: "success", data: profile });
});


app.put('/api/v1/patients/:id/profile', (req, res) => {
  if (!mockSession.isAuthenticated) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const patientId = req.params.id;
  if (!patientsDB[patientId]) {
    return res.status(404).json({ error: "Patient profile not found" });
  }

  patientsDB[patientId] = { ...patientsDB[patientId], ...req.body };
  return res.status(200).json({ status: "updated", data: patientsDB[patientId] });
});

app.listen(3000, () => {
  console.log('Vulnerable HealthTech API running on http://localhost:3000');
});