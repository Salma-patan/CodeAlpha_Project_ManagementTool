import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ icon, label, value, color }) => (
  <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
    <div style={{ width: 48, height: 48, borderRadius: 12, background: `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{icon}</div>
    <div>
      <div style={{ fontSize: 24, fontWeight: 800 }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--text2)' }}>{label}</div>
    </div>
  </div>
);

export default function Dashboard() {
  const { user, API } = useAuth();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/projects`),
      axios.get(`${API}/tasks/my`)
    ]).then(([pRes, tRes]) => {
      setProjects(pRes.data);
      setTasks(tRes.data);
    }).finally(() => setLoading(false));
  }, []);

  const todayTasks = tasks.filter(t => {
    if (!t.dueDate) return false;
    const due = new Date(t.dueDate);
    const today = new Date();
    return due.toDateString() === today.toDateString();
  });

  const overdue = tasks.filter(t => {
    if (!t.dueDate || t.status === 'done') return false;
    return new Date(t.dueDate) < new Date();
  });

  const byStatus = {
    todo: tasks.filter(t => t.status === 'todo').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    done: tasks.filter(t => t.status === 'done').length,
  };

  if (loading) return <div style={{ color: 'var(--text2)', padding: 40, textAlign: 'center' }}>Loading dashboard...</div>;

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user.name.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
        <StatCard icon="📁" label="Active Projects" value={projects.filter(p => p.status === 'active').length} color="var(--primary)" />
        <StatCard icon="✅" label="Tasks To Do" value={byStatus.todo} color="var(--warning)" />
        <StatCard icon="⚡" label="In Progress" value={byStatus.in_progress} color="var(--primary)" />
        <StatCard icon="🏆" label="Completed" value={byStatus.done} color="var(--success)" />
        {overdue.length > 0 && <StatCard icon="⚠️" label="Overdue" value={overdue.length} color="var(--danger)" />}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Recent Projects */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700 }}>Recent Projects</h3>
            <Link to="/projects" style={{ fontSize: 12, color: 'var(--primary)' }}>View all →</Link>
          </div>
          {projects.length === 0 ? (
            <div className="empty-state"><div className="icon">📁</div><h3>No projects yet</h3></div>
          ) : projects.slice(0, 4).map(p => (
            <Link key={p.id} to={`/projects/${p.id}`} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '10px 0', borderBottom: '1px solid var(--border)', gap: 12
            }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>{p.taskCount} tasks · {p.progress}% done</div>
              </div>
              <div style={{ width: 60 }}>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${p.progress}%` }} />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* My Tasks */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700 }}>My Tasks</h3>
            <Link to="/my-tasks" style={{ fontSize: 12, color: 'var(--primary)' }}>View all →</Link>
          </div>
          {tasks.length === 0 ? (
            <div className="empty-state"><div className="icon">✅</div><h3>No tasks assigned</h3></div>
          ) : tasks.filter(t => t.status !== 'done').slice(0, 5).map(t => (
            <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
              <span className={`badge badge-${t.priority}`} style={{ flexShrink: 0 }}>{t.priority}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.title}</div>
                <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 1 }}>{t.projectName}</div>
              </div>
              <span className={`badge badge-${t.status}`}>{t.status.replace('_', ' ')}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Overdue Alert */}
      {overdue.length > 0 && (
        <div style={{
          background: 'var(--danger-dim)', border: '1px solid rgba(248,113,113,0.3)',
          borderRadius: 10, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12
        }}>
          <span style={{ fontSize: 20 }}>⚠️</span>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--danger)' }}>
              {overdue.length} overdue task{overdue.length > 1 ? 's' : ''}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>
              {overdue.map(t => t.title).join(', ')}
            </div>
          </div>
          <Link to="/my-tasks" className="btn btn-sm" style={{ marginLeft: 'auto', background: 'var(--danger)', color: '#fff', border: 'none' }}>View Tasks</Link>
        </div>
      )}
    </div>
  );
}
