import axios from 'axios';

const API = axios.create({ baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api' });

export const getStats = () => API.get('/stats').then(r => r.data);

export const getPatients = () => API.get('/patients').then(r => r.data);
export const getPatient = id => API.get(`/patients/${id}`).then(r => r.data);
export const createPatient = d => API.post('/patients', d).then(r => r.data);
export const updatePatient = (id, d) => API.put(`/patients/${id}`, d).then(r => r.data);
export const deletePatient = id => API.delete(`/patients/${id}`).then(r => r.data);

export const getDoctors = () => API.get('/doctors').then(r => r.data);
export const createDoctor = d => API.post('/doctors', d).then(r => r.data);
export const updateDoctor = (id, d) => API.put(`/doctors/${id}`, d).then(r => r.data);
export const deleteDoctor = id => API.delete(`/doctors/${id}`).then(r => r.data);

export const getMedicines = () => API.get('/medicines').then(r => r.data);
export const createMedicine = d => API.post('/medicines', d).then(r => r.data);
export const updateMedicine = (id, d) => API.put(`/medicines/${id}`, d).then(r => r.data);
export const deleteMedicine = id => API.delete(`/medicines/${id}`).then(r => r.data);

export const getPrescriptions = () => API.get('/prescriptions').then(r => r.data);
export const getPrescription = id => API.get(`/prescriptions/${id}`).then(r => r.data);
export const createPrescription = d => API.post('/prescriptions', d).then(r => r.data);
export const updatePrescription = (id, d) => API.put(`/prescriptions/${id}`, d).then(r => r.data);
export const updatePrescriptionStatus = (id, status) => API.patch(`/prescriptions/${id}/status`, { status }).then(r => r.data);
export const deletePrescription = id => API.delete(`/prescriptions/${id}`).then(r => r.data);
