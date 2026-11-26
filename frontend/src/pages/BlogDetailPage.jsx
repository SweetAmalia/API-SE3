import { Link, useParams } from 'react-router-dom';

export default function BlogDetailPage() {
  const { id } = useParams();

  return (
    <section className="blog-post">
      <div className="blog-header">
        <h1>Blogpost #{id}</h1>
        <p>Blogpost content will appear here.</p>
      </div>
      <Link to="/blogs" className="explore">&larr; Back to all blogs</Link>
    </section>
  );
}