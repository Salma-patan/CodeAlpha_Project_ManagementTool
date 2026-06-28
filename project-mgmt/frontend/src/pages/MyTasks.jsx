import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function MyTasks() {
  const { API, user } = useAuth();
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [comment, setComment] = useState({});
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    axios.get(`${API}/tasks/my`)
      .then(r => setTasks(r.data))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (taskId, status) => {
    try {
      await axios.put(`${API}/tasks/${taskId}`, { status });
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status } : t));
      toast.success('Status updated!');
    } catch { toast.error('Failed to update status'); }
  };

  const addComment = async (taskId) => {
    const text = comment[taskId];
    if (!text?.trim()) return;
    try {
      const res = await axios.post(`${API}/tasks/${taskId}/comments`, { text });
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, comments: [...(t.comments || []), res.data] } : t));
      setComment(prev => ({ ...prev, [taskId]: '' }));
      toast.success('Comment added!');
    } catch { toast.error('Failed to add comment'); }
  };

  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);

  const counts = {
    all: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    done: tasks.filter(t => t.status === 'done').length,
  };

  if (loading) return <div style={{ color: 'var(--text2)', padding: 40, textAlign: 'center' }}>Loading tasks...</div>;

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 20, fontWeight: 800 }}>My Tasks</h1>
        <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 3 }}>Tasks assigned to you across all projects</p>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: 8 }}>
        {[
          { key: 'all', label: 'All' },
          { key: 'todo', label: '📋 To Do' },
          { key: 'in_progress', label: '⚡ In Progress' },
          { key: 'done', label: '✅ Done' },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)} style={{
            padding: '6px 14px', borderRadius: 20, border: '1px solid',
            fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
            background: filter === f.key ? 'var(--primary)' : 'var(--bg2)',
            color: filter === f.key ? '#fff' : 'var(--text2)',
            borderColor: filter === f.key ? 'var(--primary)' : 'var(--border)',
          }}>
            {f.label} <span style={{ opacity: 0.7 }}>({counts[f.key]})</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state">
          <div className="icon">✅</div>
          <h3>No tasks found</h3>
          <p>{filter === 'done' ? 'You haven\'t completed any tasks yet.' : 'No tasks in this category.'}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(task => {
            const overdue = task.dueDate && task.status !== 'done' && new Date(task.dueDate) < new Date();
            const isOpen = expanded === task.id;
            return (
              <div key={task.id} className="card" style={{
                border: `1px solid ${overdue ? 'rgba(248,113,113,0.4)' : 'var(--border)'}`,
                padding: 0, overflow: 'hidden'
              }}>
                {/* Task Header */}
                <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}
                  onClick={() => setExpanded(isOpen ? null : task.id)}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 6, marginBottom: 5, flexWrap: 'wrap' }}>
                      <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                      <span className={`tag tag-${task.type}`}>{task.type}</span>
                      {task.projectName && <span style={{ fontSize: 11, color: 'var(--text3)', padding: '3px 6px' }}>📁 {task.projectName}</span>}
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{task.title}</div>
                    {task.description && <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 3 }}>{task.description.slice(0, 100)}{task.description.length > 100 ? '...' : ''}</div>}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                    {task.dueDate && (
                      <span style={{ fontSize: 11, color: overdue ? 'var(--danger)' : 'var(--text3)' }}>
                        {overdue ? '⚠️ ' : '📅 '}{new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                    <span style={{ fontSize: 16, color: 'var(--text3)' }}>{isOpen ? '▲' : '▼'}</span>
                  </div>
                </div>

                {/* Status Bar */}
                <div style={{ padding: '0 16px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  {[
                    { key: 'todo', label: '📋 To Do' },
                    { key: 'in_progress', label: '⚡ In Progress' },
                    { key: 'done', label: '✅ Done' },
                  ].map(s => (
                    <button key={s.key} onClick={() => updateStatus(task.id, s.key)}
                      disabled={user.role === 'client'}
                      style={{
                        padding: '4px 10px', borderRadius: 6, border: '1px solid',
                        fontSize: 11, fontWeight: 600, cursor: user.role === 'client' ? 'default' : 'pointer',
                        transition: 'all 0.15s',
                        background: task.status === s.key ? 'var(--primary)' : 'var(--bg3)',
                        color: task.status === s.key ? '#fff' : 'var(--text2)',
                        borderColor: task.status === s.key ? 'var(--primary)' : 'var(--border)',
                      }}>{s.label}</button>
                  ))}
                  <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text3)' }}>
                    💬 {task.comments?.length || 0} comments
                  </span>
                </div>

                {/* Expanded: Comments */}
                {isOpen && (
                  <div style={{ borderTop: '1px solid var(--border)', padding: '14px 16px', background: 'var(--bg3)' }}>
                    <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 10, color: 'var(--text2)' }}>Comments</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12, maxHeight: 200, overflowY: 'auto' }}>
                      {(task.comments || []).length === 0 ? (
                        <div style={{ fontSize: 12, color: 'var(--text3)', textAlign: 'center', padding: '10px 0' }}>No comments yet. Be the first!</div>
                      ) : task.comments.map(c => (
                        <div key={c.id} style={{ display: 'flex', gap: 8 }}>
                          <div className="avatar avatar-sm">{c.userAvatar || c.userName?.[0]}</div>
                          <div style={{ flex: 1, background: 'var(--bg2)', borderRadius: 8, padding: '8px 12px' }}>
                            <div style={{ display: 'flex', gap: 8, marginBottom: 3 }}>
                              <span style={{ fontSize: 12, fontWeight: 600 }}>{c.userName}</span>
                              <span style={{ fontSize: 11, color: 'var(--text3)' }}>{new Date(c.createdAt).toLocaleString()}</span>
                            </div>
                            <p style={{ fontSize: 13 }}>{c.text}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input className="form-input" style={{ flex: 1 }}
                        value={comment[task.id] || ''}
                        onChange={e => setComment(prev => ({ ...prev, [task.id]: e.target.value }))}
                        placeholder="Write a comment..."
                        onKeyDown={e => e.key === 'Enter' && addComment(task.id)} />
                      <button className="btn btn-primary btn-sm" onClick={() => addComment(task.id)}>Send</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
