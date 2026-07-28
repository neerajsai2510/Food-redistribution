import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white border-b border-stone-100 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm font-bold">F</span>
          </div>
          <span className="font-display font-bold text-stone-800 text-lg">FoodBridge</span>
        </Link>

        {user && (
          <div className="hidden md:flex items-center gap-1">
            <Link to="/dashboard" className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive('/dashboard') ? 'bg-green-50 text-green-700' : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'}`}>Dashboard</Link>
            <Link to="/food" className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive('/food') ? 'bg-green-50 text-green-700' : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'}`}>{user.role === 'donor' ? 'My Listings' : 'Find Food'}</Link>
            {user.role === 'donor' && (
              <Link to="/food/add" className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive('/food/add') ? 'bg-green-50 text-green-700' : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'}`}>+ Donate Food</Link>
            )}
          </div>
        )}

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <Link to="/profile" className="flex items-center gap-2 group">
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-semibold text-sm group-hover:bg-green-200 transition-colors">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <span className="hidden md:block text-sm text-stone-600 group-hover:text-stone-900 transition-colors">{user.name}</span>
              </Link>
              <button onClick={handleLogout} className="text-sm text-stone-500 hover:text-red-500 transition-colors px-3 py-2">Logout</button>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-secondary py-2 px-4">Login</Link>
              <Link to="/register" className="btn-primary py-2 px-4">Get started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
