// In-memory data store (replace with a real DB like PostgreSQL + Prisma for production)
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const store = {
  users: [],
  projects: [],
  tasks: [],
  comments: [],
};

// Seed demo users
(async () => {
  const hash = await bcrypt.hash('password123', 10);
  store.users.push(
    { id: 'u1', name: 'Alex Chen',  email: 'alex@demo.com',  password: hash, initials: 'AC' },
    { id: 'u2', name: 'Priya Nair', email: 'priya@demo.com', password: hash, initials: 'PN' },
    { id: 'u3', name: 'Omar Eid',   email: 'omar@demo.com',  password: hash, initials: 'OE' },
    { id: 'u4', name: 'Sara Kim',   email: 'sara@demo.com',  password: hash, initials: 'SK' }
  );

  // Seed projects
  const p1 = { id: 'p1', name: 'Marketing Site', emoji: '🌐', color: '#EEEDFE', sprint: 'Sprint 4', memberIds: ['u1','u2','u3'], ownerId: 'u1', createdAt: new Date().toISOString() };
  const p2 = { id: 'p2', name: 'Mobile App',     emoji: '📱', color: '#E6F1FB', sprint: 'Sprint 2', memberIds: ['u2','u4','u3'], ownerId: 'u2', createdAt: new Date().toISOString() };
  store.projects.push(p1, p2);

  // Seed tasks
  const tasks = [
    { id: 't1', projectId: 'p1', title: 'Homepage redesign',        status: 'todo',       priority: 'high', tags: ['feat','ux'],   assigneeIds: ['u1','u2'], desc: 'Revamp the homepage with updated brand visuals.', due: '2025-06-20' },
    { id: 't2', projectId: 'p1', title: 'Write copy for about page', status: 'todo',       priority: 'med',  tags: ['docs'],        assigneeIds: ['u4'],      desc: 'Draft copy highlighting team culture.',           due: '2025-06-22' },
    { id: 't3', projectId: 'p1', title: 'SEO metadata setup',       status: 'inprogress', priority: 'med',  tags: ['infra'],       assigneeIds: ['u3'],      desc: 'Add meta tags and structured data to all pages.', due: '2025-06-19' },
    { id: 't4', projectId: 'p1', title: 'Dark mode toggle',         status: 'inprogress', priority: 'high', tags: ['feat','ux'],   assigneeIds: ['u1','u4'], desc: 'Implement persistent dark/light mode switch.',     due: '2025-06-18' },
    { id: 't5', projectId: 'p1', title: 'Contact form integration', status: 'review',     priority: 'low',  tags: ['feat'],        assigneeIds: ['u2'],      desc: 'Connect contact form to Mailchimp.',               due: '2025-06-17' },
    { id: 't6', projectId: 'p1', title: 'Brand color tokens',       status: 'done',       priority: 'low',  tags: ['ux'],          assigneeIds: ['u4'],      desc: 'Create design token system for brand palette.',    due: '2025-06-15' },
    { id: 't7', projectId: 'p2', title: 'Push notification system', status: 'todo',       priority: 'high', tags: ['feat'],        assigneeIds: ['u2'],      desc: 'Implement FCM push notifications.',                due: '2025-06-25' },
    { id: 't8', projectId: 'p2', title: 'Offline mode',             status: 'inprogress', priority: 'high', tags: ['feat','infra'],assigneeIds: ['u3','u4'], desc: 'Allow key app features to work without internet.',  due: '2025-06-21' },
    { id: 't9', projectId: 'p2', title: 'Onboarding flow',          status: 'done',       priority: 'med',  tags: ['ux','feat'],   assigneeIds: ['u2','u1'], desc: 'Three-step onboarding with permissions walkthrough.',due: '2025-06-12' },
  ];
  tasks.forEach(t => {
    store.tasks.push({ ...t, createdAt: new Date().toISOString() });
  });

  // Seed comments
  store.comments.push(
    { id: 'c1', taskId: 't1', authorId: 'u2', text: 'Wireframes are ready in Figma!', createdAt: new Date().toISOString() },
    { id: 'c2', taskId: 't5', authorId: 'u1', text: 'Form submits but email notifications are delayed. Check the webhook?', createdAt: new Date().toISOString() },
    { id: 'c3', taskId: 't5', authorId: 'u2', text: 'Fixed! Webhook was timing out. All good now.', createdAt: new Date().toISOString() },
    { id: 'c4', taskId: 't8', authorId: 'u3', text: 'Using IndexedDB for local caching. Sync logic almost done.', createdAt: new Date().toISOString() }
  );
})();

module.exports = store;
