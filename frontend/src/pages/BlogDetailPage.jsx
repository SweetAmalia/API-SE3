import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { blogsApi } from '../api/blogsApi';

export default function BlogDetailPage() {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setBlog(null);

    blogsApi
      .getById(id, controller.signal)
      .then((data) => {
        setBlog(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.status === 404 ? `Blogpost with ID ${id} does not exist.` : err.message);
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  return (
    <section className="blog-post">
      {loading && <p role="status">Loading blogpost #{id}...</p>}

      {error && (
        <div className="blog-header">
          <h1>Blogpost Not Found</h1>
          <p role="alert" style={{ color: '#A32121' }}>{error}</p>
        </div>
      )}

      {!loading && !error && blog && (
        <article>
          <header className="blog-header">
            <h1>{blog.title}</h1>
            <p className="blog-date">
              Published on {new Date(blog.publicatieDatum).toLocaleDateString()}
            </p>
          </header>

          <section className="blog-section">
            <p style={{ whiteSpace: 'pre-line' }}>{blog.inhoud}</p>
          </section>
        </article>
      )}

      <Link to="/blogs" className="explore">&larr; Back to all blogs</Link>
    </section>
  );
}