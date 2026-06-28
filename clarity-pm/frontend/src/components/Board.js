import React, { useState } from 'react';
import s from './Board.module.css';

const COLS = [
  { key: 'todo',       label: 'To do',       color: '#888780' },
  { key: 'inprogress', label: 'In progress',  color: '#378ADD' },
  { key: 'review',     label: 'Review',       color: '#EF9F27' },
  { key: 'done',       label: 'Done',         color: '#639922' },
];
const TAG_STYLE = { feat:'#EEEDFE:#3C3489', bug:'#FCEBEB:#791F1F', ux:'#FBEAF0:#72243E', infra:'#E6F1FB:#0C447C', docs:'#EAF3DE:#27500A' };
const PRIO_COLOR = { high:'#E24B4A', med:'#EF9F27', low:'#639922' };

function Tag({ name }) {
  const [bg, color] = (TAG_STYLE[name] || '#eee:#555').split(':');
  return <span style={{ fontSize:10, padding:'2px 7px', borderRadius:10, background:bg, color }}>{name}</span>;
}

function Card({ task, col, onOpen }) {
  return (
    <div className={s.card} onClick={() => onOpen(task, col)}>
      <div className={s.cardTitle}>{task.title}</div>
      <div className={s.cardMeta}>
        {task.tags?.map(t => <Tag key={t} name={t} />)}
        <span style={{ width:7, height:7, borderRadius:'50%', background: PRIO_COLOR[task.priority], display:'inline-block' }} />
      </div>
      <div className={s.cardFooter}>
        <div className={s.assignees}>
          {task.assignees?.slice(0,3).map(a => (
            <div key={a.id} className={s.av} title={a.name}>{a.initials}</div>
          ))}
        </div>
        <div style={{ display:'flex', gap:8, alignItems:'center', fontSize:11, color:'#888780' }}>
          {task.commentCount > 0 && <span>💬 {task.commentCount}</span>}
          {task.due && <span>📅 {task.due}</span>}
        </div>
      </div>
    </div>
  );
}

export default function Board({ project, tasksByStatus, onOpenTask, onCreateTask }) {
  const [adding, setAdding] = useState(null);
  const [newTitle, setNewTitle] = useState('');

  const submitNew = async (col) => {
    if (!newTitle.trim()) { setAdding(null); return; }
    await onCreateTask({ title: newTitle.trim(), status: col });
    setNewTitle(''); setAdding(null);
  };

  return (
    <div>
      <div className={s.header}>
        <span className={s.title}>{project.name}</span>
        <span className={s.sprint}>{project.sprint}</span>
      </div>
      <div className={s.cols}>
        {COLS.map(col => {
          const tasks = tasksByStatus(col.key);
          return (
            <div key={col.key} className={s.col}>
              <div className={s.colHeader}>
                <span className={s.colName}>
                  <span style={{ width:8, height:8, borderRadius:'50%', background:col.color, display:'inline-block' }} />
                  {col.label}
                </span>
                <span className={s.count}>{tasks.length}</span>
              </div>
              {tasks.map(t => <Card key={t.id} task={t} col={col.key} onOpen={onOpenTask} />)}
              {adding === col.key ? (
                <div className={s.newCard}>
                  <input autoFocus className={s.newInput} value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    onKeyDown={e => { if(e.key==='Enter') submitNew(col.key); if(e.key==='Escape') setAdding(null); }}
                    placeholder="Task title…" />
                  <div style={{ display:'flex', gap:6, marginTop:6 }}>
                    <button className={s.addOk} onClick={() => submitNew(col.key)}>Add</button>
                    <button className={s.addCancel} onClick={() => setAdding(null)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <button className={s.addBtn} onClick={() => { setAdding(col.key); setNewTitle(''); }}>＋ Add task</button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
