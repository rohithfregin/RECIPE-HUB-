import { Link, useLocation } from 'react-router-dom';
import { FaHome, FaUser, FaSearch, FaBookmark, FaPlus, FaSignOutAlt, FaTh, FaChartBar } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const active = (path) => location.pathname === path;

  return (
    <nav className="fixed bottom-0 w-full z-50"
      style={{ backgroundColor: 'rgba(46,46,46,0.97)', borderTop: '1px solid #4A4A4A', backdropFilter: 'blur(20px)' }}>
      <div className="max-w-7xl mx-auto px-4 py-2 flex justify-around items-center">

        {[
          { to: '/', icon: FaHome, label: 'Home' },
          { to: '/channels', icon: FaTh, label: 'Channels' },
          { to: '/search', icon: FaSearch, label: 'Search' },
          { to: '/analytics', icon: FaChartBar, label: 'Analytics' },
        ].map(({ to, icon: Icon, label }) => (
          <Link key={to} to={to}
            className="flex flex-col items-center gap-1 transition-all group"
            style={{ color: active(to) ? '#FFFFE3' : '#CBCBCB' }}>
            <div className="p-2 rounded-xl transition-all"
              style={{ backgroundColor: active(to) ? 'rgba(109,129,156,0.3)' : 'transparent' }}>
              <Icon size={18} />
            </div>
            <span className="text-xs font-medium">{label}</span>
          </Link>
        ))}

        {user && (
          <Link to="/upload" className="flex flex-col items-center gap-1 -mt-6">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl transition-all hover:scale-105 hover:shadow-2xl"
              style={{ backgroundColor: '#6D819C', boxShadow: '0 4px 20px rgba(109,129,156,0.5)' }}>
              <FaPlus size={20} style={{ color: '#FFFFE3' }} />
            </div>
            <span className="text-xs font-medium mt-1" style={{ color: '#CBCBCB' }}>Create</span>
          </Link>
        )}

        {user && (
          <Link to="/saved"
            className="flex flex-col items-center gap-1 transition-all"
            style={{ color: active('/saved') ? '#FFFFE3' : '#CBCBCB' }}>
            <div className="p-2 rounded-xl transition-all"
              style={{ backgroundColor: active('/saved') ? 'rgba(109,129,156,0.3)' : 'transparent' }}>
              <FaBookmark size={18} />
            </div>
            <span className="text-xs font-medium">Saved</span>
          </Link>
        )}

        {user ? (
          <>
            <Link to="/profile"
              className="flex flex-col items-center gap-1 transition-all"
              style={{ color: active('/profile') ? '#FFFFE3' : '#CBCBCB' }}>
              <div className="p-2 rounded-xl transition-all"
                style={{ backgroundColor: active('/profile') ? 'rgba(109,129,156,0.3)' : 'transparent' }}>
                <FaUser size={18} />
              </div>
              <span className="text-xs font-medium">Profile</span>
            </Link>
            <button onClick={logout}
              className="flex flex-col items-center gap-1 transition-all"
              style={{ color: '#CBCBCB' }}>
              <div className="p-2 rounded-xl">
                <FaSignOutAlt size={18} />
              </div>
              <span className="text-xs font-medium">Logout</span>
            </button>
          </>
        ) : (
          <Link to="/login"
            className="flex flex-col items-center gap-1 transition-all"
            style={{ color: active('/login') ? '#FFFFE3' : '#CBCBCB' }}>
            <div className="p-2 rounded-xl transition-all"
              style={{ backgroundColor: active('/login') ? 'rgba(109,129,156,0.3)' : 'transparent' }}>
              <FaUser size={18} />
            </div>
            <span className="text-xs font-medium">Login</span>
          </Link>
        )}
      </div>
    </nav>
  );
}
