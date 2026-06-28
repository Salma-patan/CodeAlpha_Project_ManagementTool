import React from 'react';
import { useAuth } from '../context/AuthContext';
import s from './Topbar.module.css';

export default function Topbar({ user, search, onSearch, currentProject, onNewTask }) {
  const { logout } = useAuth();
  return (
    <header className={s.bar}>
      <span className={s.logo}>🗂️ <strong>Clarity PM</strong></span>
      {currentProject && <span className={s.proj}>{currentProject.name}</span>}
      <div className={s.search}>
        <span className={s.icon}>🔍</span>
        <input placeholder="Search tasks…" value={search} onChange={e => onSearch(e.target.value)} />
      </div>
      <div className={s.right}>
        <button className={s.newBtn} onClick={onNewTask}>+ New task</button>
        <div className={s.avatar} title={user?.name}>{user?.initials}</div>
        <button className={s.logoutBtn} onClick={logout} title="Logout">↩</button>
      </div>
    </header>
  );
}
