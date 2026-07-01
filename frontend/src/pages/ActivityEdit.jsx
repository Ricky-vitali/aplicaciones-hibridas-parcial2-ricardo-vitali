import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getActivityById, updateActivity } from '../services/activityService';
import ActivityForm from '../components/ActivityForm';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

const ActivityEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getActivityById(id);
        setActivity(data.activity);
      } catch {
        setError('No se pudo cargar la actividad');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const handleSubmit = async (data) => {
    setSaving(true);
    try {
      await updateActivity(id, data);
      navigate('/admin/activities');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 700 }}>
        <Link to="/admin/activities" className="btn btn-ghost btn-sm" style={{ display: 'inline-flex', marginBottom: '1rem' }}>
          ← Volver
        </Link>
        <div className="page-header">
          <h1 className="page-title">Editar actividad</h1>
          <p className="page-subtitle">Modificá los datos de la actividad.</p>
        </div>
        <ErrorMessage message={error} />
        {activity && (
          <div className="card">
            <div className="card-body">
              <ActivityForm
                initialData={activity}
                onSubmit={handleSubmit}
                loading={saving}
                submitLabel="Guardar cambios"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityEdit;
