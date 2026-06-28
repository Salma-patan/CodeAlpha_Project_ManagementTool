import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import s from './TaskModal.module.css';

const STATUSES = ['todo','inprogress','review','done'];
const STATUS_LABEL = { todo:'To do', inprogress:'In progress', review:'Review', done:'Done' };
const PRIO_COLOR = { high:'#E24B4A', med:'#EF9F27', low:'#639922' };

export default function TaskModal({ task, col, onClose, onUpdate, onDelete }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [posting, setPosting] = useState(false);
  const [status, setStatus] = useState(task.status || col);

  useEffect(() => {
    axios.get(`/api/comments?taskId=${task.id}`).then(r => setComments(r.data));
  }, [task.id]);

  const handleStatusChange = async (e) => {
    const val = e.target.value;
    setStatus(val);
    await onUpdate(task.id, { status: val });
  };

  const postComment = async () => {
    if (!newComment.trim()) return;
    setPosting(true);
    try {
      const res = await axios.post('/api/comments', { taskId: task.id, text: newComment.trim() });
      setComments(prev => [...prev, res.data]);
      setNewComment('');
    } finally { setPosting(false); }
  };

  return (
    <div className={s.overlay} onClick={onClose}>
      <div className={s.modal} onClick={e => e.stopPropagation()}>
        <div className={s.top}>
          <div className={s.taskTitle}>{task.title}</div>
          <button className={s.closeBtn} onClick={onClose}>✕</button>
        </div>
        <div className={s.body}>
          {/* Meta */}
          <div className={s.meta}>
            <div className={s.metaItem}>
              <span className={s.metaLabel}>Status</span>
              <select value={status} onChange={handleStatusChange} className={s.statusSelect}>
                {STATUSES.map(st => <option key={st} value={st}>{STATUS_LABEL[st]}</option>)}
              </select>
            </div>
            <div className={s.metaItem}>
              <span className={s.metaLabel}>Priority</span>
              <span className={s.metaVal}>
                <span style={{ width:8, height:8, borderRadius:'50%', background:PRIO_COLOR[task.priority], display:'inline-block' }} />
                {task.priority}
              </span>
            </div>
            <div className={s.metaItem}>
              <span className={s.metaLabel}>Assignees</span>
              <span className={s.metaVal}>
                {task.assignees?.map(a => (
                  <span key={a.id} className={s.av} title={a.name}>{a.initials}</span>
                ))}
              </span>
            </div>
            {task.due && (
              <div className={s.metaItem}>
                <span className={s.metaLabel}>Due</span>
                <span className={s.metaVal}>📅 {task.due}</span>
              </div>
            )}
          </div>
          {/* Description */}
          <div className={s.desc}>{task.desc || 'No description.'}</div>
          {/* Comments */}
          <div className={s.commentsSection}>
            <div className={s.commentsLabel}>💬 Comments <span className={s.commentCount}>{comments.length}</span></div>
            <div className={s.commentList}>
              {comments.map(c => (
                <div key={c.id} className={s.comment}>
                  <div className={s.commentAv}>{c.author?.initials || '?'}</div>
                  <div className={s.commentBody}>
                    <div className={s.commentHeader}>
                      <span className={s.commentAuthor}>{c.author?.name}</span>
                      <span className={s.commentTime}>{new Date(c.createdAt).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}</span>
                    </div>
                    <div className={s.commentText}>{c.text}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className={s.inputRow}>
              <div className={s.inputAv}>{user?.initials}</div>
              <textarea
                className={s.commentInput} rows={2}
                placeholder="Add a comment… (Enter to post)"
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                onKeyDown={e => { if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); postComment(); }}}
              />
              <button className={s.postBtn} onClick={postComment} disabled={posting}>Post</button>
            </div>
          </div>
          {/* Delete */}
          <button className={s.deleteBtn} onClick={() => { if(window.confirm('Delete this task?')) onDelete(task.id); }}>
            🗑 Delete task
          </button>
        </div>
      </div>
    </div>
  );
}
