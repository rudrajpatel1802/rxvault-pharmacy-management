import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, X, User } from 'lucide-react';
import { getPatients, createPatient, updatePatient, deletePatient } from '../utils/api';
import toast from 'react-hot-toast';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const EMPTY = { name: '', age: '', phone: '', email: '', bloodGroup: 'O+', address: '' };

function PatientModal({ patient, onClose, onSave }) {
  const [form, setForm] = useState(patient || EMPTY);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const handleSubmit = () => {
    if (!form.name || !form.phone) return toast.error('Name and phone are required');
    onSave(form);
  };
  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">{patient ? 'Edit Patient' : 'Add New Patient'}</div>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Rahul Sharma" />
            </div>
            <div className="form-group">
              <label className="form-label">Age</label>
              <input className="form-input" type="number" value={form.age} onChange={e => set('age', e.target.value)} placeholder="e.g. 35" />
            </div>
            <div className="form-group">
              <label className="form-label">Phone *</label>
              <input className="form-input" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="9876543210" />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="patient@email.com" />
            </div>
            <div className="form-group">
              <label className="form-label">Blood Group</label>
              <select className="form-select" value={form.bloodGroup} onChange={e => set('bloodGroup', e.target.value)}>
                {BLOOD_GROUPS.map(g => <option key={g}>{g}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <input className="form-input" value={form.address} onChange={e => set('address', e.target.value)} placeholder="City, State" />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>{patient ? 'Update' : 'Add Patient'}</button>
        </div>
      </div>
    </div>
  );
}

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'add' | patient object

  const load = () => getPatients().then(setPatients).catch(() => toast.error('Failed to load patients'));
  useEffect(() => { load(); }, []);

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search) ||
    p.email?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (form) => {
    try {
      if (modal?.id) { await updatePatient(modal.id, form); toast.success('Patient updated!'); }
      else { await createPatient(form); toast.success('Patient added!'); }
      setModal(null); load();
    } catch { toast.error('Operation failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this patient?')) return;
    try { await deletePatient(id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const bloodBadge = bg => {
    const colors = { 'O+': 'badge-green', 'A+': 'badge-blue', 'B+': 'badge-purple', 'AB+': 'badge-yellow' };
    return colors[bg] || 'badge-red';
  };

  return (
    <div className="fade-in">
      {modal !== null && (
        <PatientModal patient={modal === 'add' ? null : modal} onClose={() => setModal(null)} onSave={handleSave} />
      )}
      <div className="page-header">
        <div>
          <div className="page-title">Patients</div>
          <div className="page-sub">{patients.length} registered patients</div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div className="search-bar">
            <Search size={15} />
            <input placeholder="Search patients..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => setModal('add')}><Plus size={16} />Add Patient</button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Patient</th>
              <th>Age</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Blood Group</th>
              <th>Address</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7}><div className="empty-state"><User size={36} /><h3>No patients found</h3><p>Add your first patient to get started</p></div></td></tr>
            ) : filtered.map(p => (
              <tr key={p.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: 'linear-gradient(135deg,#4f8ef7,#a56fff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#fff' }}>
                      {p.name[0]}
                    </div>
                    <span style={{ fontWeight: 500 }}>{p.name}</span>
                  </div>
                </td>
                <td>{p.age || '—'}</td>
                <td style={{ fontFamily: 'var(--mono)', fontSize: 12.5 }}>{p.phone}</td>
                <td style={{ color: 'var(--text2)' }}>{p.email || '—'}</td>
                <td><span className={`badge ${bloodBadge(p.bloodGroup)}`}>{p.bloodGroup}</span></td>
                <td style={{ color: 'var(--text2)' }}>{p.address || '—'}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setModal(p)}><Edit2 size={13} /></button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}><Trash2 size={13} /></button>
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
