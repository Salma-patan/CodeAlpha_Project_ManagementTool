import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const ROLE_NAV = {
  admin: [
    { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
    { path: '/projects', label: 'Projects', icon: '📁' },
    { path: '/my-tasks', label: 'All Tasks', icon: '✅' },
    { path: '/users', label: 'Users', icon: '👥' },
  ],
  team_leader: [
    { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
    { path: '/projects', label: 'Projects', icon: '📁' },
    { path: '/my-tasks', label: 'My Tasks', icon: '✅' },
  ],
  member: [
    { path: '/my-tasks', label: 'My Tasks', icon: '✅' },
    { path: '/projects', label: 'Projects', icon: '📁' },
  ],
  client: [
    { path: '/projects', label: 'Projects', icon: '📁' },
  ],
};

const ROLE_COLORS = {
  admin: 'var(--danger)',
  team_leader: 'var(--purple)',
  member: 'var(--primary)',
  client: 'var(--orange)',
};

export default function Layout({ children }) {
  const { user, logout, API } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [notifs, setNotifs] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navItems = ROLE_NAV[user?.role] || [];
  const unread = notifs.filter(n => !n.read).length;

  useEffect(() => {
    const fetchNotifs = () => {
      axios.get(`${API}/notifications`).then(r => setNotifs(r.data)).catch(() => {});
    };
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 10000);
    return () => clearInterval(interval);
  }, []);

  // WebSocket for real-time notifications
  useEffect(() => {
    if (!user) return;
    const ws = new WebSocket(`ws://localhost:5000?userId=${user.id}`);
    ws.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.type === 'notification') {
          setNotifs(prev => [data.notification, ...prev]);
        }
      } catch {}
    };
    return () => ws.close();
  }, [user]);

  const markAllRead = async () => {
    await axios.put(`${API}/notifications/read-all`);
    setNotifs(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleLogout = () => { logout(); navigate('/'); };

  const ROLE_LABELS = {
    admin: '👑 Admin', team_leader: '🎯 Team Leader', member: '💻 Member', client: '👁️ Client'
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? 220 : 60, flexShrink: 0, transition: 'width 0.2s ease',
        background: 'var(--bg2)', borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden'
      }}>
        {/* Logo */}
        <div style={{ padding: '20px 16px 16px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid var(--border)' }}>
          <div style={{
            width: 32, height: 32, background: 'linear-gradient(135deg, var(--primary), var(--purple))',
            borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, flexShrink: 0
          }}>⚡</div>
          {sidebarOpen && <span style={{ fontWeight: 800, fontSize: 15, letterSpacing: '-0.3px' }}>ProjectFlow</span>}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {navItems.map(item => {
            const active = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
            return (
              <Link key={item.path} to={item.path} style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '9px 10px',
                borderRadius: 8, transition: 'all 0.15s', fontSize: 13, fontWeight: 500,
                background: active ? 'var(--primary-dim)' : 'transparent',
                color: active ? 'var(--primary)' : 'var(--text2)',
                border: active ? '1px solid rgba(91,142,240,0.25)' : '1px solid transparent',
                whiteSpace: 'nowrap', overflow: 'hidden'
              }}>
                <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
                {sidebarOpen && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div style={{ padding: '12px 8px', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px' }}>
            <div className="avatar avatar-sm" style={{ background: 'linear-gradient(135deg, var(--primary-dim), var(--purple-dim))', flexShrink: 0 }}>
              {user?.avatar}
            </div>
            {sidebarOpen && (
              <div style={{ overflow: 'hidden', flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
                <div style={{ fontSize: 10, color: ROLE_COLORS[user?.role] }}>{ROLE_LABELS[user?.role]}</div>
              </div>
            )}
          </div>
          {sidebarOpen && (
            <button onClick={handleLogout} style={{
              width: '100%', background: 'none', border: '1px solid var(--border)',
              color: 'var(--text2)', borderRadius: 6, padding: '7px', fontSize: 12,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              marginTop: 6, transition: 'all 0.15s'
            }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--danger)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
            >
              🚪 Sign Out
            </button>
          )}
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Topbar */}
        <header style={{
          height: 56, background: 'var(--bg2)', borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', padding: '0 20px', gap: 12, flexShrink: 0
        }}>
          <button className="btn-icon" onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{ marginRight: 4 }}>☰</button>

          <div style={{ flex: 1 }} />

          {/* Notifications */}
          <div style={{ position: 'relative' }}>
            <button className="btn-icon" onClick={() => setShowNotifs(!showNotifs)} style={{ position: 'relative' }}>
              🔔
              {unread > 0 && (
                <span style={{
                  position: 'absolute', top: -4, right: -4, background: 'var(--danger)',
                  color: '#fff', borderRadius: '50%', width: 16, height: 16,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700
                }}>{unread > 9 ? '9+' : unread}</span>
              )}
            </button>

            {showNotifs && (
              <div style={{
                position: 'absolute', right: 0, top: 44, width: 320,
                background: 'var(--bg2)', border: '1px solid var(--border)',
                borderRadius: 10, boxShadow: '0 4px 24px rgba(0,0,0,0.3)', zIndex: 100, overflow: 'hidden'
              }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>Notifications</span>
                  {unread > 0 && <button onClick={markAllRead} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: 12, cursor: 'pointer' }}>Mark all read</button>}
                </div>
                <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                  {notifs.length === 0 ? (
                    <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text2)', fontSize: 13 }}>No notifications</div>
                  ) : notifs.slice(0, 10).map(n => (
                    <div key={n.id} style={{
                      padding: '10px 16px', borderBottom: '1px solid var(--border)',
                      background: n.read ? 'transparent' : 'var(--primary-dim)', fontSize: 13
                    }}>
                      <div>{n.message}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 3 }}>
                        {new Date(n.createdAt).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User chip */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '5px 10px',
            background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 20
          }}>
            <div className="avatar avatar-sm">{user?.avatar}</div>
            <span style={{ fontSize: 12, fontWeight: 600 }}>{user?.name?.split(' ')[0]}</span>
            <span style={{ fontSize: 10, color: ROLE_COLORS[user?.role], fontWeight: 600 }}>
              {user?.role?.replace('_', ' ').toUpperCase()}
            </span>
          </div>
        </header>

        {/* Content */}
        <main style={{ flex: 1, overflow: 'auto', padding: '24px' }}>
          {children}
        </main>
      </div>

      {/* Click outside notifs */}
      {showNotifs && <div onClick={() => setShowNotifs(false)} style={{ position: 'fixed', inset: 0, zIndex: 99 }} />}
    </div>
  );
}
