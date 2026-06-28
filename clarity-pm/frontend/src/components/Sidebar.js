import React from 'react';
import s from './Sidebar.module.css';

const COLORS = ['#534AB7','#378ADD','#639922','#EF9F27','#E24B4A'];

export default function Sidebar({ projects, currentProject, onSwitch, view, onView, onNewProject }) {
  return (
    <aside className={s.sidebar}>
      <div className={s.section}>WORKSPACE</div>
      <div className={`${s.item} ${view==='board'?s.active:''}`} onClick={() => onView('board')}>📋 Board</div>
      <div className={`${s.item} ${view==='projects'?s.active:''}`} onClick={() => onView('projects')}>📁 Projects</div>
      <div className={`${s.item} ${view==='mytasks'?s.active:''}`} onClick={() => onView('mytasks')}>✅ My tasks</div>
      <div className={s.section}>PROJECTS</div>
      {projects.map((p, i) => (
        <div key={p.id}
          className={`${s.item} ${currentProject?.id===p.id && view==='board' ? s.active:''}`}
          onClick={() => onSwitch(p)}>
          <span className={s.dot} style={{ background: COLORS[i % COLORS.length] }} />
          {p.name}
        </div>
      ))}
      <div className={s.item} onClick={onNewProject} style={{ color:'#888780', marginTop:'auto' }}>＋ New project</div>
    </aside>
  );
}
