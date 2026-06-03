import { useState, useEffect } from 'react';
import axios from '../utils/axios';
import { setToken } from '../utils/auth';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { loadUser, user } = useAuth();

  useEffect(() => { if (user) navigate('/'); }, [user]);

  const handle = async (e) => {
    e.preventDefault(); setError('');
    try {
      const res = await axios.post('/auth/signup', { name, email, password });
      setToken(res.data.token); await loadUser(); navigate('/');
    } catch (err) { setError(err.response?.data?.error || 'Signup failed'); }
  };

  const inputStyle = {
    backgroundColor: 'rgba(74,74,74,0.6)', border: '1px solid #5e5e5e',
    color: '#FFFFE3', backdropFilter: 'blur(10px)'
  };

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#2e2e2e' }}>
      {/* Left - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
        <div className="absolute inset-0 lg:hidden">
          <img src="https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800&h=1200&fit=crop" alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0" style={{ backgroundColor: 'rgba(46,46,46,0.92)' }}></div>
        </div>

        <div className="w-full max-w-md relative z-10">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#6D819C' }}>
                <svg className="w-6 h-6" style={{ color: '#FFFFE3' }} fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
                </svg>
              </div>
              <span className="text-2xl font-bold" style={{ color: '#FFFFE3' }}>RecipeHub</span>
            </div>
            <h1 className="text-3xl font-bold mt-6 mb-1" style={{ color: '#FFFFE3' }}>Create account</h1>
            <p className="text-sm" style={{ color: '#CBCBCB' }}>Join our community of food enthusiasts</p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl text-sm" style={{ backgroundColor: 'rgba(109,129,156,0.2)', color: '#CBCBCB', border: '1px solid rgba(109,129,156,0.4)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handle} className="space-y-4">
            {[
              { label: 'Full Name', type: 'text', val: name, set: setName, ph: 'John Doe' },
              { label: 'Email address', type: 'email', val: email, set: setEmail, ph: 'you@example.com' },
              { label: 'Password', type: 'password', val: password, set: setPassword, ph: '••••••••' },
            ].map(({ label, type, val, set, ph }) => (
              <div key={label}>
                <label className="block text-sm font-medium mb-2" style={{ color: '#CBCBCB' }}>{label}</label>
                <input className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm" style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#6D819C'}
                  onBlur={e => e.target.style.borderColor = '#5e5e5e'}
                  type={type} placeholder={ph} value={val} onChange={e => set(e.target.value)} required />
              </div>
            ))}

            <button type="submit"
              className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all hover:opacity-90 hover:shadow-lg mt-2"
              style={{ backgroundColor: '#6D819C', color: '#FFFFE3', boxShadow: '0 4px 20px rgba(109,129,156,0.4)' }}>
              Create Account
            </button>
          </form>

          <div className="mt-6 pt-6" style={{ borderTop: '1px solid #4A4A4A' }}>
            <p className="text-sm text-center" style={{ color: '#CBCBCB' }}>
              Already have an account?{' '}
              <Link to="/login" className="font-semibold hover:underline" style={{ color: '#FFFFE3' }}>Sign in</Link>
            </p>
          </div>
        </div>
      </div>

      {/* Right - Image */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=1200&h=1600&fit=crop" alt="food" className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(109,129,156,0.5) 0%, rgba(46,46,46,0.7) 100%)' }}></div>
        <div className="absolute inset-0 flex flex-col justify-center p-12">
          <div className="space-y-6">
            {[
              { icon: '🍳', title: 'Share Your Recipes', desc: 'Upload and share your favorite dishes with the world' },
              { icon: '🌍', title: 'Explore Cuisines', desc: 'Discover recipes from 12+ world cuisines' },
              { icon: '👨‍🍳', title: 'Connect with Chefs', desc: 'Follow talented cooks and get inspired daily' },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4 p-4 rounded-2xl" style={{ backgroundColor: 'rgba(46,46,46,0.6)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,227,0.1)' }}>
                <span className="text-3xl">{icon}</span>
                <div>
                  <h3 className="font-bold mb-1" style={{ color: '#FFFFE3' }}>{title}</h3>
                  <p className="text-sm" style={{ color: '#CBCBCB' }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
