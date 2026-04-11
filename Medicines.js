import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, X, Pill, AlertTriangle } from 'lucide-react';
import { getMedicines, createMedicine, updateMedicine, deleteMedicine } from '../utils/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['Analgesic', 'Antibiotic', 'Antidiabetic', 'Antihypertensive', 'Statin', 'Antihistamine', 'PPI', 'Antacid', 'Vitamin', 'Antifungal', 'Antiviral', 'Other'];
const EMPTY = { name: '', category: 'Analgesic', stock: '', price: '', manufacturer: '', expiryDate: '' };

function MedModal({ medicine, onClose, onSave }) {
  const [form, setForm] = useState(medicine || EMPTY);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const handleSubmit = () => {
    if (!form.name || !form.stock) return toast.error('Name and stock are required');
    onSave(form);
  };
  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">{medicine ? 'Edit Medicine' : 'Add Medicine'}</div>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Medicine Name *</label>
              <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Paracetamol 500mg" />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={e => set('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Manufacturer</label>
              <input className="form-input" value={form.manufacturer} onChange={e => set('manufacturer', e.target.value)} placeholder="e.g. Cipla" />
            </div>
            <div className="form-group">
              <label className="form-label">Stock (units) *</label>
              <input className="form-input" type="number" value={form.stock} onChange={e => set('stock', e.target.value)} placeholder="e.g. 100" />
            </div>
            <div className="form-group">
              <label className="form-label">Price (₹)</label>
              <input className="form-input" type="number" step="0.5" value={form.price} onChange={e => set('price', e.target.value)} placeholder="e.g. 5.50" />
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Expiry Date</label>
              <input className="form-input" type="date" value={form.expiryDate} onChange={e => set('expiryDate', e.target.value)} />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>{medicine ? 'Update' : 'Add Medicine'}</button>
        </div>
      </div>
    </div>
  );
}

const stockStatus = (stock) => {
  if (stock === 0) return { label: 'Out of Stock', cls: 'badge-red' };
  if (stock < 20) return { label: 'Low Stock', cls: 'badge-yellow' };
  return { label: 'In Stock', cls: 'badge-green' };
};

export default function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [modal, setModal] = useState(null);

  const load = () => getMedicines().then(setMedicines).catch(() => toast.error('Failed to load'));
  useEffect(() => { load(); }, []);

  const filtered = medicines.filter(m =>
    (m.name.toLowerCase().includes(search.toLowerCase()) || m.manufacturer?.toLowerCase().includes(search.toLowerCase())) &&
    (!filterCat || m.category === filterCat)
  );

  const handleSave = async (form) => {
    try {
      if (modal?.id) { await updateMedicine(modal.id, form); toast.success('Updated!'); }
      else { await createMedicine(form); toast.success('Medicine added!'); }
      setModal(null); load();
    } catch { toast.error('Operation failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this medicine?')) return;
    try { await deleteMedicine(id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const lowCount = medicines.filter(m => m.stock < 20).length;

  return (
    <div className="fade-in">
      {modal !== null && <MedModal medicine={modal === 'add' ? null : modal} onClose={() => setModal(null)} onSave={handleSave} />}

      {lowCount > 0 && (
        <div style={{ background: 'rgba(247,184,79,0.1)', border: '1px solid rgba(247,184,79,0.25)', borderRadius: 12, padding: '12px 16px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10, color: 'var(--yellow)', fontSize: 13 }}>
          <AlertTriangle size={16} />
          <strong>{lowCount} medicine{lowCount > 1 ? 's' : ''}</strong> running low on stock — please restock soon.
        </div>
      )}

      <div className="page-header">
        <div>
          <div className="page-title">Medicines</div>
          <div className="page-sub">{medicines.length} medicines in inventory</div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="search-bar">
            <Search size={15} />
            <input placeholder="Search medicines..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-select" style={{ width: 'auto', padding: '9px 14px' }} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => setModal('add')}><Plus size={16} />Add Medicine</button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Medicine</th>
              <th>Category</th>
              <th>Manufacturer</th>
              <th>Stock</th>
              <th>Price</th>
              <th>Expiry</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={8}><div className="empty-state"><Pill size={36} /><h3>No medicines found</h3><p>Add medicines to your inventory</p></div></td></tr>
            ) : filtered.map(m => {
              const { label, cls } = stockStatus(Number(m.stock));
              return (
                <tr key={m.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(165,111,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Pill size={14} color="#a56fff" />
                      </div>
                      <span style={{ fontWeight: 500 }}>{m.name}</span>
                    </div>
                  </td>
                  <td><span className="badge badge-blue">{m.category}</span></td>
                  <td style={{ color: 'var(--text2)' }}>{m.manufacturer || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 60, height: 4, borderRadius: 2, background: 'var(--border)' }}>
                        <div style={{ height: '100%', borderRadius: 2, width: `${Math.min(100, (m.stock / 200) * 100)}%`, background: m.stock < 20 ? 'var(--red)' : 'var(--green)', transition: 'width 0.3s' }} />
                      </div>
                      <span style={{ fontFamily: 'var(--mono)', fontSize: 12.5 }}>{m.stock}</span>
                    </div>
                  </td>
                  <td style={{ fontFamily: 'var(--mono)', color: 'var(--green)' }}>₹{m.price}</td>
                  <td style={{ color: 'var(--text2)', fontSize: 12.5 }}>{m.expiryDate || '—'}</td>
                  <td><span className={`badge ${cls}`}>{label}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setModal(m)}><Edit2 size={13} /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(m.id)}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
