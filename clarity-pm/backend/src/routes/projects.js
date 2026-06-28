const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const store = require('../models/store');

function enrichProject(p) {
  const tasks = store.tasks.filter(t => t.projectId === p.id);
  const members = p.memberIds.map(id => {
    const u = store.users.find(u => u.id === id);
    return u ? { id: u.id, name: u.name, initials: u.initials } : null;
  }).filter(Boolean);
  return { ...p, tasks: tasks.length, done: tasks.filter(t => t.status === 'done').length, members };
}

// GET /api/projects
router.get('/', (req, res) => {
  const projects = store.projects
    .filter(p => p.memberIds.includes(req.user.id))
    .map(enrichProject);
  res.json(projects);
});

// POST /api/projects
router.post('/', (req, res) => {
  const { name, emoji, color, sprint } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  const project = {
    id: uuidv4(), name, emoji: emoji || '📁', color: color || '#EEEDFE',
    sprint: sprint || 'Sprint 1', memberIds: [req.user.id],
    ownerId: req.user.id, createdAt: new Date().toISOString()
  };
  store.projects.push(project);
  res.status(201).json(enrichProject(project));
});

// GET /api/projects/:id
router.get('/:id', (req, res) => {
  const p = store.projects.find(p => p.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Project not found' });
  if (!p.memberIds.includes(req.user.id)) return res.status(403).json({ error: 'Access denied' });
  res.json(enrichProject(p));
});

// DELETE /api/projects/:id
router.delete('/:id', (req, res) => {
  const idx = store.projects.findIndex(p => p.id === req.params.id && p.ownerId === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found or not owner' });
  store.projects.splice(idx, 1);
  res.json({ message: 'Project deleted' });
});

module.exports = router;
