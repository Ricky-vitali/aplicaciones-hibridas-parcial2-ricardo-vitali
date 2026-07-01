import { useState, useEffect } from 'react';
import { getActivities } from '../services/activityService';
import ActivityCard from '../components/ActivityCard';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

const CATEGORIES = [
  'Todas', 'Aventura', 'Arte y Cultura', 'Gastronomía', 'Danza',
  'Ciencia', 'Deportes', 'Turismo', 'Educación', 'Música', 'Bienestar',
];

const Activities = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchActivities = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (search) params.search = search;
        if (category && category !== 'Todas') params.category = category;
        const data = await getActivities(params);
        setActivities(data.activities);
        setTotal(data.total);
      } catch {
        setError('Error al cargar las actividades');
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchActivities, 300);
    return () => clearTimeout(timer);
  }, [search, category]);

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Actividades disponibles</h1>
          <p className="page-subtitle">
            {!loading && `${total} actividad${total !== 1 ? 'es' : ''} encontrada${total !== 1 ? 's' : ''}`}
          </p>
        </div>

        <div className="filters-bar">
          <input
            type="text"
            placeholder="Buscar actividades..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input search-input"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="form-input"
            style={{ width: 'auto' }}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c === 'Todas' ? '' : c}>{c}</option>
            ))}
          </select>
        </div>

        <ErrorMessage message={error} />

        {loading ? (
          <Loader text="Cargando actividades..." />
        ) : activities.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <h3 className="empty-state-title">Sin resultados</h3>
            <p className="empty-state-text">No encontramos actividades con esos filtros.</p>
          </div>
        ) : (
          <div className="grid grid-3">
            {activities.map((activity) => (
              <ActivityCard key={activity._id} activity={activity} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Activities;
