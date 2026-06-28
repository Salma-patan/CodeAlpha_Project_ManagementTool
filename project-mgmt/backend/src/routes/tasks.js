const express = require('express');
const { tasks, projects, users, notifications, uuidv4 } = require('../data/store');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Get tasks for a project
router.get('/project/:projectId', authenticate, (req, res) => {
  const project = projects.find(p => p.id === req.params.projectId);
  if (!project) return res.status(404).json({ message: 'Project not found' });

  const user = req.user;
  const hasAccess = user.role === 'admin' ||
    project.teamLeader === user.id ||
    project.members.includes(user.id) ||
    (project.clients && project.clients.includes(user.id));
  if (!hasAccess) return res.status(403).json({ message: 'No access' });

  let projectTasks = tasks.filter(t => t.projectId === req.params.projectId);

  // Members only see their own tasks
  if (user.role === 'member') {
    projectTasks = projectTasks.filter(t => t.assignedTo === user.id);
  }

  // Enrich with user info
  const enriched = projectTasks.map(t => {
    const assignee = users.find(u => u.id === t.assignedTo);
    const assigner = users.find(u => u.id === t.assignedBy);
    const commentsWithUser = (t.comments || []).map(c => {
      const commentUser = users.find(u => u.id === c.userId);
      return { ...c, userName: commentUser ? commentUser.name : 'Unknown', userAvatar: commentUser ? commentUser.avatar : '?' };
    });
    return {
      ...t,
      assigneeName: assignee ? assignee.name : 'Unassigned',
      assigneeAvatar: assignee ? assignee.avatar : '?',
      assignerName: assigner ? assigner.name : 'Unknown',
      comments: commentsWithUser
    };
  });

  res.json(enriched);
});

// Get my tasks across all projects
router.get('/my', authenticate, (req, res) => {
  let myTasks = tasks.filter(t => t.assignedTo === req.user.id);
  const enriched = myTasks.map(t => {
    const project = projects.find(p => p.id === t.projectId);
    return { ...t, projectName: project ? project.name : 'Unknown' };
  });
  res.json(enriched);
});

// Create task (admin or team_leader only)
router.post('/', authenticate, (req, res) => {
  if (!['admin', 'team_leader'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Only admin or team leader can create tasks' });
  }

  const { projectId, title, description, assignedTo, dueDate, priority = 'medium', type = 'development' } = req.body;
  if (!projectId || !title || !assignedTo) {
    return res.status(400).json({ message: 'projectId, title, and assignedTo are required' });
  }

  const project = projects.find(p => p.id === projectId);
  if (!project) return res.status(404).json({ message: 'Project not found' });

  // Team leaders can only assign within their project
  if (req.user.role === 'team_leader' && project.teamLeader !== req.user.id) {
    return res.status(403).json({ message: 'You can only assign tasks in your own project' });
  }

  // Verify assignee is a project member
  if (!project.members.includes(assignedTo)) {
    return res.status(400).json({ message: 'Assignee must be a project member' });
  }

  const task = {
    id: uuidv4(),
    projectId,
    title,
    description: description || '',
    status: 'todo',
    priority,
    type,
    assignedTo,
    assignedBy: req.user.id,
    dueDate: dueDate || null,
    comments: [],
    createdAt: new Date().toISOString()
  };
  tasks.push(task);

  // Create notification for assignee
  const assignee = users.find(u => u.id === assignedTo);
  notifications.push({
    id: uuidv4(),
    userId: assignedTo,
    message: `New task assigned: "${title}" by ${req.user.name}`,
    taskId: task.id,
    projectId,
    read: false,
    createdAt: new Date().toISOString()
  });

  const enriched = {
    ...task,
    assigneeName: assignee ? assignee.name : 'Unassigned',
    assigneeAvatar: assignee ? assignee.avatar : '?',
    assignerName: req.user.name
  };
  res.status(201).json(enriched);
});

// Update task status (assignee, team_leader, admin)
router.put('/:id', authenticate, (req, res) => {
  const task = tasks.find(t => t.id === req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });

  const user = req.user;
  const canEdit = user.role === 'admin' ||
    user.role === 'team_leader' ||
    task.assignedTo === user.id;
  if (!canEdit) return res.status(403).json({ message: 'Not authorized to update this task' });

  // Members can only update status (not reassign)
  if (user.role === 'member') {
    if (req.body.status) task.status = req.body.status;
  } else {
    const { title, description, status, priority, type, assignedTo, dueDate } = req.body;
    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (type) task.type = type;
    if (assignedTo) task.assignedTo = assignedTo;
    if (dueDate !== undefined) task.dueDate = dueDate;
  }

  res.json(task);
});

// Add comment to task
router.post('/:id/comments', authenticate, (req, res) => {
  const task = tasks.find(t => t.id === req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });

  const { text } = req.body;
  if (!text || !text.trim()) return res.status(400).json({ message: 'Comment text required' });

  const comment = {
    id: uuidv4(),
    text: text.trim(),
    userId: req.user.id,
    userName: req.user.name,
    userAvatar: req.user.avatar,
    createdAt: new Date().toISOString()
  };
  task.comments.push(comment);
  res.status(201).json(comment);
});

// Delete task (admin or team_leader)
router.delete('/:id', authenticate, (req, res) => {
  if (!['admin', 'team_leader'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Only admin or team leader can delete tasks' });
  }
  const idx = tasks.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Task not found' });
  tasks.splice(idx, 1);
  res.json({ message: 'Task deleted' });
});

module.exports = router;
