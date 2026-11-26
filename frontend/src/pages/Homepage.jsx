import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <section className="introduction">
      <h1>Welcome to my Portfolio</h1>
      <article>
        <div className="introduction-text">
          <h2>Hi, I&apos;m Ling!</h2>
          <p>
            Welcome to my portfolio! Explore my{' '}
            <Link to="/projects" className="explore">projects</Link> or read my{' '}
            <Link to="/blogs" className="explore">blogposts</Link>.
          </p>
        </div>
      </article>
    </section>
  );
}