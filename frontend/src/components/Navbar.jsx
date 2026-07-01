import { Link, NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          Reserv<span>App</span>
        </Link>

        <div className="navbar-links">
          <NavLink to="/activities" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Actividades
          </NavLink>

          {user ? (
            <>
              <NavLink to="/my-reservations" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                Mis Reservas
              </NavLink>

              {isAdmin && (
                <NavLink to="/admin/activities" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                  Admin
                </NavLink>
              )}

              <div className="nav-user">
                <span>{user.name}</span>
                {isAdmin && <span className="nav-badge">admin</span>}
              </div>

              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                Salir
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                Ingresar
              </NavLink>
              <Link to="/register" className="btn btn-primary btn-sm">
                Registrarse
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
