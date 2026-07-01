import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getActivities, deleteActivity } from '../services/activityService';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' });

const AdminActivities = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getActivities({ limit: 100 });
      setActivities(data.activities);
    } catch {
      setError('Error al cargar actividades');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!confirm(`¿Eliminar la actividad "${title}"? Esto también eliminará sus reservas.`)) return;
    setDeletingId(id);
    try {
      await deleteActivity(id);
      setActivities((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Error al eliminar');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="flex items-center justify-between mb-2" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h1 className="page-title">Gestión de Actividades</h1>
            <p className="page-subtitle">{activities.length} actividades registradas</p>
          </div>
          <Link to="/admin/activities/new" className="btn btn-primary">
            + Nueva actividad
          </Link>
        </div>

        <ErrorMessage message={error} />

        {loading ? (
          <Loader />
        ) : activities.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📌</div>
            <h3 className="empty-state-title">No hay actividades</h3>
            <p className="empty-state-text">Creá la primera actividad.</p>
            <Link to="/admin/activities/new" className="btn btn-primary">Crear actividad</Link>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Título</th>
                  <th>Categoría</th>
                  <th>Fecha</th>
                  <th>Ubicación</th>
                  <th>Capacidad</th>
                  <th>Precio</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {activities.map((a) => (
                  <tr key={a._id}>
                    <td>
                      <Link to={`/activities/${a._id}`} style={{ color: 'var(--primary)', fontWeight: 500 }}>
                        {a.title}
                      </Link>
                    </td>
                    <td><span className="badge badge-primary">{a.category}</span></td>
                    <td>{formatDate(a.date)}</td>
                    <td>{a.location}</td>
                    <td>{a.capacity}</td>
                    <td>{a.price === 0 ? 'Gratis' : `$${a.price.toLocaleString('es-AR')}`}</td>
                    <td>
                      <div className="flex gap-1">
                        <Link to={`/admin/activities/${a._id}/edit`} className="btn btn-secondary btn-sm">
                          Editar
                        </Link>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(a._id, a.title)}
                          disabled={deletingId === a._id}
                        >
                          {deletingId === a._id ? '...' : 'Eliminar'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminActivities;
