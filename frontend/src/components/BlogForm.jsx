import { useState, useEffect } from 'react';

const todayISO = () => new Date().toISOString().split('T')[0];

export default function BlogForm({ initialData = null, onSubmit, onCancel }) {
  const [title, setTitle] = useState('');
  const [inhoud, setInhoud] = useState('');
  const [publicatieDatum, setPublicatieDatum] = useState(todayISO());
  const [clientErrors, setClientErrors] = useState({});
  const [serverErrors, setServerErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setInhoud(initialData.inhoud || '');
      setPublicatieDatum(
        initialData.publicatieDatum ? initialData.publicatieDatum.split('T')[0] : todayISO()
      );
    } else {
      setTitle('');
      setInhoud('');
      setPublicatieDatum(todayISO());
    }
    setClientErrors({});
    setServerErrors({});
    setGeneralError('');
  }, [initialData]);

  const validate = () => {
    const errs = {};
    if (!title.trim()) errs.title = 'Title is verplicht.';
    if (!inhoud.trim()) errs.inhoud = 'Inhoud is verplicht.';
    if (!publicatieDatum) errs.publicatiedatum = 'PublicatieDatum is verplicht.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');
    setServerErrors({});

    const errs = validate();
    setClientErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        inhoud: inhoud.trim(),
        publicatieDatum: new Date(publicatieDatum).toISOString(),
      });
      if (!initialData) {
        setTitle('');
        setInhoud('');
        setPublicatieDatum(todayISO());
      }
    } catch (err) {
      setGeneralError(err.message);
      if (err.validationErrors) {
        const normalized = {};
        for (const [key, messages] of Object.entries(err.validationErrors)) {
          normalized[key.toLowerCase()] = Array.isArray(messages) ? messages.join(' ') : messages;
        }
        setServerErrors(normalized);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const getFieldError = (field) => clientErrors[field] || serverErrors[field];

  return (
    <form id="contact-form" onSubmit={handleSubmit} noValidate>
      <h2>{initialData ? `Edit Blog: ${initialData.title}` : 'Add New Blogpost'}</h2>

      <label htmlFor="blog-title">Title *</label>
      <input id="blog-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={Boolean(getFieldError('title'))} />
      {getFieldError('title') && <span role="alert">{getFieldError('title')}</span>}

      <label htmlFor="blog-date">Publicatie Datum *</label>
      <input id="blog-date" type="date" value={publicatieDatum} onChange={(e) => setPublicatieDatum(e.target.value)} aria-invalid={Boolean(getFieldError('publicatiedatum'))} />
      {getFieldError('publicatiedatum') && <span role="alert">{getFieldError('publicatiedatum')}</span>}

      <label htmlFor="blog-inhoud">Inhoud *</label>
      <textarea id="blog-inhoud" value={inhoud} onChange={(e) => setInhoud(e.target.value)} aria-invalid={Boolean(getFieldError('inhoud'))} />
      {getFieldError('inhoud') && <span role="alert">{getFieldError('inhoud')}</span>}

      {generalError && <span role="alert">{generalError}</span>}

      <div style={{ display: 'flex', gap: '10px' }}>
        <button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : initialData ? 'Save Changes' : 'Create Blogpost'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} style={{ marginTop: '20px', padding: '14px 20px' }}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}