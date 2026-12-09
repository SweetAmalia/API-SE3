import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { projectsApi } from '../api/projectsApi';
import { useAuth } from '../context/AuthContext';
import ProjectForm from '../components/ProjectForm';

const getProjectImage = (naam = '') => {
  const lower = naam.toLowerCase();
  if (lower.includes('portfolio')) {
    return { src: '/portfolio.png', alt: 'Homepage of the website portfolio' };
  }
  if (lower.includes('dodge') || lower.includes('valorant')) {
    return { src: '/dodge.png', alt: 'Valorant Dodge Game home screen' };
  }
  return null;
};

export default function ProjectsPage() {
  const { canManage, user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionStatus, setActionStatus] = useState('');

  // Filter & sort states
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('default');

  // CRUD UI states
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const loadProjects = async (signal) => {
    setLoading(true);
    setError('');
    try {
      const data = await projectsApi.getAll(signal);
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    loadProjects(controller.signal);
    return () => controller.abort();
  }, []);

  const categories = useMemo(() => {
    const set = new Set(projects.map((p) => p.categorie).filter(Boolean));
    return ['all', ...Array.from(set)];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects
      .filter((p) => {
        const matchesCategory = category === 'all' || p.categorie === category;
        const term = search.toLowerCase();
        const matchesSearch =
          (p.naam || '').toLowerCase().includes(term) ||
          (p.omschrijving || '').toLowerCase().includes(term);
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'name-asc') return (a.naam || '').localeCompare(b.naam || '');
        if (sortBy === 'name-desc') return (b.naam || '').localeCompare(a.naam || '');
        if (sortBy === 'year-new') return (b.jaar || 0) - (a.jaar || 0);
        if (sortBy === 'year-old') return (a.jaar || 0) - (b.jaar || 0);
        return 0;
      });
  }, [projects, category, search, sortBy]);

  const handleCreate = async (dto) => {
    await projectsApi.create(dto);
    setShowCreateForm(false);
    setActionStatus('Project successfully created and saved to database.');
    await loadProjects();
  };

  const handleUpdate = async (dto) => {
    await projectsApi.update(editingProject.id, dto);
    setEditingProject(null);
    setActionStatus('Project successfully updated.');
    await loadProjects();
  };

  const handleDelete = async (project) => {
    const confirmed = window.confirm(`Are you sure you want to delete "${project.naam}"?`);
    if (!confirmed) return;

    setActionStatus('');
    try {
      await projectsApi.remove(project.id);
      setActionStatus(`Project "${project.naam}" deleted.`);
      await loadProjects();
    } catch (err) {
      setActionStatus(err.message);
    }
  };

  const handleTestForbidden = async () => {
    setActionStatus('');
    try {
      await projectsApi.create({
        naam: 'Unauthorized Test',
        omschrijving: 'Testing 403 Forbidden as Gast',
        categorie: 'Test',
        jaar: 2026,
        status: 'Concept',
        duration: '1 week',
      });
    } catch (err) {
      setActionStatus(err.message);
    }
  };

  const isStatusError =
    actionStatus.startsWith('401') || actionStatus.startsWith('403');

  return (
    <section>
      <div className="project-header">
        <h1>Projects</h1>
        <p>Explore my technical projects and experiments.</p>
      </div>

      {actionStatus && (
        <div
          id="form-status"
          role={isStatusError ? 'alert' : 'status'}
          aria-live="polite"
          style={{
            marginBottom: '20px',
            fontWeight: 'bold',
            color: isStatusError ? '#A32121' : 'inherit',
          }}
        >
          {actionStatus}
        </div>
      )}

      {canManage && (
        <div style={{ marginBottom: '20px' }}>
          <button
            type="button"
            onClick={() => {
              setEditingProject(null);
              setShowCreateForm((prev) => !prev);
            }}
            style={{ padding: '10px 16px', cursor: 'pointer' }}
          >
            {showCreateForm ? 'Close Form' : '+ Add New Project'}
          </button>
        </div>
      )}

      {user && !canManage && (
        <div
          role="status"
          style={{
            padding: '12px 16px',
            marginBottom: '20px',
            border: '1px solid #cbd5e1',
            backgroundColor: '#f8fafc',
            borderRadius: '6px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <span>
            Logged in as <strong>Gast</strong> (read-only). Only <strong>Editor</strong> or{' '}
            <strong>Admin</strong> roles can create, edit, or delete projects.
          </span>
          <button
            type="button"
            onClick={handleTestForbidden}
            style={{ padding: '6px 12px', cursor: 'pointer' }}
          >
            Check Write Access
          </button>
        </div>
      )}

      {canManage && showCreateForm && (
        <ProjectForm onSubmit={handleCreate} onCancel={() => setShowCreateForm(false)} />
      )}

      {canManage && editingProject && (
        <ProjectForm
          initialData={editingProject}
          onSubmit={handleUpdate}
          onCancel={() => setEditingProject(null)}
        />
      )}

      <div className="project-controls">
        <input
          type="text"
          placeholder="Search projects..."
          aria-label="Search projects"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          aria-label="Filter projects by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === 'all' ? 'All categories' : cat}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort projects"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="default">Default</option>
          <option value="name-asc">Name A-Z</option>
          <option value="name-desc">Name Z-A</option>
          <option value="year-new">Year newest</option>
          <option value="year-old">Year oldest</option>
        </select>
      </div>

      {loading && <p role="status">Loading projects...</p>}
      {error && (
        <p role="alert" style={{ color: '#A32121' }}>
          {error}
        </p>
      )}

      {!loading && !error && filteredProjects.length === 0 && <p>No projects found.</p>}

      {!loading && !error && filteredProjects.length > 0 && (
        <div className="projects">
          {filteredProjects.map((project) => {
            const img = getProjectImage(project.naam);

            return (
              <article key={project.id} className="card">
                {img && <img src={img.src} alt={img.alt} />}

                <div className="container" style={{ padding: '16px' }}>
                  <p className="project-category">
                    {project.categorie} &bull; {project.jaar} &bull; {project.status}
                  </p>
                  <h2>{project.naam}</h2>
                  <p>{project.omschrijving}</p>
                  <p>
                    <strong>Duration:</strong> {project.duration}
                  </p>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: '15px',
                      flexWrap: 'wrap',
                      gap: '10px',
                    }}
                  >
                    <Link to={`/projects/${project.id}`} className="explore">
                      View details &rarr;
                    </Link>

                    {canManage && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setShowCreateForm(false);
                            setEditingProject(project);
                          }}
                        >
                          Edit
                        </button>
                        <button type="button" onClick={() => handleDelete(project)}>
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}