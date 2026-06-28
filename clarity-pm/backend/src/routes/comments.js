const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const store = require('../models/store');

function enrichComment(c) {
  const author = store.users.find(u => u.id === c.authorId);
  return { ...c, author: author ? { id: author.id, name: author.name, initials: author.initials } : null };
}

// GET /api/comments?taskId=xxx
router.get('/', (req, res) => {
  const { taskId } = req.query;
  if (!taskId) return res.status(400).json({ error: 'taskId required' });
  const task = store.tasks.find(t => t.id === taskId);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  const comments = store.comments.filter(c => c.taskId === taskId).map(enrichComment);
  res.json(comments);
});

// POST /api/comments
router.post('/', (req, res) => {
  const { taskId, text } = req.body;
  if (!taskId || !text) return res.status(400).json({ error: 'taskId and text required' });
  const task = store.tasks.find(t => t.id === taskId);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  const project = store.projects.find(p => p.id === task.projectId);
  if (!project || !project.memberIds.includes(req.user.id))
    return res.status(403).json({ error: 'Access denied' });
  const comment = { id: uuidv4(), taskId, authorId: req.user.id, text, createdAt: new Date().toISOString() };
  store.comments.push(comment);
  const enriched = enrichComment(comment);
  req.io.to(`project-${task.projectId}`).emit('comment:created', enriched);
  res.status(201).json(enriched);
});

// DELETE /api/comments/:id
router.delete('/:id', (req, res) => {
  const idx = store.comments.findIndex(c => c.id === req.params.id && c.authorId === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found or not author' });
  store.comments.splice(idx, 1);
  res.json({ message: 'Comment deleted' });
});

module.exports = router;
