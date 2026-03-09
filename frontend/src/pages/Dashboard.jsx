import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { workspaces as workspacesApi, projects as projectsApi } from '../api/client';
import './Dashboard.css';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [workspaces, setWorkspaces] = useState([]);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewWorkspace, setShowNewWorkspace] = useState(false);
  const [showNewProject, setShowNewProject] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [newProjectName, setNewProjectName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    workspacesApi
      .list()
      .then(setWorkspaces)
      .catch(() => setWorkspaces([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedWorkspaceId) {
      setProjects([]);
      return;
    }
    projectsApi
      .list(selectedWorkspaceId)
      .then(setProjects)
      .catch(() => setProjects([]));
  }, [selectedWorkspaceId]);

  const handleCreateWorkspace = async (e) => {
    e.preventDefault();
    if (!newWorkspaceName.trim()) return;
    setError('');
    setSubmitting(true);
    try {
      const ws = await workspacesApi.create({ name: newWorkspaceName.trim() });
      setWorkspaces((prev) => [ws, ...prev]);
      setSelectedWorkspaceId(ws._id);
      setNewWorkspaceName('');
      setShowNewWorkspace(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProjectName.trim() || !selectedWorkspaceId) return;
    setError('');
    setSubmitting(true);
    try {
      const proj = await projectsApi.create(selectedWorkspaceId, { name: newProjectName.trim() });
      setProjects((prev) => [proj, ...prev]);
      setNewProjectName('');
      setShowNewProject(false);
      navigate(`/workspace/${selectedWorkspaceId}/project/${proj._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedWorkspace = workspaces.find((w) => w._id === selectedWorkspaceId);
  if (selectedWorkspaceId && !selectedWorkspace) setSelectedWorkspaceId(workspaces[0]?._id ?? null);

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1 className="dashboard-brand">SprintFlow</h1>
        <div className="dashboard-user">
          <span className="dashboard-user-name">{user?.name}</span>
          <button type="button" className="dashboard-logout" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      <div className="dashboard-body">
        <aside className="dashboard-sidebar">
          <h2 className="sidebar-title">Workspaces</h2>
          {loading ? (
            <p className="sidebar-muted">Loading…</p>
          ) : (
            <>
              <ul className="sidebar-list">
                {workspaces.map((w) => (
                  <li key={w._id}>
                    <button
                      type="button"
                      className={`sidebar-item ${selectedWorkspaceId === w._id ? 'active' : ''}`}
                      onClick={() => setSelectedWorkspaceId(w._id)}
                    >
                      <span className="sidebar-item-dot" />
                      {w.name}
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="sidebar-add"
                onClick={() => setShowNewWorkspace(true)}
              >
                + New workspace
              </button>
            </>
          )}

          {showNewWorkspace && (
            <form className="sidebar-form" onSubmit={handleCreateWorkspace}>
              <input
                value={newWorkspaceName}
                onChange={(e) => setNewWorkspaceName(e.target.value)}
                placeholder="Workspace name"
                autoFocus
              />
              <div className="sidebar-form-actions">
                <button type="submit" disabled={submitting}>Create</button>
                <button type="button" onClick={() => setShowNewWorkspace(false)}>Cancel</button>
              </div>
            </form>
          )}
        </aside>

        <main className="dashboard-main">
          {error && <div className="dashboard-error">{error}</div>}
          {selectedWorkspaceId ? (
            <>
              <div className="main-header">
                <h2>{selectedWorkspace?.name ?? 'Workspace'}</h2>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setShowNewProject(true)}
                >
                  New project
                </button>
              </div>

              {showNewProject && (
                <form className="main-new-project" onSubmit={handleCreateProject}>
                  <input
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    placeholder="Project name"
                    autoFocus
                  />
                  <div className="main-new-project-actions">
                    <button type="submit" className="btn-primary" disabled={submitting}>
                      Create & open
                    </button>
                    <button type="button" onClick={() => setShowNewProject(false)}>Cancel</button>
                  </div>
                </form>
              )}

              <div className="project-grid">
                {projects.map((p) => (
                  <Link
                    key={p._id}
                    to={`/workspace/${selectedWorkspaceId}/project/${p._id}`}
                    className="project-card"
                  >
                    <span className="project-card-name">{p.name}</span>
                    <span className="project-card-meta">Open board →</span>
                  </Link>
                ))}
                {projects.length === 0 && !showNewProject && (
                  <p className="main-empty">No projects yet. Create one to get started.</p>
                )}
              </div>
            </>
          ) : (
            <div className="main-empty-state">
              <p>Select a workspace or create one to manage projects.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
