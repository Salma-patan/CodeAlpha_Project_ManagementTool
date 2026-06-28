const express = require('express');
const { projects, tasks, users, notifications, uuidv4 } = require('../data/store');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Get projects for current user
router.get('/', authenticate, (req, res) => {
  const user = req.user;
  let userProjects;

  if (user.role === 'admin') {
    userProjects = projects;
  } else if (user.role === 'team_leader') {
    userProjects = projects.filter(p => p.teamLeader === user.id || p.members.includes(user.id));
  } else if (user.role === 'member') {
    userProjects = projects.filter(p => p.members.includes(user.id));
  } else if (user.role === 'client') {
    userProjects = projects.filter(p => p.clients && p.clients.includes(user.id));
  } else {
    userProjects = [];
  }

  // Enrich with member details
  const enriched = userProjects.map(p => {
    const memberDetails = p.members.map(id => {
      const u = users.find(u => u.id === id);
      return u ? { id: u.id, name: u.name, avatar: u.avatar, role: u.role } : null;
    }).filter(Boolean);
    const leaderDetails = users.find(u => u.id === p.teamLeader);
    const taskCount = tasks.filter(t => t.projectId === p.id).length;
    const doneCount = tasks.filter(t => t.projectId === p.id && t.status === 'done').length;
    return {
      ...p,
      memberDetails,
      leaderName: leaderDetails ? leaderDetails.name : 'Unknown',
      taskCount,
      doneCount,
      progress: taskCount > 0 ? Math.round((doneCount / taskCount) * 100) : 0
    };
  });

  res.json(enriched);
});

// Get single project
router.get('/:id', authenticate, (req, res) => {
  const project = projects.find(p => p.id === req.params.id);
  if (!project) return res.status(404).json({ message: 'Project not found' });

  // Access control
  const user = req.user;
  const hasAccess = user.role === 'admin' ||
    project.teamLeader === user.id ||
    project.members.includes(user.id) ||
    (project.clients && project.clients.includes(user.id));
  if (!hasAccess) return res.status(403).json({ message: 'No access to this project' });

  const memberDetails = project.members.map(id => {
    const u = users.find(u => u.id === id);
    return u ? { id: u.id, name: u.name, avatar: u.avatar, role: u.role, email: u.email } : null;
  }).filter(Boolean);

  res.json({ ...project, memberDetails });
});

// Create project (admin or team_leader)
router.post('/', authenticate, (req, res) => {
  if (!['admin', 'team_leader'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Only admin or team leader can create projects' });
  }
  const { name, description, members = [], clients = [], teamLeader } = req.body;
  if (!name) return res.status(400).json({ message: 'Project name required' });

  const assignedLeader = teamLeader || req.user.id;
  const project = {
    id: uuidv4(),
    name,
    description: description || '',
    status: 'active',
    createdBy: req.user.id,
    teamLeader: assignedLeader,
    members: [...new Set([assignedLeader, ...members])],
    clients,
    createdAt: new Date().toISOString()
  };
  projects.push(project);
  res.status(201).json(project);
});

// Update project (admin or team_leader)
router.put('/:id', authenticate, (req, res) => {
  const project = projects.find(p => p.id === req.params.id);
  if (!project) return res.status(404).json({ message: 'Project not found' });

  const canEdit = req.user.role === 'admin' || project.teamLeader === req.user.id;
  if (!canEdit) return res.status(403).json({ message: 'Not authorized to edit this project' });

  const { name, description, status, members, clients } = req.body;
  if (name) project.name = name;
  if (description !== undefined) project.description = description;
  if (status) project.status = status;
  if (members) project.members = members;
  if (clients) project.clients = clients;

  res.json(project);
});

// Delete project (admin only)
router.delete('/:id', authenticate, authorize('admin'), (req, res) => {
  const idx = projects.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Project not found' });
  projects.splice(idx, 1);
  res.json({ message: 'Project deleted' });
});

module.exports = router;
