const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const store = require('../models/store');

function enrichTask(t) {
  const assignees = t.assigneeIds.map(id => {
    const u = store.users.find(u => u.id === id);
    return u ? { id: u.id, name: u.name, initials: u.initials } : null;
  }).filter(Boolean);
  const commentCount = store.comments.filter(c => c.taskId === t.id).length;
  return { ...t, assignees, commentCount };
}

// GET /api/tasks?projectId=xxx
router.get('/', (req, res) => {
  const { projectId } = req.query;
  if (!projectId) return res.status(400).json({ error: 'projectId required' });
  const project = store.projects.find(p => p.id === projectId);
  if (!project || !project.memberIds.includes(req.user.id))
    return res.status(403).json({ error: 'Access denied' });
  const tasks = store.tasks.filter(t => t.projectId === projectId).map(enrichTask);
  res.json(tasks);
});

// POST /api/tasks
router.post('/', (req, res) => {
  const { projectId, title, status, priority, tags, assigneeIds, desc, due } = req.body;
  if (!projectId || !title) return res.status(400).json({ error: 'projectId and title required' });
  const project = store.projects.find(p => p.id === projectId);
  if (!project || !project.memberIds.includes(req.user.id))
    return res.status(403).json({ error: 'Access denied' });
  const task = {
    id: uuidv4(), projectId, title, status: status || 'todo',
    priority: priority || 'med', tags: tags || [],
    assigneeIds: assigneeIds || [req.user.id],
    desc: desc || '', due: due || '',
    createdAt: new Date().toISOString()
  };
  store.tasks.push(task);
  const enriched = enrichTask(task);
  req.io.to(`project-${projectId}`).emit('task:created', enriched);
  res.status(201).json(enriched);
});

// PATCH /api/tasks/:id
router.patch('/:id', (req, res) => {
  const task = store.tasks.find(t => t.id === req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  const project = store.projects.find(p => p.id === task.projectId);
  if (!project || !project.memberIds.includes(req.user.id))
    return res.status(403).json({ error: 'Access denied' });
  const allowed = ['title', 'status', 'priority', 'tags', 'assigneeIds', 'desc', 'due'];
  allowed.forEach(k => { if (req.body[k] !== undefined) task[k] = req.body[k]; });
  const enriched = enrichTask(task);
  req.io.to(`project-${task.projectId}`).emit('task:updated', enriched);
  res.json(enriched);
});

// DELETE /api/tasks/:id
router.delete('/:id', (req, res) => {
  const idx = store.tasks.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Task not found' });
  const task = store.tasks[idx];
  const project = store.projects.find(p => p.id === task.projectId);
  if (!project || !project.memberIds.includes(req.user.id))
    return res.status(403).json({ error: 'Access denied' });
  store.tasks.splice(idx, 1);
  req.io.to(`project-${task.projectId}`).emit('task:deleted', { id: req.params.id });
  res.json({ message: 'Task deleted' });
});

module.exports = router;
