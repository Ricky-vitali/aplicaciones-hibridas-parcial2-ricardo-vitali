import { Link } from 'react-router-dom';

const CATEGORY_EMOJI = {
  'Aventura': '🏔️',
  'Arte y Cultura': '🎨',
  'Gastronomía': '🍽️',
  'Danza': '💃',
  'Ciencia': '🔭',
  'Deportes': '⚽',
};

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const formatPrice = (price) => {
  if (price === 0) return 'Gratis';
  return `$${price.toLocaleString('es-AR')}`;
};

const ActivityCard = ({ activity }) => {
  const emoji = CATEGORY_EMOJI[activity.category] || '📌';

  return (
    <div className="card activity-card">
      {activity.imageUrl ? (
        <img src={activity.imageUrl} alt={activity.title} className="activity-card-img" />
      ) : (
        <div className="activity-card-img-placeholder">{emoji}</div>
      )}

      <div className="activity-card-body">
        <div className="tags-row">
          <span className="badge badge-primary">{activity.category}</span>
          {activity.availableCapacity !== undefined && activity.availableCapacity <= 5 && activity.availableCapacity > 0 && (
            <span className="badge badge-warning">Pocos lugares</span>
          )}
          {activity.availableCapacity === 0 && (
            <span className="badge badge-danger">Sin cupos</span>
          )}
        </div>

        <h3 className="activity-card-title">{activity.title}</h3>

        <div className="activity-card-meta">
          <span className="meta-item">📅 {formatDate(activity.date)}</span>
          <span className="meta-item">📍 {activity.location}</span>
        </div>
      </div>

      <div className="activity-card-footer">
        <span className="price-display" style={{ fontSize: '1.1rem' }}>
          {formatPrice(activity.price)}
        </span>
        <Link to={`/activities/${activity._id}`} className="btn btn-primary btn-sm">
          Ver detalles
        </Link>
      </div>
    </div>
  );
};

export default ActivityCard;
