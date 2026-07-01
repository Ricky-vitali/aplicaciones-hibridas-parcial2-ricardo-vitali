import { useState, useEffect } from 'react';
import { getMyReservations } from '../services/reservationService';
import ReservationCard from '../components/ReservationCard';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import { Link } from 'react-router-dom';

const MyReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getMyReservations();
        setReservations(data.reservations);
      } catch {
        setError('Error al cargar las reservas');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleCancelled = (id) => {
    setReservations((prev) =>
      prev.map((r) => r._id === id ? { ...r, status: 'cancelled' } : r)
    );
  };

  const active = reservations.filter((r) => r.status === 'active');
  const cancelled = reservations.filter((r) => r.status === 'cancelled');

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 800 }}>
        <div className="page-header">
          <h1 className="page-title">Mis reservas</h1>
          <p className="page-subtitle">{reservations.length} reserva{reservations.length !== 1 ? 's' : ''} en total</p>
        </div>

        <ErrorMessage message={error} />

        {loading ? (
          <Loader />
        ) : reservations.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3 className="empty-state-title">No tenés reservas aún</h3>
            <p className="empty-state-text">Explorá las actividades disponibles y hacé tu primera reserva.</p>
            <Link to="/activities" className="btn btn-primary">Ver actividades</Link>
          </div>
        ) : (
          <>
            {active.length > 0 && (
              <div style={{ marginBottom: '2rem' }}>
                <h2 className="section-title">Activas ({active.length})</h2>
                <div className="grid" style={{ gap: '1rem' }}>
                  {active.map((r) => (
                    <ReservationCard key={r._id} reservation={r} onCancelled={handleCancelled} />
                  ))}
                </div>
              </div>
            )}

            {cancelled.length > 0 && (
              <div>
                <h2 className="section-title" style={{ color: 'var(--text-muted)' }}>Canceladas ({cancelled.length})</h2>
                <div className="grid" style={{ gap: '1rem' }}>
                  {cancelled.map((r) => (
                    <ReservationCard key={r._id} reservation={r} onCancelled={handleCancelled} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MyReservations;
