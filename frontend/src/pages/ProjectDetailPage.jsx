import { Link, useParams } from 'react-router-dom';

export default function ProjectDetailPage() {
  const { id } = useParams();

  return (
    <section>
      <div className="project-header">
        <h1>Project #{id}</h1>
        <p>Project details will appear here.</p>
      </div>
      <Link to="/projects" className="explore">&larr; Back to all projects</Link>
    </section>
  );
}