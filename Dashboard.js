import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { Users, UserCheck, Pill, ClipboardList, AlertTriangle, Clock, CheckCircle, TrendingUp } from 'lucide-react';
import { getStats, getPrescriptions, getMedicines } from '../utils/api';

const COLORS = ['#4f8ef7', '#10d48e', '#a56fff', '#f7b84f', '#f74fa0'];

const monthlyData = [
  { m: 'Aug', rx: 45, rev: 12400 }, { m: 'Sep', rx: 52, rev: 14200 },
  { m: 'Oct', rx: 48, rev: 13100 }, { m: 'Nov', rx: 61, rev: 16800 },
  { m: 'Dec', rx: 73, rev: 19200 }, { m: 'Jan', rx: 58, rev: 15900 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1e2338', border: '1px solid #252a40', borderRadius: 10, padding: '10px 14px', fontSize: 13 }}>
      <p style={{ color: '#8892a4', marginBottom: 4 }}>{label}</p>
      {payload.map(p => <p key={p.name} style={{ color: p.color }}>₹{p.value?.toLocaleString()}</p>)}
    </div>
  );
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [medicines, setMedicines] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getStats(), getMedicines(), getPrescriptions()]).then(([s, m, p]) => {
      setStats(s); setMedicines(m); setPrescriptions(p); setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const lowStock = medicines.filter(m => m.stock < 20);
  const recent = prescriptions.slice(-5).reverse();
  const catData = medicines.reduce((acc, m) => {
    const found = acc.find(a => a.name === m.category);
    if (found) found.value++; else acc.push({ name: m.category, value: 1 });
    return acc;
  }, []);

  const statCards = stats ? [
    { label: 'Total Patients', value: stats.totalPatients, icon: Users, color: '#4f8ef7', bg: 'rgba(79,142,247,0.12)' },
    { label: 'Total Doctors', value: stats.totalDoctors, icon: UserCheck, color: '#10d48e', bg: 'rgba(16,212,142,0.12)' },
    { label: 'Medicines', value: stats.totalMedicines, icon: Pill, color: '#a56fff', bg: 'rgba(165,111,255,0.12)' },
    { label: 'Prescriptions', value: stats.totalPrescriptions, icon: ClipboardList, color: '#f7b84f', bg: 'rgba(247,184,79,0.12)' },
    { label: 'Low Stock Alerts', value: stats.lowStockAlerts, icon: AlertTriangle, color: '#f75a5a', bg: 'rgba(247,90,90,0.12)' },
    { label: 'Pending', value: stats.pendingPrescriptions, icon: Clock, color: '#f74fa0', bg: 'rgba(247,79,160,0.12)' },
    { label: 'Dispensed Today', value: stats.dispensedToday, icon: CheckCircle, color: '#10d48e', bg: 'rgba(16,212,142,0.12)' },
    { label: 'Total Revenue', value: `₹${(stats.totalRevenue || 0).toLocaleString()}`, icon: TrendingUp, color: '#4fd4f7', bg: 'rgba(79,212,247,0.12)' },
  ] : [];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-sub">Welcome back — here's your pharmacy overview</div>
        </div>
      </div>

      {loading ? <p style={{ color: 'var(--text2)' }}>Loading...</p> : (
        <>
          <div className="stats-grid">
            {statCards.map(s => (
              <div className="stat-card" key={s.label}>
                <div className="stat-icon" style={{ background: s.bg }}>
                  <s.icon size={20} color={s.color} />
                </div>
                <div>
                  <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
            <div className="card">
              <div style={{ fontWeight: 600, marginBottom: 18, fontSize: 14 }}>Monthly Revenue</div>
              <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyData}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f8ef7" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#4f8ef7" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="m" tick={{ fill: '#5a6580', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#5a6580', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="rev" stroke="#4f8ef7" strokeWidth={2} fill="url(#revGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div style={{ fontWeight: 600, marginBottom: 18, fontSize: 14 }}>Medicine Categories</div>
              {catData.length > 0 ? (
                <div className="chart-wrapper" style={{ display: 'flex', alignItems: 'center' }}>
                  <ResponsiveContainer width="60%" height="100%">
                    <PieChart>
                      <Pie data={catData} dataKey="value" cx="50%" cy="50%" outerRadius={80} innerRadius={45}>
                        {catData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ flex: 1 }}>
                    {catData.map((c, i) => (
                      <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <div style={{ width: 10, height: 10, borderRadius: 3, background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                        <span style={{ fontSize: 12, color: 'var(--text2)' }}>{c.name}</span>
                        <span style={{ marginLeft: 'auto', fontSize: 12, fontWeight: 600 }}>{c.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : <p style={{ color: 'var(--text3)', fontSize: 13 }}>No data</p>}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div className="card">
              <div style={{ fontWeight: 600, marginBottom: 14, fontSize: 14 }}>Recent Prescriptions</div>
              {recent.length === 0 ? <p style={{ color: 'var(--text3)', fontSize: 13 }}>No prescriptions yet</p> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {recent.map(rx => (
                    <div key={rx.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', background: 'var(--bg2)', borderRadius: 10, border: '1px solid var(--border)' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{rx.prescriptionNumber}</div>
                        <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{rx.patient?.name || 'Unknown'} • {rx.date}</div>
                      </div>
                      <span className={`badge ${rx.status === 'dispensed' ? 'badge-green' : rx.status === 'cancelled' ? 'badge-red' : 'badge-yellow'}`}>{rx.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <div style={{ fontWeight: 600, marginBottom: 14, fontSize: 14, color: 'var(--red)' }}>⚠ Low Stock Alerts</div>
              {lowStock.length === 0
                ? <p style={{ color: 'var(--green)', fontSize: 13 }}>✓ All medicines are well-stocked</p>
                : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {lowStock.map(m => (
                      <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: 'rgba(247,90,90,0.06)', borderRadius: 10, border: '1px solid rgba(247,90,90,0.2)' }}>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>{m.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text3)' }}>{m.manufacturer}</div>
                        </div>
                        <span className="badge badge-red">{m.stock} left</span>
                      </div>
                    ))}
                  </div>
                )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
