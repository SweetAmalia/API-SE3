import { Link } from 'react-router-dom';

export default function LoginPage() {
  return (
    <section className="contact-page">
      <div className="contact-header">
        <h1>Login</h1>
        <p>Sign in to manage portfolio content.</p>
      </div>

      {/* Login form will be added here in Phase 4 */}

      <p>
        Need a visitor (Gast) account?{' '}
        <Link to="/register" className="explore">
          Register here
        </Link>
      </p>
    </section>
  );
}