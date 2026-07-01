import { useState } from 'react';
import ErrorMessage from './ErrorMessage';

const CATEGORIES = [
  'Aventura', 'Arte y Cultura', 'Gastronomía', 'Danza',
  'Ciencia', 'Deportes', 'Turismo', 'Educación', 'Música', 'Bienestar',
];

const toInputDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toISOString().slice(0, 16);
};

const ActivityForm = ({ initialData = {}, onSubmit, loading, submitLabel = 'Guardar' }) => {
  const [form, setForm] = useState({
    title: initialData.title || '',
    description: initialData.description || '',
    category: initialData.category || '',
    date: toInputDate(initialData.date),
    location: initialData.location || '',
    capacity: initialData.capacity || '',
    price: initialData.price ?? '',
    imageUrl: initialData.imageUrl || '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'El título es requerido';
    else if (form.title.trim().length < 3) errs.title = 'El título debe tener al menos 3 caracteres';
    if (!form.description.trim()) errs.description = 'La descripción es requerida';
    if (!form.category) errs.category = 'La categoría es requerida';
    if (!form.date) errs.date = 'La fecha es requerida';
    if (!form.location.trim()) errs.location = 'La ubicación es requerida';
    if (!form.capacity) errs.capacity = 'La capacidad es requerida';
    else if (Number(form.capacity) < 1) errs.capacity = 'La capacidad debe ser mayor a 0';
    if (form.price !== '' && Number(form.price) < 0) errs.price = 'El precio no puede ser negativo';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    try {
      await onSubmit({
        ...form,
        capacity: Number(form.capacity),
        price: form.price !== '' ? Number(form.price) : 0,
        imageUrl: form.imageUrl.trim() || null,
      });
    } catch (error) {
      const msg = error.response?.data?.message || 'Error al guardar la actividad';
      setServerError(msg);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <ErrorMessage message={serverError} />

      <div className="form-group">
        <label className="form-label">Título *</label>
        <input name="title" value={form.title} onChange={handleChange}
          className={`form-input${errors.title ? ' error' : ''}`} placeholder="Ej: Senderismo en la Montaña" />
        {errors.title && <span className="form-error">{errors.title}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Descripción *</label>
        <textarea name="description" value={form.description} onChange={handleChange}
          className={`form-input${errors.description ? ' error' : ''}`}
          rows={4} placeholder="Describe la actividad..." />
        {errors.description && <span className="form-error">{errors.description}</span>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="form-group">
          <label className="form-label">Categoría *</label>
          <select name="category" value={form.category} onChange={handleChange}
            className={`form-input${errors.category ? ' error' : ''}`}>
            <option value="">Seleccionar...</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          {errors.category && <span className="form-error">{errors.category}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Fecha y hora *</label>
          <input type="datetime-local" name="date" value={form.date} onChange={handleChange}
            className={`form-input${errors.date ? ' error' : ''}`} />
          {errors.date && <span className="form-error">{errors.date}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Capacidad *</label>
          <input type="number" name="capacity" value={form.capacity} onChange={handleChange}
            min="1" className={`form-input${errors.capacity ? ' error' : ''}`} placeholder="Ej: 20" />
          {errors.capacity && <span className="form-error">{errors.capacity}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Precio (ARS)</label>
          <input type="number" name="price" value={form.price} onChange={handleChange}
            min="0" step="0.01" className={`form-input${errors.price ? ' error' : ''}`} placeholder="0 = Gratis" />
          {errors.price && <span className="form-error">{errors.price}</span>}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Ubicación *</label>
        <input name="location" value={form.location} onChange={handleChange}
          className={`form-input${errors.location ? ' error' : ''}`} placeholder="Ej: Parque Nacional, Bariloche" />
        {errors.location && <span className="form-error">{errors.location}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">URL de imagen (opcional)</label>
        <input name="imageUrl" value={form.imageUrl} onChange={handleChange}
          className="form-input" placeholder="https://..." />
        <span className="form-hint">Ingresa una URL de imagen para mostrar en la actividad</span>
      </div>

      <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
        {loading ? 'Guardando...' : submitLabel}
      </button>
    </form>
  );
};

export default ActivityForm;
