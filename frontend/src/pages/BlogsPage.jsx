import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { blogsApi } from '../api/blogsApi';
import { useAuth } from '../context/AuthContext';
import BlogForm from '../components/BlogForm';

export default function BlogsPage() {
  const { canManage } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionStatus, setActionStatus] = useState('');

  // Search & sort states (matching ProjectsPage & project.js)
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('date-new');

  // CRUD UI states
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);

  const loadBlogs = async (signal) => {
    setLoading(true);
    setError('');
    try {
      const data = await blogsApi.getAll(signal);
      setBlogs(Array.isArray(data) ? data : []);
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
    loadBlogs(controller.signal);
    return () => controller.abort();
  }, []);

  const filteredBlogs = useMemo(() => {
    const term = search.toLowerCase();

    return blogs
      .filter(
        (b) =>
          (b.title || '').toLowerCase().includes(term) ||
          (b.inhoud || '').toLowerCase().includes(term)
      )
      .sort((a, b) => {
        if (sortBy === 'date-new') {
          return new Date(b.publicatieDatum) - new Date(a.publicatieDatum);
        }
        if (sortBy === 'date-old') {
          return new Date(a.publicatieDatum) - new Date(b.publicatieDatum);
        }
        if (sortBy === 'title-asc') {
          return (a.title || '').localeCompare(b.title || '');
        }
        if (sortBy === 'title-desc') {
          return (b.title || '').localeCompare(a.title || '');
        }
        return 0;
      });
  }, [blogs, search, sortBy]);

  const handleCreate = async (dto) => {
    await blogsApi.create(dto);
    setShowCreateForm(false);
    setActionStatus('Blogpost successfully created and saved to database.');
    await loadBlogs();
  };

  const handleUpdate = async (dto) => {
    await blogsApi.update(editingBlog.id, dto);
    setEditingBlog(null);
    setActionStatus('Blogpost successfully updated.');
    await loadBlogs();
  };

  const handleDelete = async (blog) => {
    const confirmed = window.confirm(`Are you sure you want to delete "${blog.title}"?`);
    if (!confirmed) return;

    setActionStatus('');
    try {
      await blogsApi.remove(blog.id);
      setActionStatus(`Blogpost "${blog.title}" deleted.`);
      await loadBlogs();
    } catch (err) {
      setActionStatus(err.message);
    }
  };

  return (
    <section>
      <div className="blog-header">
        <h1>My Blogs</h1>
        <p>Here are some of my latest blog posts.</p>
      </div>

      {actionStatus && (
        <div
          id="form-status"
          role="status"
          aria-live="polite"
          style={{ marginBottom: '20px', fontWeight: 'bold' }}
        >
          {actionStatus}
        </div>
      )}

      {canManage && (
        <div style={{ marginBottom: '20px' }}>
          <button
            type="button"
            onClick={() => {
              setEditingBlog(null);
              setShowCreateForm((prev) => !prev);
            }}
            style={{ padding: '10px 16px', cursor: 'pointer' }}
          >
            {showCreateForm ? 'Close Form' : '+ Add New Blogpost'}
          </button>
        </div>
      )}

      {canManage && showCreateForm && (
        <BlogForm onSubmit={handleCreate} onCancel={() => setShowCreateForm(false)} />
      )}

      {canManage && editingBlog && (
        <BlogForm
          initialData={editingBlog}
          onSubmit={handleUpdate}
          onCancel={() => setEditingBlog(null)}
        />
      )}

      {/* Search & Sort Controls (reusing .project-controls CSS) */}
      <div className="project-controls">
        <input
          type="text"
          placeholder="Search blogposts..."
          aria-label="Search blogposts"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          aria-label="Sort blogposts"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="date-new">Date newest</option>
          <option value="date-old">Date oldest</option>
          <option value="title-asc">Title A-Z</option>
          <option value="title-desc">Title Z-A</option>
        </select>
      </div>

      {loading && <p role="status">Loading blogposts...</p>}
      {error && (
        <p role="alert" style={{ color: '#A32121' }}>
          {error}
        </p>
      )}

      {!loading && !error && filteredBlogs.length === 0 && <p>No blogposts found.</p>}

      {!loading && !error && filteredBlogs.length > 0 && (
        <section className="blogs">
          {filteredBlogs.map((blog) => {
            const content = blog.inhoud || '';
            return (
              <div key={blog.id} className="card">
                <div className="container">
                  <article>
                    <h2>{blog.title}</h2>
                    <p className="blog-date">
                      Published: {new Date(blog.publicatieDatum).toLocaleDateString()}
                    </p>
                    <p>
                      {content.length > 180 ? `${content.slice(0, 180)}...` : content}
                    </p>

                    <div className="tags">
                      <span>#Portfolio</span>
                      <span>#Blog</span>
                    </div>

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
                      <Link to={`/blogs/${blog.id}`} className="explore">
                        Read more..
                      </Link>

                      {canManage && (
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={() => {
                              setShowCreateForm(false);
                              setEditingBlog(blog);
                            }}
                          >
                            Edit
                          </button>
                          <button type="button" onClick={() => handleDelete(blog)}>
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </section>
  );
}