import { useEffect, useState } from 'react';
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
        <h1>Blogposts</h1>
        <p>Thoughts, updates, and technical write-ups.</p>
      </div>

      {actionStatus && (
        <div id="form-status" role="status" aria-live="polite" style={{ marginBottom: '20px', fontWeight: 'bold' }}>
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

      {loading && <p role="status">Loading blogposts...</p>}
      {error && <p role="alert" style={{ color: '#A32121' }}>{error}</p>}

      {!loading && !error && blogs.length === 0 && (
        <p>No blogposts found.</p>
      )}

      {!loading && !error && blogs.length > 0 && (
        <div className="blogs">
          {blogs.map((blog) => {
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

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '15px' }}>
                      <Link to={`/blogs/${blog.id}`}>Read more..</Link>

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
        </div>
      )}
    </section>
  );
}