import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getActivityById } from '../services/activityService';
import { createReservation } from '../services/reservationService';
import useAuth from '../hooks/useAuth';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const ActivityDetail = () => {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();

  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reserving, setReserving] = useState(false);
  const [reserveError, setReserveError] = useState('');
  const [reserveSuccess, setReserveSuccess] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getActivityById(id);
        setActivity(data.activity);
      } catch {
        setError('Actividad no encontrada');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const handleReserve = async () => {
    setReserveError('');
    setReserveSuccess('');
    if (quantity < 1) { setReserveError('La cantidad debe ser al menos 1'); return; }
    if (quantity > activity.availableCapacity) {
      setReserveError(`Solo hay ${activity.availableCapacity} cupo(s) disponibles`);
      return;
    }

    setReserving(true);
    try {
      await createReservation({ activityId: id, quantity: Number(quantity) });
      setReserveSuccess('¡Reserva realizada con éxito!');
      const data = await getActivityById(id);
      setActivity(data.activity);
    } catch (err) {
      setReserveError(err.response?.data?.message || 'Error al reservar');
    } finally {
      setReserving(false);
    }
  };

  if (loading) return <Loader />;
  if (error) return (
    <div className="page"><div className="container"><ErrorMessage message={error} /></div></div>
  );

  const isAvailable = activity.availableCapacity > 0;

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 800 }}>
        <Link to="/activities" className="btn btn-ghost btn-sm mb-2" style={{ display: 'inline-flex', marginBottom: '1rem' }}>
          ← Volver a actividades
        </Link>

        <div className="card">
          {activity.imageUrl ? (
            <img src={activity.imageUrl} alt={activity.title} style={{ width: '100%', height: 320, objectFit: 'cover' }} />
          ) : (
            <div style={{ height: 200, background: 'linear-gradient(135deg, var(--primary) 0%, #7c3aed 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem' }}>
              📌
            </div>
          )}

          <div className="card-body">
            <div className="tags-row mb-1">
              <span className="badge badge-primary">{activity.category}</span>
              {!isAvailable && <span className="badge badge-danger">Sin cupos</span>}
              {isAvailable && activity.availableCapacity <= 5 && (
                <span className="badge badge-warning">¡Últimos {activity.availableCapacity} cupos!</span>
              )}
            </div>

            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.75rem' }}>{activity.title}</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1rem' }}>
              <div className="meta-item">📅 {formatDate(activity.date)}</div>
              <div className="meta-item">📍 {activity.location}</div>
              <div className="meta-item">👥 {activity.reservedCount} / {activity.capacity} reservados</div>
              <div className="meta-item">✅ {activity.availableCapacity} cupos disponibles</div>
              {activity.createdBy && (
                <div className="meta-item">👤 Organiza: {activity.createdBy.name}</div>
              )}
            </div>

            <div className="divider" />

            <p style={{ lineHeight: 1.8, color: 'var(--text)', marginBottom: '1.5rem' }}>{activity.description}</p>

            <div className="divider" />

            <div className="flex items-center justify-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <div className="price-display">
                  {activity.price === 0 ? 'Gratis' : `$${activity.price.toLocaleString('es-AR')}`}
                </div>
                <div className="text-sm text-muted">por persona</div>
              </div>

              {isAdmin ? (
                <div className="flex gap-1">
                  <Link to={`/admin/activities/${activity._id}/edit`} className="btn btn-secondary">
                    Editar actividad
                  </Link>
                </div>
              ) : user ? (
                <div>
                  {reserveSuccess ? (
                    <div>
                      <div className="alert alert-success">{reserveSuccess}</div>
                      <Link to="/my-reservations" className="btn btn-secondary btn-sm">Ver mis reservas</Link>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Cantidad</label>
                        <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)}
                          min="1" max={activity.availableCapacity}
                          className="form-input" style={{ width: 80 }}
                          disabled={!isAvailable} />
                      </div>
                      <button
                        className="btn btn-primary btn-lg"
                        onClick={handleReserve}
                        disabled={reserving || !isAvailable}
                      >
                        {reserving ? 'Reservando...' : isAvailable ? 'Reservar ahora' : 'Sin cupos'}
                      </button>
                    </div>
                  )}
                  {reserveError && <div className="alert alert-error mt-1">{reserveError}</div>}
                </div>
              ) : (
                <div className="alert alert-info" style={{ margin: 0 }}>
                  <Link to="/login" style={{ fontWeight: 600 }}>Iniciá sesión</Link> para reservar esta actividad
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityDetail;
