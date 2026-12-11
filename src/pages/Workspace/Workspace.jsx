import React, { useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, Link, NavLink, Outlet, useOutletContext } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, Users, Activity, Plus, CheckCircle2, ArrowUpRight } from 'lucide-react';
import { AppContext } from '../../context/AppContext';
import { Sidebar } from '../../components/Sidebar/Sidebar';
import { Button } from '../../components/Button/Button';
import { Input } from '../../components/Input/Input';
import { TaskCard } from '../../components/TaskCard/TaskCard';
import { ProgressBar } from '../../components/ProgressBar/ProgressBar';
import './Workspace.css';

export const Workspace = () => {
  const { id } = useParams();
  const {
    projects,
    tasks,
    activities,
    addTask,
    updateTask,
    toggleTaskStatus,
    deleteTask,
    updateProject,
    currentUser,
  } = useContext(AppContext);

  const project = useMemo(() => projects.find((p) => p.id === id), [projects, id]);

  const projectTasks = useMemo(
    () => (project ? tasks.filter((t) => t.projectId === project.id) : []),
    [tasks, project]
  );

  const completedCount = useMemo(
    () => projectTasks.filter((t) => t.status === 'completed').length,
    [projectTasks]
  );
  const totalCount = projectTasks.length;
  const calculatedProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isOwner = Boolean(currentUser && project && project.ownerId === currentUser.id);
  const projectActivities = useMemo(
    () => (project ? (activities || []).filter((a) => a.projectId === project.id) : []),
    [activities, project]
  );

  if (!project) {
    return (
      <div className="container workspace-page">
        <div className="empty-state card">
          <h2>Workspace Not Found</h2>
          <p>The project workspace with ID "{id}" does not exist.</p>
          <Link to="/my-projects"><Button variant="copper">Back to My Projects</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container workspace-page">
      <div className="workspace-layout">
        <Sidebar projectId={project.id} />

        <main className="workspace-main">
          <div className="workspace-header-card card">
            <div className="workspace-header-top">
              <span className="badge badge-evergreen">{project.category}</span>
              <span className={`badge ${project.status === 'Open' ? 'badge-open' : project.status === 'In Progress' ? 'badge-in-progress' : 'badge-completed'}`}>
                {project.status}
              </span>
              <Link to={`/project/${project.id}`} className="workspace-details-link">
                Public Overview <ArrowUpRight size={14} />
              </Link>
            </div>

            <h1 className="workspace-title">{project.title}</h1>
            <p className="workspace-subtitle">{project.description}</p>

            <div className="workspace-progress-box">
              <div className="workspace-progress-meta">
                <span>Calculated Project Progress</span>
                <strong>{calculatedProgress}% ({completedCount}/{totalCount} Tasks Done)</strong>
              </div>
              <ProgressBar progress={calculatedProgress} size="lg" />
            </div>

            {/* Nested Route Navigation Tabs */}
            <nav className="workspace-tabs" aria-label="Workspace sections">
              <NavLink
                to={`/projects/${project.id}`}
                end
                className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}
              >
                <LayoutDashboard size={16} /> Overview
              </NavLink>
              <NavLink
                to={`/projects/${project.id}/tasks`}
                className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}
              >
                <CheckSquare size={16} /> Tasks ({projectTasks.length})
              </NavLink>
              <NavLink
                to={`/projects/${project.id}/team`}
                className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}
              >
                <Users size={16} /> Team ({project.members.length})
              </NavLink>
              <NavLink
                to={`/projects/${project.id}/activity`}
                className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}
              >
                <Activity size={16} /> Activity
              </NavLink>
            </nav>
          </div>

          <Outlet
            context={{
              project,
              projectTasks,
              completedCount,
              totalCount,
              calculatedProgress,
              isOwner,
              projectActivities,
              currentUser,
              addTask,
              updateTask,
              toggleTaskStatus,
              deleteTask,
              updateProject,
            }}
          />
        </main>
      </div>
    </div>
  );
};

export const WorkspaceOverview = () => {
  const { project, totalCount, completedCount, isOwner, updateProject } = useOutletContext();

  return (
    <div className="workspace-overview">
      <div className="grid-2">
        <div className="card overview-card">
          <h3>Project Details</h3>
          <div className="detail-row">
            <span className="label">Owner:</span>
            <span>{project.ownerName}</span>
          </div>
          <div className="detail-row">
            <span className="label">Difficulty:</span>
            <span>{project.difficulty}</span>
          </div>
          <div className="detail-row">
            <span className="label">Target Team Size:</span>
            <span>{project.members.length} / {project.teamSize}</span>
          </div>
          <div className="detail-row">
            <span className="label">Goal:</span>
            <span>{project.goal || 'Complete project evaluation.'}</span>
          </div>
          {isOwner && (
            <div className="detail-row" style={{ alignItems: 'center', marginTop: '0.5rem' }}>
              <span className="label">Project Status:</span>
              <select
                value={project.status}
                onChange={(e) => updateProject(project.id, { status: e.target.value })}
                className="filter-select"
                aria-label="Update project status"
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          )}
        </div>

        <div className="card overview-card">
          <h3>Task Summary</h3>
          <div className="task-summary-grid">
            <div className="summary-box">
              <span className="num">{totalCount}</span>
              <span className="lbl">Total Tasks</span>
            </div>
            <div className="summary-box">
              <span className="num">{completedCount}</span>
              <span className="lbl">Completed</span>
            </div>
            <div className="summary-box">
              <span className="num">{totalCount - completedCount}</span>
              <span className="lbl">Pending</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const WorkspaceTasks = () => {
  const {
    project,
    projectTasks,
    completedCount,
    totalCount,
    currentUser,
    addTask,
    updateTask,
    toggleTaskStatus,
    deleteTask,
  } = useOutletContext();

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('Medium');
  const [newTaskAssignee, setNewTaskAssignee] = useState(
    () => project?.members?.[0]?.name || currentUser?.name || 'Unassigned'
  );
  const [showAddTaskForm, setShowAddTaskForm] = useState(false);
  const [taskFilter, setTaskFilter] = useState('all');

  useEffect(() => {
    if (project?.members?.length > 0) {
      const preferred = project.members.find((m) => m.id === currentUser?.id)?.name || project.members[0].name;
      setNewTaskAssignee(preferred);
    }
  }, [project?.id, project?.members, currentUser?.id]);

  const filteredTasks = useMemo(
    () =>
      projectTasks.filter((t) => {
        if (taskFilter === 'pending') return t.status !== 'completed';
        if (taskFilter === 'completed') return t.status === 'completed';
        return true;
      }),
    [projectTasks, taskFilter]
  );

  const handleCreateTaskSubmit = useCallback(
    (e) => {
      e.preventDefault();
      if (!newTaskTitle.trim()) return;
      addTask(project.id, newTaskTitle.trim(), newTaskPriority, newTaskAssignee);
      setNewTaskTitle('');
      setShowAddTaskForm(false);
    },
    [addTask, project.id, newTaskTitle, newTaskPriority, newTaskAssignee]
  );

  return (
    <div className="workspace-tasks-view">
      <div className="section-header-flex">
        <h3>Task Management</h3>
        <Button variant="copper" icon={Plus} size="sm" onClick={() => setShowAddTaskForm((v) => !v)}>
          {showAddTaskForm ? 'Close Form' : 'Add New Task'}
        </Button>
      </div>

      <div className="workspace-task-filters">
        <button
          type="button"
          className={`tab-btn ${taskFilter === 'all' ? 'active' : ''}`}
          onClick={() => setTaskFilter('all')}
        >
          All ({totalCount})
        </button>
        <button
          type="button"
          className={`tab-btn ${taskFilter === 'pending' ? 'active' : ''}`}
          onClick={() => setTaskFilter('pending')}
        >
          Pending ({totalCount - completedCount})
        </button>
        <button
          type="button"
          className={`tab-btn ${taskFilter === 'completed' ? 'active' : ''}`}
          onClick={() => setTaskFilter('completed')}
        >
          Completed ({completedCount})
        </button>
      </div>

      {showAddTaskForm && (
        <div className="card add-task-card">
          <h4>Create Project Task</h4>
          <form onSubmit={handleCreateTaskSubmit} className="add-task-form">
            <Input
              label="Task Title"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="e.g. Build navigation header component"
              required
            />

            <div className="grid-2">
              <Input
                label="Priority"
                type="select"
                value={newTaskPriority}
                onChange={(e) => setNewTaskPriority(e.target.value)}
                options={['High', 'Medium', 'Low']}
              />

              <Input
                label="Assignee"
                type="select"
                value={newTaskAssignee}
                onChange={(e) => setNewTaskAssignee(e.target.value)}
                options={project.members.map((m) => m.name)}
              />
            </div>

            <div className="form-actions">
              <Button type="submit" variant="copper" size="sm">
                Create Task
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="tasks-list-stack">
        {filteredTasks.length > 0 ? (
          filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggleStatus={toggleTaskStatus}
              onEdit={updateTask}
              onDelete={deleteTask}
            />
          ))
        ) : (
          <div className="empty-state card">
            <CheckSquare size={36} className="empty-state-icon" />
            <p>{projectTasks.length === 0 ? 'No tasks added to this project workspace yet.' : 'No tasks match the selected filter.'}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export const WorkspaceTeam = () => {
  const { project } = useOutletContext();

  return (
    <div className="workspace-team-view">
      <div className="section-header-flex">
        <h3>Project Team Roster ({project.members.length})</h3>
        <Link to="/find-teammates">
          <Button variant="outline" size="sm" icon={Users}>Invite Classmates</Button>
        </Link>
      </div>

      <div className="grid-2">
        {project.members.map((member, i) => (
          <div key={member.id || i} className="card team-member-card">
            <img
              src={member.avatar || "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80"}
              alt={member.name}
              className="team-avatar"
              referrerPolicy="no-referrer"
            />
            <div className="team-info">
              <h4>{member.name}</h4>
              <span className="badge badge-evergreen">{member.role}</span>
            </div>
            <Link to={`/profile/${member.id}`}>
              <Button variant="ghost" size="sm">Profile</Button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export const WorkspaceActivity = () => {
  const { project, projectActivities, calculatedProgress, completedCount, totalCount } = useOutletContext();

  return (
    <div className="workspace-activity-view">
      <h3>Project Activity History</h3>
      <div className="timeline card">
        {projectActivities.map((act) => (
          <div key={act.id} className="timeline-item">
            <div className={`timeline-icon ${act.type === 'team' ? 'icon-copper' : 'icon-evergreen'}`}>
              {act.type === 'team' ? <Users size={16} /> : <CheckCircle2 size={16} />}
            </div>
            <div className="timeline-content">
              <p>{act.message}</p>
              <span className="timeline-time">{act.timestamp}</span>
            </div>
          </div>
        ))}

        <div className="timeline-item">
          <div className="timeline-icon icon-evergreen"><CheckCircle2 size={16} /></div>
          <div className="timeline-content">
            <p>Current progress: <strong>{calculatedProgress}% completion</strong> ({completedCount}/{totalCount} tasks done).</p>
            <span className="timeline-time">Live calculation</span>
          </div>
        </div>

        <div className="timeline-item">
          <div className="timeline-icon icon-copper"><Users size={16} /></div>
          <div className="timeline-content">
            <p><strong>{project.ownerName}</strong> created the project workspace.</p>
            <span className="timeline-time">{project.createdAt || 'Sep 2026'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
