import React, { useState } from 'react';
import s from './ProjectList.module.css';

const COLORS = [
  { label:'Purple', val:'#EEEDFE', emoji:'🔮' },
  { label:'Blue',   val:'#E6F1FB', emoji:'💎' },
  { label:'Green',  val:'#EAF3DE', emoji:'🌿' },
  { label:'Coral',  val:'#FAECE7', emoji:'🔥' },
];

export default function ProjectList({ projects, onSwitch, onCreate }) {
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name:'', description:'', color: COLORS[0] });

  const submit = async () => {
    if (!form.name.trim()) return;
    await onCreate({ name: form.name.trim(), emoji: form.color.emoji, color: form.color.val });
    setCreating(false);
    setForm({ name:'', description:'', color: COLORS[0] });
  };

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
        <h2 style={{ fontSize:17, fontWeight:600 }}>All projects</h2>
        <button className={s.newBtn} onClick={() => setCreating(true)}>+ New project</button>
      </div>
      {creating && (
        <div className={s.form}>
          <div className={s.formTitle}>Create new project</div>
          <div className={s.field}>
            <label>Name</label>
            <input placeholder="Project name" value={form.name} onChange={e => setForm({...form, name:e.target.value})} />
          </div>
          <div className={s.field}>
            <label>Color</label>
            <div style={{ display:'flex', gap:8 }}>
              {COLORS.map(c => (
                <div key={c.val} onClick={() => setForm({...form, color:c})}
                  style={{ width:28, height:28, borderRadius:8, background:c.val, cursor:'pointer', border: form.color.val===c.val ? '2px solid #534AB7':'2px solid transparent', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14 }}>
                  {c.emoji}
                </div>
              ))}
            </div>
          </div>
          <div style={{ display:'flex', gap:8, justifyContent:'flex-end' }}>
            <button className={s.cancelBtn} onClick={() => setCreating(false)}>Cancel</button>
            <button className={s.newBtn} onClick={submit}>Create</button>
          </div>
        </div>
      )}
      {projects.map(p => {
        const pct = p.tasks ? Math.round(p.done / p.tasks * 100) : 0;
        return (
          <div key={p.id} className={s.card} onClick={() => onSwitch(p)}>
            <div className={s.icon} style={{ background: p.color }}>{p.emoji}</div>
            <div className={s.info}>
              <div className={s.name}>{p.name}</div>
              <div className={s.bar}>
                <div className={s.barFill} style={{ width:`${pct}%` }} />
              </div>
              <div className={s.sub}>{p.done}/{p.tasks} tasks · {p.sprint}</div>
            </div>
            <div style={{ display:'flex' }}>
              {p.members?.slice(0,3).map(m => (
                <div key={m.id} style={{ width:24, height:24, borderRadius:'50%', background:'#EEEDFE', color:'#3C3489', fontSize:9, fontWeight:600, display:'flex', alignItems:'center', justifyContent:'center', border:'1.5px solid #fff', marginLeft:-4 }}>{m.initials}</div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
