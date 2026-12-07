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

  const paragraphs = (blog?.inhoud || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const isPortfolioBlog = (blog?.title || '').toLowerCase().includes('portfolio');

  return (
    <div id="top">
      {loading && <p role="status">Loading blogpost #{id}...</p>}

      {error && (
        <article className="blog-post">
          <div className="blog-header">
            <h1>Blogpost Not Found</h1>
            <p role="alert" style={{ color: '#A32121' }}>{error}</p>
          </div>
        </article>
      )}

      {!loading && !error && blog && (
        <article className="blog-post">
          <header className="blog-header">
            <p className="blog-category">Portfolio &amp; Development</p>
            <h1>{blog.title}</h1>
            <p className="blog-date">
              {new Date(blog.publicatieDatum).toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </header>

          <section className="blog-section">
            {paragraphs.map((text, index) => (
              <p key={index} style={{ whiteSpace: 'pre-line' }}>
                {text}
              </p>
            ))}

            {isPortfolioBlog && (
              <img src="/mockup.png" alt="Mockup of my portfolio website" />
            )}
          </section>
        </article>
      )}

      <div style={{ maxWidth: '800px', margin: '20px auto' }}>
        <Link to="/blogs" className="explore">
          &larr; Back to all blogs
        </Link>
      </div>

      <a href="#top" className="back-to-top" aria-label="Back to top">
        &uarr;
      </a>
    </div>
  );
}