import { Link } from 'react-router-dom';

export default function RegisterPage() {
  return (
    <section className="contact-page">
      <div className="contact-header">
        <h1>Register</h1>
        <p>
          Already have an account?{' '}
          <Link to="/login" className="explore">Login here</Link>.
        </p>
      </div>
    </section>
  );
}