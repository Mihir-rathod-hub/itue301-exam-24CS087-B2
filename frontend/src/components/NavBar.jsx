import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, customer, role, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const roleLabel = role === 'agent' ? 'Agent' : 'Customer';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon" aria-hidden="true">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
              <path d="m3.3 7 8.7 5 8.7-5" />
              <path d="M12 22V12" />
            </svg>
          </span>
          <span>SwiftParcel</span>
        </Link>

        <nav className="navbar-links">
          {!token && (
            <Link
              to="/"
              className={`nav-link ${pathname === '/' ? 'active' : ''}`}
            >
              Login / Register
            </Link>
          )}

          {token && role !== 'agent' && (
            <>
              <Link
                to="/book"
                className={`nav-link ${pathname === '/book' ? 'active' : ''}`}
              >
                Book Parcel
              </Link>
              <Link
                to="/my-parcels"
                className={`nav-link ${pathname === '/my-parcels' ? 'active' : ''}`}
              >
                My Parcels
              </Link>
            </>
          )}

          {token && role === 'agent' && (
            <>
              <Link
                to="/agent"
                className={`nav-link ${pathname === '/agent' ? 'active' : ''}`}
              >
                Agent Panel
              </Link>
              <Link
                to="/my-parcels"
                className={`nav-link ${pathname === '/my-parcels' ? 'active' : ''}`}
              >
                My Parcels
              </Link>
            </>
          )}
        </nav>

        {token && (
          <div className="navbar-user">
            <span className="user-badge">
              {customer?.name || 'User'} · {roleLabel}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-outline btn-sm"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
