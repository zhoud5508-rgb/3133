const express = require('express');
const app = express();
app.use(express.json());

const patientsDB = {
  "1002": {
    patient_id: "1002",
    owner_user_id: "user_alice",
    assigned_doctor_id: "dr_kumar",
    full_name: "Demo Patient A",
    ic_number: "DEMO-ID-1002",
    diagnosis: "Demo diagnosis A",
    blood_type: "O+"
  },
  "1003": {
    patient_id: "1003",
    owner_user_id: "user_bob",
    assigned_doctor_id: "dr_siti",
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


function enforcePatientAccessControl(req, res, next) {
  if (!mockSession || !mockSession.isAuthenticated) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const targetPatientId = req.params.id;
  const record = patientsDB[targetPatientId];

  if (!record) {
    return res.status(404).json({ error: "Patient profile not found" });
  }

  const { user_id, role } = mockSession;

 
  if (role === 'patient') {
    if (record.owner_user_id !== user_id) {
      return res.status(403).json({
        error: "Forbidden: You are not authorized to access or modify another patient's profile."
      });
    }
  } else if (role === 'doctor') {
    if (record.assigned_doctor_id !== user_id) {
      return res.status(403).json({
        error: "Forbidden: Patient is not assigned to your care."
      });
    }
  } else if (role !== 'admin') {
    return res.status(403).json({ error: "Forbidden: Insufficient role permissions." });
  }

  req.patientRecord = record;
  next();
}


app.get('/api/v1/patients/:id/profile', enforcePatientAccessControl, (req, res) => {
  return res.status(200).json({ status: "success", data: req.patientRecord });
});


app.put('/api/v1/patients/:id/profile', enforcePatientAccessControl, (req, res) => {
  const { full_name, blood_type } = req.body;
  if (full_name) req.patientRecord.full_name = full_name;
  if (blood_type) req.patientRecord.blood_type = blood_type;

  return res.status(200).json({ status: "updated", data: req.patientRecord });
});

app.listen(3000, () => {
  console.log('Secure HealthTech API running on http://localhost:3000');
});