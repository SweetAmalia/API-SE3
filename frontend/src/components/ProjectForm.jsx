import { useState, useEffect } from 'react';

const EMPTY_FORM = {
  naam: '',
  omschrijving: '',
  duration: '',
  status: 'In Progress',
  categorie: 'Webdevelopment',
  jaar: new Date().getFullYear(),
  link: '',
};

export default function ProjectForm({ initialData = null, onSubmit, onCancel }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [clientErrors, setClientErrors] = useState({});
  const [serverErrors, setServerErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setForm({
        naam: initialData.naam || '',
        omschrijving: initialData.omschrijving || '',
        duration: initialData.duration || '',
        status: initialData.status || '',
        categorie: initialData.categorie || '',
        jaar: initialData.jaar || new Date().getFullYear(),
        link: initialData.link || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setClientErrors({});
    setServerErrors({});
    setGeneralError('');
  }, [initialData]);

  const validate = () => {
    const errs = {};
    if (!form.naam.trim()) errs.naam = 'Naam is verplicht.';
    if (!form.omschrijving.trim()) errs.omschrijving = 'Omschrijving is verplicht.';
    if (!form.duration.trim()) errs.duration = 'Duration is verplicht.';
    if (!form.status.trim()) errs.status = 'Status is verplicht.';
    if (!form.categorie.trim()) errs.categorie = 'Categorie is verplicht.';
    const yearNum = Number(form.jaar);
    if (!yearNum || yearNum < 1900 || yearNum > 2100) {
      errs.jaar = 'Geef een geldig jaar op (1900 - 2100).';
    }
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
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
        ...form,
        jaar: Number(form.jaar),
        link: form.link.trim() || null,
      });
      if (!initialData) setForm(EMPTY_FORM);
    } catch (err) {
      setGeneralError(err.message);
      if (err.validationErrors) {
        // Normalize PascalCase keys from ASP.NET to camelCase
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
      <h2>{initialData ? `Edit Project: ${initialData.naam}` : 'Add New Project'}</h2>

      <label htmlFor="proj-naam">Naam *</label>
      <input id="proj-naam" name="naam" type="text" value={form.naam} onChange={handleChange} aria-invalid={Boolean(getFieldError('naam'))} />
      {getFieldError('naam') && <span role="alert">{getFieldError('naam')}</span>}

      <label htmlFor="proj-omschrijving">Omschrijving *</label>
      <textarea id="proj-omschrijving" name="omschrijving" value={form.omschrijving} onChange={handleChange} aria-invalid={Boolean(getFieldError('omschrijving'))} />
      {getFieldError('omschrijving') && <span role="alert">{getFieldError('omschrijving')}</span>}

      <label htmlFor="proj-duration">Duration *</label>
      <input id="proj-duration" name="duration" type="text" placeholder="e.g. 4 weeks" value={form.duration} onChange={handleChange} aria-invalid={Boolean(getFieldError('duration'))} />
      {getFieldError('duration') && <span role="alert">{getFieldError('duration')}</span>}

      <label htmlFor="proj-status">Status *</label>
      <input id="proj-status" name="status" type="text" placeholder="e.g. Completed / In Progress" value={form.status} onChange={handleChange} aria-invalid={Boolean(getFieldError('status'))} />
      {getFieldError('status') && <span role="alert">{getFieldError('status')}</span>}

      <label htmlFor="proj-categorie">Categorie *</label>
      <input id="proj-categorie" name="categorie" type="text" placeholder="e.g. Webdevelopment" value={form.categorie} onChange={handleChange} aria-invalid={Boolean(getFieldError('categorie'))} />
      {getFieldError('categorie') && <span role="alert">{getFieldError('categorie')}</span>}

      <label htmlFor="proj-jaar">Jaar *</label>
      <input id="proj-jaar" name="jaar" type="number" min="1900" max="2100" value={form.jaar} onChange={handleChange} aria-invalid={Boolean(getFieldError('jaar'))} />
      {getFieldError('jaar') && <span role="alert">{getFieldError('jaar')}</span>}

      <label htmlFor="proj-link">Link (optional)</label>
      <input
        id="proj-link"
        name="link"
        type="url"
        placeholder="https://..."
        value={form.link}
        onChange={handleChange}
        aria-invalid={Boolean(getFieldError('link'))}
      />
      {getFieldError('link') && <span role="alert">{getFieldError('link')}</span>}

      {generalError && <span role="alert">{generalError}</span>}

      <div style={{ display: 'flex', gap: '10px' }}>
        <button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : initialData ? 'Save Changes' : 'Create Project'}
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