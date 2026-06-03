import { useState, useEffect } from 'react';
import axios from '../utils/axios';
import { setToken } from '../utils/auth';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { loadUser, user } = useAuth();

  useEffect(() => { if (user) navigate('/'); }, [user]);

  const handle = async (e) => {
    e.preventDefault(); setError('');
    try {
      const res = await axios.post('/auth/login', { email, password });
      setToken(res.data.token); await loadUser(); navigate('/');
    } catch { setError('Invalid email or password'); }
  };

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#2e2e2e' }}>
      {/* Left - Background Image */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&h=1600&fit=crop"
          alt="food"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(46,46,46,0.7) 0%, rgba(109,129,156,0.5) 100%)' }}></div>
        <div className="absolute inset-0 flex flex-col justify-end p-12">
          <h2 className="text-5xl font-bold mb-4 leading-tight" style={{ color: '#FFFFE3' }}>
            Discover &<br />Share Recipes
          </h2>
          <p className="text-lg" style={{ color: '#CBCBCB' }}>
            Join thousands of food lovers sharing their culinary creations.
          </p>
          <div className="flex gap-4 mt-8">
            {['https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&h=100&fit=crop',
              'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=100&h=100&fit=crop',
              'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=100&h=100&fit=crop'].map((src, i) => (
              <div key={i} className="w-16 h-16 rounded-xl overflow-hidden shadow-lg" style={{ border: '2px solid rgba(255,255,227,0.3)' }}>
                <img src={src} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
            <div className="w-16 h-16 rounded-xl flex items-center justify-center text-sm font-bold" style={{ backgroundColor: 'rgba(109,129,156,0.5)', color: '#FFFFE3', border: '2px solid rgba(255,255,227,0.3)' }}>
              +24k
            </div>
          </div>
        </div>
      </div>

      {/* Right - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
        {/* Mobile background */}
        <div className="absolute inset-0 lg:hidden">
          <img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=1200&fit=crop" alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0" style={{ backgroundColor: 'rgba(46,46,46,0.92)' }}></div>
        </div>

        <div className="w-full max-w-md relative z-10">
          {/* Logo */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#6D819C' }}>
                <svg className="w-6 h-6" style={{ color: '#FFFFE3' }} fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
                </svg>
              </div>
              <span className="text-2xl font-bold" style={{ color: '#FFFFE3' }}>RecipeHub</span>
            </div>
            <h1 className="text-3xl font-bold mt-6 mb-1" style={{ color: '#FFFFE3' }}>Welcome back</h1>
            <p className="text-sm" style={{ color: '#CBCBCB' }}>Sign in to continue your culinary journey</p>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-xl text-sm" style={{ backgroundColor: 'rgba(109,129,156,0.2)', color: '#CBCBCB', border: '1px solid rgba(109,129,156,0.4)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handle} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#CBCBCB' }}>Email address</label>
              <input
                className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm"
                style={{ backgroundColor: 'rgba(74,74,74,0.6)', border: '1px solid #5e5e5e', color: '#FFFFE3', backdropFilter: 'blur(10px)' }}
                onFocus={e => e.target.style.borderColor = '#6D819C'}
                onBlur={e => e.target.style.borderColor = '#5e5e5e'}
                placeholder="you@example.com" type="email"
                value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#CBCBCB' }}>Password</label>
              <input
                className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm"
                style={{ backgroundColor: 'rgba(74,74,74,0.6)', border: '1px solid #5e5e5e', color: '#FFFFE3', backdropFilter: 'blur(10px)' }}
                onFocus={e => e.target.style.borderColor = '#6D819C'}
                onBlur={e => e.target.style.borderColor = '#5e5e5e'}
                type="password" placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)} required />
            </div>

            <button type="submit"
              className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all hover:opacity-90 hover:shadow-lg mt-2"
              style={{ backgroundColor: '#6D819C', color: '#FFFFE3', boxShadow: '0 4px 20px rgba(109,129,156,0.4)' }}>
              Sign In
            </button>
          </form>

          <div className="mt-6 pt-6" style={{ borderTop: '1px solid #4A4A4A' }}>
            <p className="text-sm text-center" style={{ color: '#CBCBCB' }}>
              Don't have an account?{' '}
              <Link to="/signup" className="font-semibold hover:underline" style={{ color: '#FFFFE3' }}>Create one free</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
