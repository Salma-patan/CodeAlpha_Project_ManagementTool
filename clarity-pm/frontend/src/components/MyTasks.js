import React from 'react';
import s from './MyTasks.module.css';

const STATUS_LABEL = { todo:'To do', inprogress:'In progress', review:'Review', done:'Done' };
const STATUS_COLOR = { todo:'#f1efe8:#5F5E5A', inprogress:'#e6f1fb:#185FA5', review:'#faeeda:#854F0B', done:'#eaf3de:#3B6D11' };

export default function MyTasks({ tasks, userId, onOpen }) {
  const mine = tasks.filter(t => t.assignees?.some(a => a.id === userId));
  if (!mine.length) return <p style={{ color:'#888780', fontSize:13 }}>No tasks assigned to you.</p>;
  return (
    <div>
      <h2 style={{ fontSize:17, fontWeight:600, marginBottom:14 }}>My tasks</h2>
      {mine.map(t => {
        const [bg, color] = (STATUS_COLOR[t.status] || '#eee:#555').split(':');
        return (
          <div key={t.id} className={s.card} onClick={() => onOpen(t, t.status)}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:4 }}>
              <span style={{ fontSize:11, color:'#888780' }}>{t.projectId}</span>
              <span style={{ fontSize:11, padding:'2px 9px', borderRadius:12, background:bg, color, fontWeight:500 }}>{STATUS_LABEL[t.status]}</span>
            </div>
            <div className={s.title}>{t.title}</div>
            {t.due && <div style={{ fontSize:11, color:'#888780', marginTop:4 }}>📅 {t.due}</div>}
          </div>
        );
      })}
    </div>
  );
}
