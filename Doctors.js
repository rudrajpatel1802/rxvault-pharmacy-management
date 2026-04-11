import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, X, UserCheck } from 'lucide-react';
import { getDoctors, createDoctor, updateDoctor, deleteDoctor } from '../utils/api';
import toast from 'react-hot-toast';

const SPECS = ['General Physician', 'Cardiologist', 'Neurologist', 'Orthopedist', 'Dermatologist', 'Pediatrician', 'Gynecologist', 'Psychiatrist', 'Ophthalmologist', 'ENT Specialist'];
const EMPTY = { name: '', specialization: 'General Physician', license: '', phone: '', email: '' };

const SPEC_COLORS = { 'Cardiologist': 'badge-red', 'Neurologist': 'badge-purple', 'General Physician': 'badge-blue', 'Orthopedist': 'badge-yellow', 'Dermatologist': 'badge-green' };

function DoctorModal({ doctor, onClose, onSave }) {
  const [form, setForm] = useState(doctor || EMPTY);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const handleSubmit = () => {
    if (!form.name || !form.license) return toast.error('Name and license are required');
    onSave(form);
  };
  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">{doctor ? 'Edit Doctor' : 'Add New Doctor'}</div>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Dr. Anil Kumar" />
            </div>
            <div className="form-group">
              <label className="form-label">Specialization</label>
              <select className="form-select" value={form.specialization} onChange={e => set('specialization', e.target.value)}>
                {SPECS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">License No. *</label>
              <input className="form-input" value={form.license} onChange={e => set('license', e.target.value)} placeholder="MCI-12345" />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="9876543210" />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="doctor@hospital.com" />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>{doctor ? 'Update' : 'Add Doctor'}</button>
        </div>
      </div>
    </div>
  );
}

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);

  const load = () => getDoctors().then(setDoctors).catch(() => toast.error('Failed to load'));
  useEffect(() => { load(); }, []);

  const filtered = doctors.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.specialization.toLowerCase().includes(search.toLowerCase()) ||
    d.license.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (form) => {
    try {
      if (modal?.id) { await updateDoctor(modal.id, form); toast.success('Doctor updated!'); }
      else { await createDoctor(form); toast.success('Doctor added!'); }
      setModal(null); load();
    } catch { toast.error('Operation failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this doctor?')) return;
    try { await deleteDoctor(id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div className="fade-in">
      {modal !== null && <DoctorModal doctor={modal === 'add' ? null : modal} onClose={() => setModal(null)} onSave={handleSave} />}
      <div className="page-header">
        <div>
          <div className="page-title">Doctors</div>
          <div className="page-sub">{doctors.length} registered doctors</div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div className="search-bar">
            <Search size={15} />
            <input placeholder="Search doctors..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => setModal('add')}><Plus size={16} />Add Doctor</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {filtered.length === 0 ? (
          <div className="empty-state" style={{ gridColumn: '1/-1' }}><UserCheck size={36} /><h3>No doctors found</h3><p>Add your first doctor</p></div>
        ) : filtered.map(d => (
          <div key={d.id} className="card" style={{ position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: 'linear-gradient(90deg,#4f8ef7,#a56fff)' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 46, height: 46, borderRadius: 14, background: 'linear-gradient(135deg,#10d48e,#4f8ef7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700, color: '#fff' }}>
                  {d.name.replace('Dr. ', '')[0]}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{d.name}</div>
                  <span className={`badge ${SPEC_COLORS[d.specialization] || 'badge-blue'}`} style={{ marginTop: 4 }}>{d.specialization}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => setModal(d)}><Edit2 size={13} /></button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(d.id)}><Trash2 size={13} /></button>
              </div>
            </div>
            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', gap: 8, fontSize: 12.5 }}>
                <span style={{ color: 'var(--text3)', minWidth: 55 }}>License:</span>
                <span style={{ fontFamily: 'var(--mono)', color: 'var(--accent)' }}>{d.license}</span>
              </div>
              {d.phone && <div style={{ display: 'flex', gap: 8, fontSize: 12.5 }}>
                <span style={{ color: 'var(--text3)', minWidth: 55 }}>Phone:</span>
                <span>{d.phone}</span>
              </div>}
              {d.email && <div style={{ display: 'flex', gap: 8, fontSize: 12.5 }}>
                <span style={{ color: 'var(--text3)', minWidth: 55 }}>Email:</span>
                <span style={{ color: 'var(--text2)' }}>{d.email}</span>
              </div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
