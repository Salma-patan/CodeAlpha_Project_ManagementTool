const express = require('express');
const { notifications } = require('../data/store');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, (req, res) => {
  const userNotifs = notifications
    .filter(n => n.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(userNotifs);
});

router.put('/:id/read', authenticate, (req, res) => {
  const notif = notifications.find(n => n.id === req.params.id && n.userId === req.user.id);
  if (!notif) return res.status(404).json({ message: 'Notification not found' });
  notif.read = true;
  res.json(notif);
});

router.put('/read-all', authenticate, (req, res) => {
  notifications
    .filter(n => n.userId === req.user.id)
    .forEach(n => { n.read = true; });
  res.json({ message: 'All notifications marked as read' });
});

module.exports = router;
