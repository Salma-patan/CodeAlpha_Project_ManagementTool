// In-memory data store (replaces a real DB for this demo)
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

// Pre-seeded users for demo
const users = [
  {
    id: 'admin-001',
    name: 'Alice Admin',
    email: 'admin@projectflow.com',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin',
    avatar: 'AA',
    createdAt: new Date().toISOString()
  },
  {
    id: 'lead-001',
    name: 'Bob Leader',
    email: 'lead@projectflow.com',
    password: bcrypt.hashSync('lead123', 10),
    role: 'team_leader',
    avatar: 'BL',
    createdAt: new Date().toISOString()
  },
  {
    id: 'dev-001',
    name: 'Carol Dev',
    email: 'dev@projectflow.com',
    password: bcrypt.hashSync('dev123', 10),
    role: 'member',
    avatar: 'CD',
    createdAt: new Date().toISOString()
  },
  {
    id: 'client-001',
    name: 'David Client',
    email: 'client@projectflow.com',
    password: bcrypt.hashSync('client123', 10),
    role: 'client',
    avatar: 'DC',
    createdAt: new Date().toISOString()
  }
];

const projects = [
  {
    id: 'proj-001',
    name: 'E-Commerce Platform',
    description: 'Build a full-featured e-commerce platform with cart, payments, and admin panel.',
    status: 'active',
    createdBy: 'admin-001',
    teamLeader: 'lead-001',
    members: ['lead-001', 'dev-001'],
    clients: ['client-001'],
    createdAt: new Date().toISOString()
  }
];

const tasks = [
  {
    id: 'task-001',
    projectId: 'proj-001',
    title: 'Design Homepage UI',
    description: 'Create wireframes and mockups for the homepage.',
    status: 'todo',
    priority: 'high',
    type: 'design',
    assignedTo: 'dev-001',
    assignedBy: 'lead-001',
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
    comments: [],
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-002',
    projectId: 'proj-001',
    title: 'Backend API Setup',
    description: 'Set up REST API with authentication and core endpoints.',
    status: 'in_progress',
    priority: 'high',
    type: 'development',
    assignedTo: 'dev-001',
    assignedBy: 'lead-001',
    dueDate: new Date(Date.now() + 5 * 86400000).toISOString(),
    comments: [
      {
        id: 'comment-001',
        text: 'Started working on auth module.',
        userId: 'dev-001',
        createdAt: new Date().toISOString()
      }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-003',
    projectId: 'proj-001',
    title: 'QA Testing - Checkout Flow',
    description: 'Test all checkout steps including payment integration.',
    status: 'done',
    priority: 'medium',
    type: 'testing',
    assignedTo: 'dev-001',
    assignedBy: 'lead-001',
    dueDate: new Date(Date.now() - 2 * 86400000).toISOString(),
    comments: [],
    createdAt: new Date().toISOString()
  }
];

const notifications = [];

module.exports = { users, projects, tasks, notifications, uuidv4 };
