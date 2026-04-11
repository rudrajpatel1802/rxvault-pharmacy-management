const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

// ─── In-memory database ───────────────────────────────────────────────────────
let patients = [
  { id: 'p1', name: 'Rahul Sharma', age: 45, phone: '9876543210', email: 'rahul@example.com', bloodGroup: 'O+', address: 'Mumbai, Maharashtra', createdAt: new Date().toISOString() },
  { id: 'p2', name: 'Priya Mehta', age: 32, phone: '9123456780', email: 'priya@example.com', bloodGroup: 'A+', address: 'Pune, Maharashtra', createdAt: new Date().toISOString() },
  { id: 'p3', name: 'Amit Patel', age: 60, phone: '9988776655', email: 'amit@example.com', bloodGroup: 'B-', address: 'Thane, Maharashtra', createdAt: new Date().toISOString() },
];

let doctors = [
  { id: 'd1', name: 'Dr. Anil Kumar', specialization: 'Cardiologist', license: 'MCI-12345', phone: '9111222333', email: 'anil@hospital.com' },
  { id: 'd2', name: 'Dr. Sunita Rao', specialization: 'General Physician', license: 'MCI-67890', phone: '9444555666', email: 'sunita@hospital.com' },
  { id: 'd3', name: 'Dr. Ravi Verma', specialization: 'Neurologist', license: 'MCI-11223', phone: '9777888999', email: 'ravi@hospital.com' },
];

let medicines = [
  { id: 'm1', name: 'Paracetamol 500mg', category: 'Analgesic', stock: 250, price: 2.5, manufacturer: 'Cipla', expiryDate: '2026-12-31' },
  { id: 'm2', name: 'Amoxicillin 250mg', category: 'Antibiotic', stock: 120, price: 8.0, manufacturer: 'Sun Pharma', expiryDate: '2026-06-30' },
  { id: 'm3', name: 'Metformin 500mg', category: 'Antidiabetic', stock: 80, price: 5.5, manufacturer: 'Dr. Reddy\'s', expiryDate: '2027-03-31' },
  { id: 'm4', name: 'Atorvastatin 10mg', category: 'Statin', stock: 60, price: 12.0, manufacturer: 'Zydus', expiryDate: '2027-01-31' },
  { id: 'm5', name: 'Cetirizine 10mg', category: 'Antihistamine', stock: 200, price: 3.0, manufacturer: 'Mankind', expiryDate: '2026-09-30' },
  { id: 'm6', name: 'Omeprazole 20mg', category: 'PPI', stock: 15, price: 6.5, manufacturer: 'Cipla', expiryDate: '2026-08-31' },
];

let prescriptions = [
  {
    id: 'rx1', prescriptionNumber: 'RX-2024-001', patientId: 'p1', doctorId: 'd1',
    date: '2024-12-01', status: 'dispensed',
    medicines: [{ medicineId: 'm1', medicineName: 'Paracetamol 500mg', dosage: '1 tablet', frequency: 'Twice daily', duration: '5 days', quantity: 10 }],
    diagnosis: 'Fever and headache', notes: 'Take after meals', totalAmount: 25,
    createdAt: '2024-12-01T10:00:00Z'
  },
  {
    id: 'rx2', prescriptionNumber: 'RX-2024-002', patientId: 'p2', doctorId: 'd2',
    date: '2024-12-10', status: 'pending',
    medicines: [{ medicineId: 'm3', medicineName: 'Metformin 500mg', dosage: '1 tablet', frequency: 'Once daily', duration: '30 days', quantity: 30 }],
    diagnosis: 'Type 2 Diabetes', notes: 'Monitor blood sugar weekly', totalAmount: 165,
    createdAt: '2024-12-10T09:30:00Z'
  },
];

// ─── Helper ───────────────────────────────────────────────────────────────────
const genRxNumber = () => `RX-${new Date().getFullYear()}-${String(prescriptions.length + 1).padStart(3, '0')}`;

// ─── Stats ───────────────────────────────────────────────────────────────────
app.get('/api/stats', (req, res) => {
  const lowStock = medicines.filter(m => m.stock < 20).length;
  const pending = prescriptions.filter(p => p.status === 'pending').length;
  const dispensed = prescriptions.filter(p => p.status === 'dispensed').length;
  const today = new Date().toISOString().split('T')[0];
  const todayRx = prescriptions.filter(p => p.date === today).length;
  res.json({ totalPatients: patients.length, totalDoctors: doctors.length, totalMedicines: medicines.length, totalPrescriptions: prescriptions.length, lowStockAlerts: lowStock, pendingPrescriptions: pending, dispensedToday: todayRx, totalRevenue: prescriptions.reduce((s, p) => s + (p.totalAmount || 0), 0) });
});

// ─── Patients ─────────────────────────────────────────────────────────────────
app.get('/api/patients', (req, res) => res.json(patients));
app.get('/api/patients/:id', (req, res) => {
  const p = patients.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  const rxList = prescriptions.filter(rx => rx.patientId === p.id);
  res.json({ ...p, prescriptions: rxList });
});
app.post('/api/patients', (req, res) => {
  const p = { id: uuidv4(), ...req.body, createdAt: new Date().toISOString() };
  patients.push(p); res.status(201).json(p);
});
app.put('/api/patients/:id', (req, res) => {
  const i = patients.findIndex(x => x.id === req.params.id);
  if (i === -1) return res.status(404).json({ error: 'Not found' });
  patients[i] = { ...patients[i], ...req.body };
  res.json(patients[i]);
});
app.delete('/api/patients/:id', (req, res) => {
  patients = patients.filter(x => x.id !== req.params.id);
  res.json({ message: 'Deleted' });
});

// ─── Doctors ──────────────────────────────────────────────────────────────────
app.get('/api/doctors', (req, res) => res.json(doctors));
app.post('/api/doctors', (req, res) => {
  const d = { id: uuidv4(), ...req.body };
  doctors.push(d); res.status(201).json(d);
});
app.put('/api/doctors/:id', (req, res) => {
  const i = doctors.findIndex(x => x.id === req.params.id);
  if (i === -1) return res.status(404).json({ error: 'Not found' });
  doctors[i] = { ...doctors[i], ...req.body };
  res.json(doctors[i]);
});
app.delete('/api/doctors/:id', (req, res) => {
  doctors = doctors.filter(x => x.id !== req.params.id);
  res.json({ message: 'Deleted' });
});

// ─── Medicines ────────────────────────────────────────────────────────────────
app.get('/api/medicines', (req, res) => res.json(medicines));
app.post('/api/medicines', (req, res) => {
  const m = { id: uuidv4(), ...req.body };
  medicines.push(m); res.status(201).json(m);
});
app.put('/api/medicines/:id', (req, res) => {
  const i = medicines.findIndex(x => x.id === req.params.id);
  if (i === -1) return res.status(404).json({ error: 'Not found' });
  medicines[i] = { ...medicines[i], ...req.body };
  res.json(medicines[i]);
});
app.delete('/api/medicines/:id', (req, res) => {
  medicines = medicines.filter(x => x.id !== req.params.id);
  res.json({ message: 'Deleted' });
});

// ─── Prescriptions ────────────────────────────────────────────────────────────
app.get('/api/prescriptions', (req, res) => {
  const enriched = prescriptions.map(rx => ({
    ...rx,
    patient: patients.find(p => p.id === rx.patientId),
    doctor: doctors.find(d => d.id === rx.doctorId),
  }));
  res.json(enriched);
});
app.get('/api/prescriptions/:id', (req, res) => {
  const rx = prescriptions.find(x => x.id === req.params.id);
  if (!rx) return res.status(404).json({ error: 'Not found' });
  res.json({ ...rx, patient: patients.find(p => p.id === rx.patientId), doctor: doctors.find(d => d.id === rx.doctorId) });
});
app.post('/api/prescriptions', (req, res) => {
  const rx = { id: uuidv4(), prescriptionNumber: genRxNumber(), status: 'pending', ...req.body, createdAt: new Date().toISOString() };
  prescriptions.push(rx); res.status(201).json(rx);
});
app.put('/api/prescriptions/:id', (req, res) => {
  const i = prescriptions.findIndex(x => x.id === req.params.id);
  if (i === -1) return res.status(404).json({ error: 'Not found' });
  prescriptions[i] = { ...prescriptions[i], ...req.body };
  res.json(prescriptions[i]);
});
app.patch('/api/prescriptions/:id/status', (req, res) => {
  const rx = prescriptions.find(x => x.id === req.params.id);
  if (!rx) return res.status(404).json({ error: 'Not found' });
  rx.status = req.body.status;
  if (req.body.status === 'dispensed') {
    rx.medicines.forEach(m => {
      const med = medicines.find(x => x.id === m.medicineId);
      if (med) med.stock = Math.max(0, med.stock - m.quantity);
    });
  }
  res.json(rx);
});
app.delete('/api/prescriptions/:id', (req, res) => {
  prescriptions = prescriptions.filter(x => x.id !== req.params.id);
  res.json({ message: 'Deleted' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Pharmacy API running on http://localhost:${PORT}`));
