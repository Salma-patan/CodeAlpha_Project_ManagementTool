import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ROLE_INFO = {
  admin: { label: 'Admin', icon: '👑', desc: 'Full access: manage all projects, users, and tasks' },
  team_leader: { label: 'Team Leader', icon: '🎯', desc: 'Create projects, assign and manage tasks for your team' },
  member: { label: 'Member', icon: '💻', desc: 'Work on assigned tasks, update status, add comments' },
  client: { label: 'Client', icon: '👁️', desc: 'View project progress, code, design and testing updates' },
};

const DEMO_ACCOUNTS = [
  { email: 'admin@projectflow.com', password: 'admin123', role: 'Admin' },
  { email: 'lead@projectflow.com', password: 'lead123', role: 'Team Leader' },
  { email: 'dev@projectflow.com', password: 'dev123', role: 'Member' },
  { email: 'client@projectflow.com', password: 'client123', role: 'Client' },
];

export default function Auth() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'member' });
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const getRoleDashboard = (role) => {
    const routes = { admin: '/dashboard', team_leader: '/dashboard', member: '/my-tasks', client: '/projects' };
    return routes[role] || '/dashboard';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let user;
      if (mode === 'login') {
        user = await login(form.email, form.password);
        toast.success(`Welcome back, ${user.name}!`);
      } else {
        if (!form.name.trim()) { toast.error('Name is required'); setLoading(false); return; }
        user = await register(form);
        toast.success(`Account created! Welcome, ${user.name}!`);
      }
      navigate(getRoleDashboard(user.role));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (acc) => {
    setForm(f => ({ ...f, email: acc.email, password: acc.password }));
    setMode('login');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg)' }}>
      {/* Left Panel */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', padding: '40px', background: 'var(--bg2)',
        borderRight: '1px solid var(--border)', maxWidth: '420px'
      }}>
        {/* Logo */}
        <div style={{ marginBottom: '40px', textAlign: 'center' }}>
          <div style={{
            width: 52, height: 52, background: 'linear-gradient(135deg, var(--primary), var(--purple))',
            borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, margin: '0 auto 12px', boxShadow: '0 4px 20px rgba(91,142,240,0.4)'
          }}>⚡</div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px' }}>ProjectFlow</h1>
          <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>Collaborative project management</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', background: 'var(--bg3)', borderRadius: 8, padding: 3, marginBottom: 4 }}>
            {['login', 'register'].map(m => (
              <button key={m} type="button" onClick={() => setMode(m)} style={{
                flex: 1, padding: '8px', border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 600,
                background: mode === m ? 'var(--primary)' : 'transparent',
                color: mode === m ? '#fff' : 'var(--text2)', cursor: 'pointer', transition: 'all 0.15s'
              }}>{m === 'login' ? 'Sign In' : 'Register'}</button>
            ))}
          </div>

          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)}
                placeholder="Your full name" required />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)}
              placeholder="you@company.com" required />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" value={form.password} onChange={e => set('password', e.target.value)}
              placeholder="••••••••" required minLength={6} />
          </div>

          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Your Role</label>
              <select className="form-input" value={form.role} onChange={e => set('role', e.target.value)}>
                {Object.entries(ROLE_INFO).map(([key, info]) => (
                  <option key={key} value={key}>{info.icon} {info.label}</option>
                ))}
              </select>
              <div style={{
                background: 'var(--bg3)', border: '1px solid var(--border)',
                borderRadius: 6, padding: '8px 12px', fontSize: 12, color: 'var(--text2)'
              }}>
                {ROLE_INFO[form.role]?.desc}
              </div>
            </div>
          )}

          <button className="btn btn-primary" type="submit" disabled={loading} style={{ marginTop: 4, justifyContent: 'center', padding: '11px' }}>
            {loading ? '⏳ Please wait...' : mode === 'login' ? '→ Sign In' : '→ Create Account'}
          </button>
        </form>

        {/* Demo accounts */}
        <div style={{ marginTop: 28, width: '100%' }}>
          <p style={{ fontSize: 11, color: 'var(--text3)', textAlign: 'center', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }}>
            Demo Accounts
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {DEMO_ACCOUNTS.map(acc => (
              <button key={acc.email} onClick={() => fillDemo(acc)} style={{
                background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 6,
                padding: '7px 10px', fontSize: 11, color: 'var(--text2)', cursor: 'pointer',
                textAlign: 'left', transition: 'all 0.15s'
              }}
                onMouseEnter={e => e.target.style.borderColor = 'var(--primary)'}
                onMouseLeave={e => e.target.style.borderColor = 'var(--border)'}
              >
                <div style={{ fontWeight: 600, color: 'var(--text)' }}>{acc.role}</div>
                <div style={{ marginTop: 1, fontSize: 10 }}>{acc.email}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Role showcase */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px 48px' }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 8 }}>
          Built for every role in your team
        </h2>
        <p style={{ color: 'var(--text2)', marginBottom: 36, fontSize: 15 }}>
          Each person sees exactly what they need, nothing more.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {Object.entries(ROLE_INFO).map(([key, info]) => (
            <div key={key} style={{
              display: 'flex', alignItems: 'flex-start', gap: 14, padding: '16px 18px',
              background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10,
              transition: 'border-color 0.15s'
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10, background: 'var(--bg3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0
              }}>{info.icon}</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{info.label}</div>
                <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 3 }}>{info.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
