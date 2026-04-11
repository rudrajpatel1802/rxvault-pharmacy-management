import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, X, ClipboardList, CheckCircle, Clock, XCircle, Eye, Printer } from 'lucide-react';
import { getPrescriptions, getPatients, getDoctors, getMedicines, createPrescription, updatePrescription, updatePrescriptionStatus, deletePrescription } from '../utils/api';
import toast from 'react-hot-toast';

const EMPTY_MED = { medicineId: '', medicineName: '', dosage: '', frequency: 'Twice daily', duration: '', quantity: '' };
const FREQS = ['Once daily', 'Twice daily', 'Three times daily', 'Four times daily', 'As needed', 'Every 6 hours', 'Every 8 hours', 'At bedtime'];

function PrescriptionModal({ prescription, patients, doctors, medicines, onClose, onSave }) {
  const [form, setForm] = useState(prescription ? {
    patientId: prescription.patientId, doctorId: prescription.doctorId, date: prescription.date,
    diagnosis: prescription.diagnosis || '', notes: prescription.notes || '',
    medicines: prescription.medicines || [{ ...EMPTY_MED }]
  } : { patientId: '', doctorId: '', date: new Date().toISOString().split('T')[0], diagnosis: '', notes: '', medicines: [{ ...EMPTY_MED }] });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setMed = (i, k, v) => setForm(f => { const ms = [...f.medicines]; ms[i] = { ...ms[i], [k]: v }; return { ...f, medicines: ms }; });
  const addMed = () => setForm(f => ({ ...f, medicines: [...f.medicines, { ...EMPTY_MED }] }));
  const removeMed = (i) => setForm(f => ({ ...f, medicines: f.medicines.filter((_, j) => j !== i) }));

  const onMedSelect = (i, medId) => {
    const med = medicines.find(m => m.id === medId);
    if (med) setForm(f => { const ms = [...f.medicines]; ms[i] = { ...ms[i], medicineId: med.id, medicineName: med.name }; return { ...f, medicines: ms }; });
  };

  const handleSubmit = () => {
    if (!form.patientId || !form.doctorId || !form.date) return toast.error('Patient, doctor and date are required');
    if (form.medicines.some(m => !m.medicineId)) return toast.error('Please select all medicines');
    const total = form.medicines.reduce((s, m) => {
      const med = medicines.find(x => x.id === m.medicineId);
      return s + (med ? med.price * (Number(m.quantity) || 1) : 0);
    }, 0);
    onSave({ ...form, totalAmount: Math.round(total * 100) / 100 });
  };

  return (
    <div className="modal-overlay">
      <div className="modal modal-lg">
        <div className="modal-header">
          <div className="modal-title">{prescription ? 'Edit Prescription' : 'New Prescription'}</div>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <div className="form-grid-3">
            <div className="form-group">
              <label className="form-label">Patient *</label>
              <select className="form-select" value={form.patientId} onChange={e => set('patientId', e.target.value)}>
                <option value="">Select patient</option>
                {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Doctor *</label>
              <select className="form-select" value={form.doctorId} onChange={e => set('doctorId', e.target.value)}>
                <option value="">Select doctor</option>
                {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Date *</label>
              <input className="form-input" type="date" value={form.date} onChange={e => set('date', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Diagnosis</label>
            <input className="form-input" value={form.diagnosis} onChange={e => set('diagnosis', e.target.value)} placeholder="e.g. Fever, Type 2 Diabetes" />
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <label className="form-label" style={{ margin: 0 }}>Prescribed Medicines</label>
              <button className="btn btn-ghost btn-sm" onClick={addMed}><Plus size={13} />Add Medicine</button>
            </div>
            {form.medicines.map((m, i) => (
              <div key={i} className="med-row">
                <div className="med-row-header">
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)' }}>Medicine #{i + 1}</span>
                  {form.medicines.length > 1 && <button className="btn btn-danger btn-sm" onClick={() => removeMed(i)}><X size={12} /></button>}
                </div>
                <div className="form-grid">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Medicine</label>
                    <select className="form-select" value={m.medicineId} onChange={e => onMedSelect(i, e.target.value)}>
                      <option value="">Select medicine</option>
                      {medicines.map(med => <option key={med.id} value={med.id}>{med.name} (Stock: {med.stock})</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Dosage</label>
                    <input className="form-input" value={m.dosage} onChange={e => setMed(i, 'dosage', e.target.value)} placeholder="e.g. 1 tablet" />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Frequency</label>
                    <select className="form-select" value={m.frequency} onChange={e => setMed(i, 'frequency', e.target.value)}>
                      {FREQS.map(f => <option key={f}>{f}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Duration</label>
                    <input className="form-input" value={m.duration} onChange={e => setMed(i, 'duration', e.target.value)} placeholder="e.g. 7 days" />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Quantity</label>
                    <input className="form-input" type="number" value={m.quantity} onChange={e => setMed(i, 'quantity', e.target.value)} placeholder="e.g. 14" />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="form-group">
            <label className="form-label">Notes / Instructions</label>
            <textarea className="form-textarea" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Special instructions, dietary advice, follow-up..." />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>{prescription ? 'Update' : 'Create Prescription'}</button>
        </div>
      </div>
    </div>
  );
}

function ViewModal({ prescription, onClose, onDispense }) {
  if (!prescription) return null;
  const p = prescription;
  return (
    <div className="modal-overlay">
      <div className="modal modal-lg">
        <div className="modal-header">
          <div>
            <div className="modal-title">{p.prescriptionNumber}</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 3 }}>Issued: {p.date}</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => window.print()}><Printer size={14} />Print</button>
            <button className="modal-close" onClick={onClose}><X size={18} /></button>
          </div>
        </div>
        <div className="modal-body">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div style={{ background: 'var(--bg2)', borderRadius: 10, padding: 14, border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Patient</div>
              <div style={{ fontWeight: 600 }}>{p.patient?.name}</div>
              <div style={{ fontSize: 12.5, color: 'var(--text2)', marginTop: 4 }}>Age: {p.patient?.age} • {p.patient?.bloodGroup}</div>
              <div style={{ fontSize: 12.5, color: 'var(--text2)' }}>{p.patient?.phone}</div>
            </div>
            <div style={{ background: 'var(--bg2)', borderRadius: 10, padding: 14, border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Doctor</div>
              <div style={{ fontWeight: 600 }}>{p.doctor?.name}</div>
              <div style={{ fontSize: 12.5, color: 'var(--text2)', marginTop: 4 }}>{p.doctor?.specialization}</div>
              <div style={{ fontSize: 12, color: 'var(--accent)', fontFamily: 'var(--mono)' }}>{p.doctor?.license}</div>
            </div>
          </div>
          {p.diagnosis && <div style={{ marginBottom: 16, padding: 12, background: 'rgba(79,142,247,0.08)', borderRadius: 10, border: '1px solid rgba(79,142,247,0.2)' }}>
            <span style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Diagnosis: </span>
            <span style={{ fontWeight: 600, color: 'var(--accent2)' }}>{p.diagnosis}</span>
          </div>}
          <div style={{ fontWeight: 600, marginBottom: 10, fontSize: 13 }}>Prescribed Medicines</div>
          {p.medicines?.map((m, i) => (
            <div key={i} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px', marginBottom: 8, display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: 10, alignItems: 'center' }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{m.medicineName}</div>
              <div style={{ fontSize: 12, color: 'var(--text2)' }}>{m.dosage}</div>
              <div style={{ fontSize: 12, color: 'var(--text2)' }}>{m.frequency}</div>
              <div style={{ fontSize: 12, color: 'var(--text2)' }}>{m.duration}</div>
              <div style={{ fontSize: 12, fontFamily: 'var(--mono)', color: 'var(--green)' }}>Qty: {m.quantity}</div>
            </div>
          ))}
          {p.notes && <div style={{ marginTop: 14, padding: 12, background: 'var(--bg2)', borderRadius: 10, border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Notes</div>
            <div style={{ fontSize: 13, color: 'var(--text2)' }}>{p.notes}</div>
          </div>}
          <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: 12, color: 'var(--text3)' }}>Total Amount: </span>
              <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--green)', fontFamily: 'var(--mono)' }}>₹{p.totalAmount}</span>
            </div>
            <span className={`badge ${p.status === 'dispensed' ? 'badge-green' : p.status === 'cancelled' ? 'badge-red' : 'badge-yellow'}`} style={{ fontSize: 13, padding: '6px 14px' }}>{p.status}</span>
          </div>
        </div>
        <div className="modal-footer">
          {p.status === 'pending' && <>
            <button className="btn btn-danger" onClick={() => onDispense(p.id, 'cancelled')}><XCircle size={15} />Cancel Rx</button>
            <button className="btn btn-success" onClick={() => onDispense(p.id, 'dispensed')}><CheckCircle size={15} />Dispense</button>
          </>}
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [modal, setModal] = useState(null);
  const [viewRx, setViewRx] = useState(null);

  const load = async () => {
    const [rxs, ps, ds, ms] = await Promise.all([getPrescriptions(), getPatients(), getDoctors(), getMedicines()]);
    setPrescriptions(rxs); setPatients(ps); setDoctors(ds); setMedicines(ms);
  };
  useEffect(() => { load().catch(() => toast.error('Failed to load')); }, []);

  const filtered = prescriptions.filter(rx =>
    (rx.prescriptionNumber?.toLowerCase().includes(search.toLowerCase()) ||
     rx.patient?.name?.toLowerCase().includes(search.toLowerCase()) ||
     rx.doctor?.name?.toLowerCase().includes(search.toLowerCase())) &&
    (!filterStatus || rx.status === filterStatus)
  );

  const handleSave = async (form) => {
    try {
      if (modal?.id) { await updatePrescription(modal.id, form); toast.success('Updated!'); }
      else { await createPrescription(form); toast.success('Prescription created!'); }
      setModal(null); load();
    } catch { toast.error('Operation failed'); }
  };

  const handleDispense = async (id, status) => {
    try {
      await updatePrescriptionStatus(id, status);
      toast.success(status === 'dispensed' ? '✅ Dispensed!' : 'Cancelled');
      setViewRx(null); load();
    } catch { toast.error('Failed to update'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this prescription?')) return;
    try { await deletePrescription(id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div className="fade-in">
      {modal !== null && <PrescriptionModal prescription={modal === 'add' ? null : modal} patients={patients} doctors={doctors} medicines={medicines} onClose={() => setModal(null)} onSave={handleSave} />}
      {viewRx && <ViewModal prescription={viewRx} onClose={() => setViewRx(null)} onDispense={handleDispense} />}

      <div className="page-header">
        <div>
          <div className="page-title">Prescriptions</div>
          <div className="page-sub">{prescriptions.length} total • {prescriptions.filter(r => r.status === 'pending').length} pending</div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="search-bar">
            <Search size={15} />
            <input placeholder="Search prescriptions..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-select" style={{ width: 'auto', padding: '9px 14px' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="dispensed">Dispensed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button className="btn btn-primary" onClick={() => setModal('add')}><Plus size={16} />New Prescription</button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Rx Number</th>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Date</th>
              <th>Diagnosis</th>
              <th>Medicines</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={9}><div className="empty-state"><ClipboardList size={36} /><h3>No prescriptions found</h3><p>Create your first prescription</p></div></td></tr>
            ) : filtered.map(rx => (
              <tr key={rx.id}>
                <td><span style={{ fontFamily: 'var(--mono)', fontSize: 12.5, color: 'var(--accent)' }}>{rx.prescriptionNumber}</span></td>
                <td style={{ fontWeight: 500 }}>{rx.patient?.name || '—'}</td>
                <td style={{ color: 'var(--text2)' }}>{rx.doctor?.name || '—'}</td>
                <td style={{ color: 'var(--text2)', fontSize: 12.5 }}>{rx.date}</td>
                <td style={{ color: 'var(--text2)', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis' }}>{rx.diagnosis || '—'}</td>
                <td><span className="badge badge-purple">{rx.medicines?.length || 0} med{rx.medicines?.length !== 1 ? 's' : ''}</span></td>
                <td style={{ fontFamily: 'var(--mono)', color: 'var(--green)' }}>₹{rx.totalAmount || 0}</td>
                <td>
                  <span className={`badge ${rx.status === 'dispensed' ? 'badge-green' : rx.status === 'cancelled' ? 'badge-red' : 'badge-yellow'}`}>
                    {rx.status === 'dispensed' ? <CheckCircle size={10} /> : rx.status === 'cancelled' ? <XCircle size={10} /> : <Clock size={10} />}
                    {rx.status}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-ghost btn-sm" title="View" onClick={() => setViewRx(rx)}><Eye size={13} /></button>
                    <button className="btn btn-ghost btn-sm" title="Edit" onClick={() => setModal(rx)}><Edit2 size={13} /></button>
                    <button className="btn btn-danger btn-sm" title="Delete" onClick={() => handleDelete(rx.id)}><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
