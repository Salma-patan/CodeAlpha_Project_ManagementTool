import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const COLUMNS = [
  { key: 'todo', label: 'To Do', icon: '📋', color: 'var(--text2)' },
  { key: 'in_progress', label: 'In Progress', icon: '⚡', color: 'var(--primary)' },
  { key: 'done', label: 'Done', icon: '✅', color: 'var(--success)' },
];

function TaskCard({ task, onClick }) {
  const overdue = task.dueDate && task.status !== 'done' && new Date(task.dueDate) < new Date();
  return (
    <div onClick={() => onClick(task)} style={{
      background: 'var(--bg2)', border: `1px solid ${overdue ? 'rgba(248,113,113,0.4)' : 'var(--border)'}`,
      borderRadius: 8, padding: '12px', cursor: 'pointer', transition: 'all 0.15s', marginBottom: 8
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = overdue ? 'rgba(248,113,113,0.4)' : 'var(--border)'; e.currentTarget.style.transform = 'none'; }}>
      <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
        <span className={`tag tag-${task.type}`}>{task.type}</span>
      </div>
      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, lineHeight: 1.4 }}>{task.title}</div>
      {task.description && <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 8, lineHeight: 1.5 }}>{task.description.slice(0, 80)}{task.description.length > 80 ? '...' : ''}</div>}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div className="avatar avatar-sm" title={task.assigneeName}>{task.assigneeAvatar}</div>
          <span style={{ fontSize: 11, color: 'var(--text2)' }}>{task.assigneeName}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {task.comments?.length > 0 && <span style={{ fontSize: 11, color: 'var(--text2)' }}>💬 {task.comments.length}</span>}
          {task.dueDate && (
            <span style={{ fontSize: 10, color: overdue ? 'var(--danger)' : 'var(--text3)' }}>
              {overdue ? '⚠️ ' : '📅 '}{new Date(task.dueDate).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function TaskModal({ task, onClose, onUpdate, projectMembers, canAssign }) {
  const { API, user } = useAuth();
  const toast = useToast();
  const [comment, setComment] = useState('');
  const [localTask, setLocalTask] = useState(task);
  const [submitting, setSubmitting] = useState(false);

  const updateStatus = async (status) => {
    try {
      const res = await axios.put(`${API}/tasks/${task.id}`, { status });
      setLocalTask(prev => ({ ...prev, status }));
      onUpdate({ ...localTask, status });
      toast.success('Status updated');
    } catch { toast.error('Failed to update'); }
  };

  const addComment = async () => {
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      const res = await axios.post(`${API}/tasks/${task.id}/comments`, { text: comment });
      setLocalTask(prev => ({ ...prev, comments: [...prev.comments, res.data] }));
      setComment('');
      toast.success('Comment added');
    } catch { toast.error('Failed to add comment'); }
    finally { setSubmitting(false); }
  };

  const canComment = ['admin', 'team_leader', 'member', 'client'].includes(user.role);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 600 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
              <span className={`badge badge-${localTask.priority}`}>{localTask.priority}</span>
              <span className={`tag tag-${localTask.type}`}>{localTask.type}</span>
            </div>
            <h3 style={{ fontSize: 16 }}>{localTask.title}</h3>
          </div>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {localTask.description && (
            <div>
              <div className="form-label" style={{ marginBottom: 6 }}>Description</div>
              <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>{localTask.description}</p>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <div className="form-label" style={{ marginBottom: 6 }}>Assigned To</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="avatar avatar-sm">{localTask.assigneeAvatar}</div>
                <span style={{ fontSize: 13 }}>{localTask.assigneeName}</span>
              </div>
            </div>
            <div>
              <div className="form-label" style={{ marginBottom: 6 }}>Due Date</div>
              <span style={{ fontSize: 13 }}>{localTask.dueDate ? new Date(localTask.dueDate).toLocaleDateString() : 'Not set'}</span>
            </div>
          </div>

          <div>
            <div className="form-label" style={{ marginBottom: 8 }}>Status</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {COLUMNS.map(col => (
                <button key={col.key} onClick={() => updateStatus(col.key)} className={`btn btn-sm`} style={{
                  background: localTask.status === col.key ? col.color : 'var(--bg3)',
                  color: localTask.status === col.key ? '#fff' : 'var(--text2)',
                  border: `1px solid ${localTask.status === col.key ? col.color : 'var(--border)'}`,
                  opacity: !canAssign && user.id !== localTask.assignedTo ? 0.5 : 1
                }}
                  disabled={!canAssign && user.id !== localTask.assignedTo && user.role === 'client'}>
                  {col.icon} {col.label}
                </button>
              ))}
            </div>
          </div>

          <hr className="divider" />
          <div>
            <div className="form-label" style={{ marginBottom: 10 }}>Comments ({localTask.comments?.length || 0})</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 200, overflowY: 'auto', marginBottom: 12 }}>
              {(localTask.comments || []).length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--text3)', textAlign: 'center', padding: '12px 0' }}>No comments yet</div>
              ) : localTask.comments.map(c => (
                <div key={c.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <div className="avatar avatar-sm">{c.userAvatar || c.userName?.[0]}</div>
                  <div style={{ flex: 1, background: 'var(--bg3)', borderRadius: 8, padding: '8px 12px' }}>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 3 }}>
                      <span style={{ fontSize: 12, fontWeight: 600 }}>{c.userName}</span>
                      <span style={{ fontSize: 11, color: 'var(--text3)' }}>{new Date(c.createdAt).toLocaleString()}</span>
                    </div>
                    <p style={{ fontSize: 13, lineHeight: 1.5 }}>{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
            {canComment && (
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="form-input" style={{ flex: 1 }} value={comment}
                  onChange={e => setComment(e.target.value)} placeholder="Add a comment..."
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && addComment()} />
                <button className="btn btn-primary" onClick={addComment} disabled={submitting || !comment.trim()}>
                  {submitting ? '...' : 'Send'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function CreateTaskModal({ projectId, members, onClose, onCreated }) {
  const { API, user } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ title: '', description: '', assignedTo: '', dueDate: '', priority: 'medium', type: 'development' });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.assignedTo) { toast.error('Please assign the task to a member'); return; }
    setLoading(true);
    try {
      const res = await axios.post(`${API}/tasks`, { ...form, projectId });
      toast.success('Task created and assigned!');
      onCreated(res.data);
      onClose();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create task'); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h3>✅ New Task</h3>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={submit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Task Title *</label>
              <input className="form-input" value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Design login screen" required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Task details..." />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-input" value={form.priority} onChange={e => set('priority', e.target.value)}>
                  <option value="low">🟢 Low</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="high">🔴 High</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-input" value={form.type} onChange={e => set('type', e.target.value)}>
                  <option value="design">Design</option>
                  <option value="development">Development</option>
                  <option value="testing">Testing</option>
                  <option value="review">Review</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Assign To *</label>
              <select className="form-input" value={form.assignedTo} onChange={e => set('assignedTo', e.target.value)} required>
                <option value="">— Select a member —</option>
                {members.filter(m => m.role === 'member' || m.role === 'team_leader').map(m => (
                  <option key={m.id} value={m.id}>{m.name} ({m.role.replace('_', ' ')})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input className="form-input" type="date" value={form.dueDate} onChange={e => set('dueDate', e.target.value)}
                min={new Date().toISOString().split('T')[0]} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Creating...' : 'Create & Assign Task'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, API, can } = useAuth();
  const toast = useToast();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [activeTab, setActiveTab] = useState('board');

  const canAssign = can('assign_task') || (user.role === 'team_leader' && project?.teamLeader === user.id);

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/projects/${id}`),
      axios.get(`${API}/tasks/project/${id}`)
    ]).then(([pRes, tRes]) => {
      setProject(pRes.data);
      setTasks(tRes.data);
    }).catch(() => { toast.error('Project not found'); navigate('/projects'); })
      .finally(() => setLoading(false));
  }, [id]);

  const updateTask = (updated) => {
    setTasks(prev => prev.map(t => t.id === updated.id ? { ...t, ...updated } : t));
  };

  if (loading) return <div style={{ color: 'var(--text2)', padding: 40, textAlign: 'center' }}>Loading project...</div>;
  if (!project) return null;

  const tasksByStatus = (status) => tasks.filter(t => t.status === status);
  const progress = tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'done').length / tasks.length) * 100) : 0;

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, justifyContent: 'space-between' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <button onClick={() => navigate('/projects')} style={{ background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', fontSize: 13 }}>← Projects</button>
            <span style={{ color: 'var(--text3)' }}>/</span>
            <span style={{ fontSize: 13, color: 'var(--text)' }}>{project.name}</span>
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800 }}>{project.name}</h1>
          {project.description && <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>{project.description}</p>}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--text2)' }}>Progress:</span>
              <div className="progress-bar" style={{ width: 100 }}>
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 600 }}>{progress}%</span>
            </div>
            <span style={{ fontSize: 12, color: 'var(--text2)' }}>📋 {tasks.length} total tasks</span>
            <div style={{ display: 'flex' }}>
              {(project.memberDetails || []).slice(0, 4).map((m, i) => (
                <div key={m.id} className="avatar avatar-sm" title={`${m.name} (${m.role})`}
                  style={{ marginLeft: i > 0 ? -8 : 0, zIndex: 4 - i, border: '2px solid var(--bg)' }}>{m.avatar}</div>
              ))}
            </div>
          </div>
        </div>
        {canAssign && (
          <button className="btn btn-primary" onClick={() => setShowCreateTask(true)}>＋ Add Task</button>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
        {[
          { key: 'board', label: '📋 Board' },
          { key: 'list', label: '📄 List' },
          ...(user.role === 'client' ? [{ key: 'overview', label: '👁️ Overview' }] : [])
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
            background: 'none', border: 'none', padding: '8px 16px', fontSize: 13, fontWeight: 500, cursor: 'pointer',
            color: activeTab === tab.key ? 'var(--primary)' : 'var(--text2)',
            borderBottom: `2px solid ${activeTab === tab.key ? 'var(--primary)' : 'transparent'}`,
            marginBottom: -1
          }}>{tab.label}</button>
        ))}
      </div>

      {/* Board View */}
      {activeTab === 'board' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, alignItems: 'start' }}>
          {COLUMNS.map(col => (
            <div key={col.key} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
              <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>{col.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{col.label}</span>
                </div>
                <span style={{
                  background: 'var(--bg3)', color: 'var(--text2)', borderRadius: 10,
                  padding: '2px 8px', fontSize: 11, fontWeight: 600
                }}>{tasksByStatus(col.key).length}</span>
              </div>
              <div style={{ padding: '10px', minHeight: 120 }}>
                {tasksByStatus(col.key).length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--text3)', fontSize: 12 }}>
                    No tasks here
                  </div>
                ) : tasksByStatus(col.key).map(task => (
                  <TaskCard key={task.id} task={task} onClick={setSelectedTask} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List View */}
      {activeTab === 'list' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg3)' }}>
                {['Task', 'Type', 'Assignee', 'Priority', 'Status', 'Due Date'].map(h => (
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 600, fontSize: 12, color: 'var(--text2)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 ? (
                <tr><td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: 'var(--text2)' }}>No tasks yet</td></tr>
              ) : tasks.map(task => (
                <tr key={task.id} onClick={() => setSelectedTask(task)} style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '10px 14px', fontWeight: 500 }}>{task.title}</td>
                  <td style={{ padding: '10px 14px' }}><span className={`tag tag-${task.type}`}>{task.type}</span></td>
                  <td style={{ padding: '10px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div className="avatar avatar-sm">{task.assigneeAvatar}</div>
                      {task.assigneeName}
                    </div>
                  </td>
                  <td style={{ padding: '10px 14px' }}><span className={`badge badge-${task.priority}`}>{task.priority}</span></td>
                  <td style={{ padding: '10px 14px' }}><span className={`badge badge-${task.status}`}>{task.status.replace('_', ' ')}</span></td>
                  <td style={{ padding: '10px 14px', color: task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done' ? 'var(--danger)' : 'var(--text2)' }}>
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Overview for clients */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {[
            { label: 'Design Tasks', type: 'design', icon: '🎨' },
            { label: 'Development Tasks', type: 'development', icon: '💻' },
            { label: 'Testing Tasks', type: 'testing', icon: '🧪' },
            { label: 'Review Tasks', type: 'review', icon: '🔍' },
          ].map(cat => {
            const catTasks = tasks.filter(t => t.type === cat.type);
            const done = catTasks.filter(t => t.status === 'done').length;
            return (
              <div key={cat.type} className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <span style={{ fontSize: 22 }}>{cat.icon}</span>
                  <h3 style={{ fontSize: 14, fontWeight: 700 }}>{cat.label}</h3>
                </div>
                <div style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text2)', marginBottom: 4 }}>
                    <span>{done}/{catTasks.length} completed</span>
                    <span>{catTasks.length > 0 ? Math.round((done / catTasks.length) * 100) : 0}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${catTasks.length > 0 ? (done / catTasks.length) * 100 : 0}%` }} />
                  </div>
                </div>
                {catTasks.slice(0, 3).map(t => (
                  <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 12 }}>
                    <span>{t.title}</span>
                    <span className={`badge badge-${t.status}`}>{t.status.replace('_', ' ')}</span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {selectedTask && (
        <TaskModal task={selectedTask} onClose={() => setSelectedTask(null)}
          onUpdate={updateTask} projectMembers={project.memberDetails || []} canAssign={canAssign} />
      )}

      {showCreateTask && (
        <CreateTaskModal projectId={id} members={project.memberDetails || []}
          onClose={() => setShowCreateTask(false)}
          onCreated={task => { setTasks(prev => [...prev, task]); }} />
      )}
    </div>
  );
}
