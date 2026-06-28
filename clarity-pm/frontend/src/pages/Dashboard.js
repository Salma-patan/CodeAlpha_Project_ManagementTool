import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import Board from '../components/Board';
import ProjectList from '../components/ProjectList';
import MyTasks from '../components/MyTasks';
import TaskModal from '../components/TaskModal';
import s from './Dashboard.module.css';

let socket;

export default function Dashboard() {
  const { user } = useAuth();
  const [view, setView] = useState('board');
  const [projects, setProjects] = useState([]);
  const [currentProject, setCurrentProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [selectedTaskCol, setSelectedTaskCol] = useState(null);
  const [search, setSearch] = useState('');

  // Socket.IO setup
  useEffect(() => {
    socket = io('http://localhost:5000');
    socket.on('task:created', t => setTasks(prev => [...prev, t]));
    socket.on('task:updated', t => setTasks(prev => prev.map(x => x.id === t.id ? t : x)));
    socket.on('task:deleted', ({ id }) => setTasks(prev => prev.filter(x => x.id !== id)));
    return () => socket.disconnect();
  }, []);

  // Load projects
  useEffect(() => {
    axios.get('/api/projects').then(res => {
      setProjects(res.data);
      if (res.data.length > 0 && !currentProject) setCurrentProject(res.data[0]);
    });
  }, []);

  // Load tasks for current project
  useEffect(() => {
    if (!currentProject) return;
    socket.emit('join-project', currentProject.id);
    axios.get(`/api/tasks?projectId=${currentProject.id}`).then(res => setTasks(res.data));
  }, [currentProject]);

  const switchProject = useCallback((proj) => {
    if (currentProject) socket.emit('leave-project', currentProject.id);
    setCurrentProject(proj);
    setView('board');
  }, [currentProject]);

  const createTask = async (data) => {
    await axios.post('/api/tasks', { ...data, projectId: currentProject.id });
  };

  const updateTask = async (id, data) => {
    const res = await axios.patch(`/api/tasks/${id}`, data);
    if (selectedTask?.id === id) setSelectedTask(res.data);
  };

  const deleteTask = async (id) => {
    await axios.delete(`/api/tasks/${id}`);
    setSelectedTask(null);
  };

  const createProject = async (data) => {
    const res = await axios.post('/api/projects', data);
    setProjects(prev => [...prev, res.data]);
    switchProject(res.data);
  };

  const openTask = (task, col) => { setSelectedTask(task); setSelectedTaskCol(col); };

  const tasksByStatus = (status) => tasks.filter(t => t.status === status && (
    !search || t.title.toLowerCase().includes(search.toLowerCase())
  ));

  return (
    <div className={s.app}>
      <Topbar user={user} search={search} onSearch={setSearch} currentProject={currentProject} onNewTask={() => createTask({ title: 'New task', status: 'todo' })} />
      <div className={s.body}>
        <Sidebar
          projects={projects} currentProject={currentProject}
          onSwitch={switchProject} view={view} onView={setView}
          onNewProject={() => setView('newproject')}
        />
        <main className={s.main}>
          {view === 'board' && currentProject && (
            <Board
              project={currentProject} tasksByStatus={tasksByStatus}
              onOpenTask={openTask} onCreateTask={createTask} onUpdateTask={updateTask}
            />
          )}
          {view === 'projects' && (
            <ProjectList projects={projects} onSwitch={switchProject} onCreate={createProject} />
          )}
          {view === 'mytasks' && (
            <MyTasks tasks={tasks} userId={user.id} onOpen={openTask} />
          )}
        </main>
      </div>
      {selectedTask && (
        <TaskModal
          task={selectedTask} col={selectedTaskCol}
          onClose={() => setSelectedTask(null)}
          onUpdate={updateTask} onDelete={deleteTask}
        />
      )}
    </div>
  );
}
