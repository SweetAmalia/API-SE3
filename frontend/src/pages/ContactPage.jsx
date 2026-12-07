import { useState } from 'react';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('');

  const validate = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const nextErrors = {
      name: name.trim().length >= 2 ? '' : 'Vul minimaal 2 tekens in.',
      email: emailRegex.test(email.trim()) ? '' : 'Vul een valide e-mail in.',
      message: message.trim().length >= 10 ? '' : 'Schrijf minimaal 10 tekens.',
    };
    setErrors(nextErrors);
    return !nextErrors.name && !nextErrors.email && !nextErrors.message;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validate()) {
      setStatus('There are still errors in the form.');
      return;
    }

    setStatus('Your message has been sent, Thank you!');
    setName('');
    setEmail('');
    setMessage('');
    setErrors({ name: '', email: '', message: '' });
  };

  return (
    <>
      <section className="contact-header">
        <h1>Get in Touch</h1>
        <p>
          Have a question, want to discuss a project, or simply want to connect? Feel free to
          send me a message using the form below.
        </p>
      </section>

      <form id="contact-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="name">Name</label>
        <input
          type="text"
          id="name"
          required
          minLength={2}
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-describedby="name-error"
          aria-invalid={Boolean(errors.name)}
        />
        <span id="name-error" role="alert">
          {errors.name}
        </span>

        <label htmlFor="email">E-mail</label>
        <input
          type="email"
          id="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-describedby="email-error"
          aria-invalid={Boolean(errors.email)}
        />
        <span id="email-error" role="alert">
          {errors.email}
        </span>

        <label htmlFor="message">Extra</label>
        <textarea
          id="message"
          required
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-describedby="message-error"
          aria-invalid={Boolean(errors.message)}
        />
        <span id="message-error" role="alert">
          {errors.message}
        </span>

        <button type="submit">Submit</button>
        <div id="form-status" aria-live="polite">
          {status}
        </div>
      </form>
    </>
  );
}