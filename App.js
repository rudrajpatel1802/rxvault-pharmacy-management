import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Doctors from './pages/Doctors';
import Medicines from './pages/Medicines';
import Prescriptions from './pages/Prescriptions';
import {
  LayoutDashboard, Users, UserCheck, Pill, ClipboardList,
  Menu, X, Activity, ChevronRight
} from 'lucide-react';
import './App.css';

const NAV = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/patients', icon: Users, label: 'Patients' },
  { path: '/doctors', icon: UserCheck, label: 'Doctors' },
  { path: '/medicines', icon: Pill, label: 'Medicines' },
  { path: '/prescriptions', icon: ClipboardList, label: 'Prescriptions' },
];

function Sidebar({ open, setOpen }) {
  return (
    <>
      {open && <div className="sidebar-overlay" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-icon"><Activity size={22} /></div>
          <div className="logo-text">
            <span className="logo-name">RxVault</span>
            <span className="logo-sub">Pharmacy System</span>
          </div>
        </div>
        <nav className="sidebar-nav">
          {NAV.map(({ path, icon: Icon, label }) => (
            <NavLink key={path} to={path} end={path === '/'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setOpen(false)}>
              <Icon size={18} />
              <span>{label}</span>
              <ChevronRight size={14} className="nav-arrow" />
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="version-badge">v1.0.0 • Mumbai, IN</div>
        </div>
      </aside>
    </>
  );
}

function Header({ setOpen }) {
  const location = useLocation();
  const current = NAV.find(n => n.path === location.pathname || (location.pathname.startsWith(n.path) && n.path !== '/'));
  return (
    <header className="topbar">
      <button className="menu-btn" onClick={() => setOpen(o => !o)}><Menu size={20} /></button>
      <div className="topbar-title">{current?.label || 'Dashboard'}</div>
      <div className="topbar-right">
        <div className="admin-badge">
          <div className="admin-avatar">A</div>
          <span>Admin</span>
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <Router>
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e2130', color: '#e2e8f0', border: '1px solid #2d3448', borderRadius: '12px' } }} />
      <div className="app-shell">
        <Sidebar open={open} setOpen={setOpen} />
        <div className="main-area">
          <Header setOpen={setOpen} />
          <main className="content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/patients" element={<Patients />} />
              <Route path="/doctors" element={<Doctors />} />
              <Route path="/medicines" element={<Medicines />} />
              <Route path="/prescriptions" element={<Prescriptions />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}
