import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const STATUS_COLORS = { active: 'var(--success)', paused: 'var(--warning)', completed: 'var(--text2)' };

function CreateProjectModal({ onClose, onCreated, users }) {
  const { API, user } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', description: '', members: [], clients: [], teamLeader: user.id });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const members_list = users.filter(u => ['member', 'team_leader'].includes(u.role));
  const client_list = users.filter(u => u.role === 'client');
  const leader_list = users.filter(u => ['team_leader', 'admin'].includes(u.role));

  const toggleMember = (id) => {
    setForm(f => ({ ...f, members: f.members.includes(id) ? f.members.filter(m => m !== id) : [...f.members, id] }));
  };
  const toggleClient = (id) => {
    setForm(f => ({ ...f, clients: f.clients.includes(id) ? f.clients.filter(c => c !== id) : [...f.clients, id] }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Project name required'); return; }
    setLoading(true);
    try {
      const res = await axios.post(`${API}/projects`, form);
      toast.success('Project created!');
      onCreated(res.data);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h3>📁 New Project</h3>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={submit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Project Name *</label>
              <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. E-Commerce Platform" required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" value={form.description} onChange={e => set('description', e.target.value)} placeholder="What is this project about?" />
            </div>
            <div className="form-group">
              <label className="form-label">Team Leader</label>
              <select className="form-input" value={form.teamLeader} onChange={e => set('teamLeader', e.target.value)}>
                {leader_list.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role.replace('_',' ')})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Team Members</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 140, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 6, padding: 8 }}>
                {members_list.map(u => (
                  <label key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13 }}>
                    <input type="checkbox" checked={form.members.includes(u.id)} onChange={() => toggleMember(u.id)} />
                    <div className="avatar avatar-sm">{u.avatar}</div>
                    {u.name} <span style={{ color: 'var(--text3)', fontSize: 11 }}>({u.role.replace('_',' ')})</span>
                  </label>
                ))}
                {members_list.length === 0 && <div style={{ fontSize: 12, color: 'var(--text3)' }}>No members registered yet</div>}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Clients (can view project)</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 120, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 6, padding: 8 }}>
                {client_list.map(u => (
                  <label key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13 }}>
                    <input type="checkbox" checked={form.clients.includes(u.id)} onChange={() => toggleClient(u.id)} />
                    <div className="avatar avatar-sm">{u.avatar}</div>
                    {u.name}
                  </label>
                ))}
                {client_list.length === 0 && <div style={{ fontSize: 12, color: 'var(--text3)' }}>No clients registered yet</div>}
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Creating...' : 'Create Project'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Projects() {
  const { user, API, can } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const toast = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, uRes] = await Promise.all([
          axios.get(`${API}/projects`),
          ['admin', 'team_leader'].includes(user.role) ? axios.get(`${API}/auth/users`) : Promise.resolve({ data: [] })
        ]);
        setProjects(pRes.data);
        setUsers(uRes.data);
      } finally { setLoading(false); }
    };
    fetchData();
  }, []);

  if (loading) return <div style={{ color: 'var(--text2)', padding: 40, textAlign: 'center' }}>Loading projects...</div>;

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800 }}>Projects</h1>
          <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 3 }}>{projects.length} project{projects.length !== 1 ? 's' : ''} found</p>
        </div>
        {(can('create_project')) && (
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>＋ New Project</button>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="card empty-state">
          <div className="icon">📁</div>
          <h3>No projects yet</h3>
          <p>{can('create_project') ? 'Create your first project to get started.' : 'No projects have been assigned to you yet.'}</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {projects.map(p => (
            <Link key={p.id} to={`/projects/${p.id}`} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ height: '100%', transition: 'border-color 0.15s, transform 0.15s', cursor: 'pointer' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 700 }}>{p.name}</h3>
                    <p style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4, lineHeight: 1.5 }}>{p.description || 'No description'}</p>
                  </div>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: STATUS_COLORS[p.status] || 'var(--text3)', marginTop: 4, flexShrink: 0, marginLeft: 8 }} />
                </div>

                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text2)', marginBottom: 5 }}>
                    <span>Progress</span><span>{p.progress}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${p.progress}%` }} />
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: 'var(--text2)' }}>
                  <span>📋 {p.taskCount} tasks · ✅ {p.doneCount} done</span>
                  <div style={{ display: 'flex' }}>
                    {(p.memberDetails || []).slice(0, 3).map((m, i) => (
                      <div key={m.id} className="avatar avatar-sm" title={m.name}
                        style={{ marginLeft: i > 0 ? -8 : 0, border: '2px solid var(--bg2)', zIndex: 3 - i }}>{m.avatar}</div>
                    ))}
                    {(p.memberDetails || []).length > 3 && (
                      <div className="avatar avatar-sm" style={{ marginLeft: -8, background: 'var(--bg3)', color: 'var(--text2)' }}>+{p.memberDetails.length - 3}</div>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {showCreate && (
        <CreateProjectModal
          onClose={() => setShowCreate(false)}
          onCreated={p => setProjects(prev => [p, ...prev])}
          users={users}
        />
      )}
    </div>
  );
}
