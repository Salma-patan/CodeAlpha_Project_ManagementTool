import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ROLE_INFO = {
  admin: { label: 'Admin', icon: '👑', color: 'var(--danger)' },
  team_leader: { label: 'Team Leader', icon: '🎯', color: 'var(--purple)' },
  member: { label: 'Member', icon: '💻', color: 'var(--primary)' },
  client: { label: 'Client', icon: '👁️', color: 'var(--orange)' },
};

export default function Users() {
  const { API, user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  useEffect(() => {
    if (!['admin', 'team_leader'].includes(user.role)) { navigate('/dashboard'); return; }
    axios.get(`${API}/auth/users`).then(r => setUsers(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const counts = {
    all: users.length,
    admin: users.filter(u => u.role === 'admin').length,
    team_leader: users.filter(u => u.role === 'team_leader').length,
    member: users.filter(u => u.role === 'member').length,
    client: users.filter(u => u.role === 'client').length,
  };

  if (loading) return <div style={{ color: 'var(--text2)', padding: 40, textAlign: 'center' }}>Loading users...</div>;

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 20, fontWeight: 800 }}>Team Members</h1>
        <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 3 }}>{users.length} registered users</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {Object.entries(ROLE_INFO).map(([role, info]) => (
          <div key={role} className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 16 }}>
            <div style={{ fontSize: 24 }}>{info.icon}</div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800 }}>{counts[role]}</div>
              <div style={{ fontSize: 11, color: info.color, fontWeight: 600 }}>{info.label}s</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input className="form-input" style={{ width: 240 }} value={search}
          onChange={e => setSearch(e.target.value)} placeholder="🔍 Search by name or email..." />
        <div style={{ display: 'flex', gap: 6 }}>
          {['all', 'admin', 'team_leader', 'member', 'client'].map(r => (
            <button key={r} onClick={() => setRoleFilter(r)} style={{
              padding: '6px 12px', borderRadius: 20, border: '1px solid',
              fontSize: 11, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
              background: roleFilter === r ? 'var(--primary)' : 'var(--bg2)',
              color: roleFilter === r ? '#fff' : 'var(--text2)',
              borderColor: roleFilter === r ? 'var(--primary)' : 'var(--border)',
            }}>{r === 'all' ? 'All' : ROLE_INFO[r]?.label} ({counts[r]})</button>
          ))}
        </div>
      </div>

      {/* User Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg3)' }}>
              {['User', 'Email', 'Role', 'Joined'].map(h => (
                <th key={h} style={{ padding: '11px 16px', textAlign: 'left', fontWeight: 600, fontSize: 12, color: 'var(--text2)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={4} style={{ padding: 40, textAlign: 'center', color: 'var(--text2)' }}>No users found</td></tr>
            ) : filtered.map(u => {
              const roleInfo = ROLE_INFO[u.role];
              return (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar avatar-md" style={{ background: `${roleInfo?.color}22`, color: roleInfo?.color, border: `1.5px solid ${roleInfo?.color}44` }}>{u.avatar}</div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{u.name}</div>
                        {u.id === user.id && <div style={{ fontSize: 10, color: 'var(--primary)' }}>● You</div>}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text2)' }}>{u.email}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span className={`badge badge-${u.role}`}>{roleInfo?.icon} {roleInfo?.label}</span>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text2)', fontSize: 12 }}>
                    {new Date(u.createdAt).toLocaleDateString()}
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
