import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createActivity } from '../services/activityService';
import ActivityForm from '../components/ActivityForm';

const ActivityCreate = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      await createActivity(data);
      navigate('/admin/activities');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 700 }}>
        <Link to="/admin/activities" className="btn btn-ghost btn-sm" style={{ display: 'inline-flex', marginBottom: '1rem' }}>
          ← Volver
        </Link>
        <div className="page-header">
          <h1 className="page-title">Nueva actividad</h1>
          <p className="page-subtitle">Completá los datos para crear una nueva actividad.</p>
        </div>
        <div className="card">
          <div className="card-body">
            <ActivityForm onSubmit={handleSubmit} loading={loading} submitLabel="Crear actividad" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityCreate;
