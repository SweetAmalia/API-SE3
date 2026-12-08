import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { projectsApi } from '../api/projectsApi';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setProject(null);

    projectsApi
      .getById(id, controller.signal)
      .then((data) => {
        setProject(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.status === 404 ? `Project with ID ${id} does not exist.` : err.message);
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  const titleLower = (project?.naam || '').toLowerCase();
  const isPortfolioProject = titleLower.includes('portfolio');
  const isDodgeProject = titleLower.includes('dodge') || titleLower.includes('valorant');

  const paragraphs = (project?.omschrijving || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div id="top">
      {loading && <p role="status">Loading project #{id}...</p>}

      {error && (
        <article className="project-post">
          <div className="project-header">
            <h1>Project Not Found</h1>
            <p role="alert" style={{ color: '#A32121' }}>
              {error}
            </p>
          </div>
        </article>
      )}

      {!loading && !error && project && (
        <>
          <article className="project-post">
            <header className="project-header">
              <p className="project-category">
                {project.categorie} &bull; {project.status}
              </p>
              <h1>{project.naam}</h1>
              <p className="project-date">
                {project.jaar} &bull; Duration: {project.duration}
              </p>
            </header>

            <div className="project-detail-grid">
              <aside className="short-desc-box" aria-label="Project Overview">
                <h2>Overview &amp; Preview</h2>
                <p>
                  <strong>Category:</strong> {project.categorie}
                </p>
                <p>
                  <strong>Status:</strong> {project.status}
                </p>
                <p>
                  <strong>Duration:</strong> {project.duration}
                </p>
                <p>
                  <strong>Year:</strong> {project.jaar}
                </p>
              </aside>
            </div>

            {isPortfolioProject && (
              <div className="left-col">
                <video controls autoPlay loop muted>
                  <source src="/website-showcase.mp4" type="video/mp4" />
                </video>
              </div>
            )}

            {!isPortfolioProject && isDodgeProject && (
              <div className="left-col">
                <img
                  src="/dodge.png"
                  alt="Valorant Dodge Game home screen showing controls and gamemodes"
                  style={{ width: '100%', borderRadius: '8px' }}
                />
              </div>
            )}
          </article>

          <article className="right-col long-desc-box">
            <section className="desc-section">
              <h2>Project Details</h2>
              {paragraphs.map((text, index) => (
                <p key={index} style={{ whiteSpace: 'pre-line' }}>
                  {text}
                </p>
              ))}

              {project.link && (
                <p style={{ marginTop: '16px' }}>
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noreferrer"
                    className="explore"
                  >
                    Visit Project Link &rarr;
                  </a>
                </p>
              )}
            </section>
          </article>
        </>
      )}

      <div style={{ maxWidth: '900px', margin: '20px auto' }}>
        <Link to="/projects" className="explore">
          &larr; Back to all projects
        </Link>
      </div>

      <a href="#top" className="back-to-top" aria-label="Back to top">
        &uarr;
      </a>
    </div>
  );
}