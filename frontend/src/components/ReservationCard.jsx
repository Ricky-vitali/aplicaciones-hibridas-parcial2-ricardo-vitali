import { useState } from 'react';
import { cancelReservation } from '../services/reservationService';

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const ReservationCard = ({ reservation, onCancelled }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const activity = reservation.activity;
  const isActive = reservation.status === 'active';

  const handleCancel = async () => {
    if (!confirm('¿Cancelar esta reserva?')) return;
    setLoading(true);
    setError('');
    try {
      await cancelReservation(reservation._id);
      onCancelled(reservation._id);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cancelar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-body reservation-card">
        <div className="reservation-card-header">
          <div>
            <h3 className="reservation-card-title">{activity?.title || 'Actividad eliminada'}</h3>
            <div className="meta-item mt-1">
              📅 {activity?.date ? formatDate(activity.date) : 'Sin fecha'}
            </div>
            {activity?.location && (
              <div className="meta-item">📍 {activity.location}</div>
            )}
          </div>
          <span className={`badge ${isActive ? 'badge-success' : 'badge-danger'}`}>
            {isActive ? 'Activa' : 'Cancelada'}
          </span>
        </div>

        <div className="flex gap-1">
          <span className="badge badge-secondary">Cantidad: {reservation.quantity}</span>
          {activity?.category && <span className="badge badge-primary">{activity.category}</span>}
          {activity?.price !== undefined && (
            <span className="badge badge-secondary">
              {activity.price === 0 ? 'Gratis' : `$${activity.price.toLocaleString('es-AR')}`}
            </span>
          )}
        </div>

        <div className="text-sm text-muted">
          Reservado el {new Date(reservation.createdAt).toLocaleDateString('es-AR')}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {isActive && (
          <button
            className="btn btn-danger btn-sm"
            onClick={handleCancel}
            disabled={loading}
            style={{ alignSelf: 'flex-start' }}
          >
            {loading ? 'Cancelando...' : 'Cancelar reserva'}
          </button>
        )}
      </div>
    </div>
  );
};

export default ReservationCard;
