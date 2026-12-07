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

  return (
    <section>
      {loading && <p role="status">Loading project #{id}...</p>}

      {error && (
        <div className="project-header">
          <h1>Project Not Found</h1>
          <p role="alert" style={{ color: '#A32121' }}>{error}</p>
        </div>
      )}

      {!loading && !error && project && (
        <article className="project-post">
          <header className="project-header">
            <p className="project-category">
              {project.categorie} &bull; {project.status}
            </p>
            <h1>{project.naam}</h1>
            <p className="project-date">
              Year: {project.jaar} | Duration: {project.duration}
            </p>
          </header>

          <div className="long-desc-box">
            <p>{project.omschrijving}</p>
            {project.link && (
              <p>
                <a href={project.link} target="_blank" rel="noreferrer" className="explore">
                  Visit Project Link &rarr;
                </a>
              </p>
            )}
          </div>
        </article>
      )}

      <Link to="/projects" className="explore">&larr; Back to all projects</Link>
    </section>
  );
}