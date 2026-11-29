import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="contact-page">
      <div className="contact-header">
        <h1>404 - Page Not Found</h1>
        <p>Oops! That page doesn&apos;t exist.</p>
        <p>
          <Link to="/" className="explore">&larr; Return to Home</Link>
        </p>
      </div>
    </section>
  );
}