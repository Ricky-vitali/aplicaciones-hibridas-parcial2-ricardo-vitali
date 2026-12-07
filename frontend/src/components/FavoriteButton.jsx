import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useFavorites from '../hooks/useFavorites';

const HeartIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
    <path d="M12 20.5s-7.5-4.6-9.6-9.2C.9 8 2.6 4 6.4 4c2.3 0 3.8 1.3 4.6 2.6h2C13.8 5.3 15.3 4 17.6 4c3.8 0 5.5 4 4 7.3-2.1 4.6-9.6 9.2-9.6 9.2z" />
  </svg>
);

// variant "overlay": botón redondo sobre la imagen de la tarjeta.
// variant "inline": botón con texto, usado en el detalle.
const FavoriteButton = ({ activityId, activityTitle, variant = 'overlay' }) => {
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  const saved = isFavorite(activityId);

  const handleClick = async () => {
    if (!user) {
      navigate('/login', {
        state: { from: location, message: 'Iniciá sesión para guardar actividades en tus favoritos.' },
      });
      return;
    }
    setPending(true);
    setError('');
    try {
      await toggleFavorite(activityId);
    } catch {
      setError('No se pudo actualizar favoritos');
    } finally {
      setPending(false);
    }
  };

  // Overlay (solo ícono): nombre accesible fijo + aria-pressed comunica si está guardada.
  // Inline (con texto): el texto visible describe la acción y cambia con el estado.
  const isOverlay = variant === 'overlay';
  const actionText = saved ? 'Quitar de favoritos' : 'Guardar en favoritos';

  return (
    <span className={`fav-wrapper fav-wrapper-${variant}`}>
      <button
        type="button"
        className={`fav-btn fav-btn-${variant}${saved ? ' is-saved' : ''}`}
        aria-pressed={isOverlay ? saved : undefined}
        aria-label={isOverlay ? `Guardar "${activityTitle}" en favoritos` : undefined}
        title={actionText}
        onClick={handleClick}
        disabled={pending}
      >
        <HeartIcon />
        {!isOverlay && <span>{actionText}</span>}
      </button>
      {error && <span className="fav-error" role="alert">{error}</span>}
    </span>
  );
};

export default FavoriteButton;
