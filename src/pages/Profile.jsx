import { useEffect, useState } from 'react';
import axios from '../utils/axios';
import { useAuth } from '../contexts/AuthContext';
import RecipeCard from '../components/RecipeCard';
import { Link } from 'react-router-dom';

const C = { bg: '#2e2e2e', card: '#4A4A4A', border: '#5e5e5e', gray: '#CBCBCB', ivory: '#FFFFE3', slate: '#6D819C' };

export default function Profile() {
  const { user, loadUser } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [profilePicFile, setProfilePicFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [recipePreview, setRecipePreview] = useState(null);

  useEffect(() => {
    if (user) {
      setName(user.name); setBio(user.bio || '');
      axios.get('/recipes', { params: { userId: user._id || user.id } }).then(res => setRecipes(res.data.recipes));
    }
  }, [user]);

  const handleSave = async () => {
    setUploading(true);
    try {
      if (profilePicFile) {
        const reader = new FileReader();
        reader.onloadend = async () => {
          await axios.put('/auth/edit-profile', { name, bio, profilePic: reader.result });
          await loadUser(); setEditing(false); setUploading(false); setPreviewUrl(null);
        };
        reader.readAsDataURL(profilePicFile);
      } else {
        await axios.put('/auth/edit-profile', { name, bio });
        await loadUser(); setEditing(false); setUploading(false);
      }
    } catch (e) { console.error(e); setUploading(false); }
  };

  const handleImageSave = async (file) => {
    if (!file || !editingRecipe) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        await axios.put(`/recipe/update/${editingRecipe}`, { mediaURL: reader.result, mediaType: 'image' });
        const res = await axios.get('/recipes', { params: { userId: user._id || user.id } });
        setRecipes(res.data.recipes); setEditingRecipe(null); setRecipePreview(null);
      } catch (e) { console.error(e); }
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  if (!user) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: C.bg }}>
      <div className="w-10 h-10 rounded-full animate-spin" style={{ border: `3px solid ${C.border}`, borderTopColor: C.slate }}></div>
    </div>
  );

  const inputStyle = { backgroundColor: '#3a3a3a', border: `1px solid ${C.border}`, color: C.ivory };

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: C.bg }}>
      {/* Cover Photo */}
      <div className="relative h-52 md:h-64 overflow-hidden">
        <img src="https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=1920&h=500&fit=crop" alt="cover" className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(46,46,46,0.2) 0%, rgba(46,46,46,0.85) 100%)' }}></div>
      </div>

      <div className="max-w-6xl mx-auto px-4">
        {/* Profile Header */}
        <div className="relative -mt-16 mb-6">
          <div className="rounded-2xl p-6 shadow-2xl" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              <div className="flex flex-col md:flex-row md:items-end gap-5">
                {/* Avatar */}
                <div className="relative group -mt-16 md:-mt-20">
                  <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl overflow-hidden shadow-2xl"
                    style={{ border: `3px solid ${C.card}` }}>
                    <img src={previewUrl || user.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&size=200&background=6D819C&color=FFFFE3`}
                      alt="profile" className="w-full h-full object-cover" />
                  </div>
                  {editing && (
                    <label className="absolute inset-0 flex items-center justify-center rounded-2xl cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
                      <svg className="w-6 h-6" style={{ color: C.ivory }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <input type="file" accept="image/*" className="hidden"
                        onChange={e => { const f = e.target.files[0]; if (f) { setProfilePicFile(f); setPreviewUrl(URL.createObjectURL(f)); } }} />
                    </label>
                  )}
                </div>

                <div className="flex-1">
                  {editing ? (
                    <div className="space-y-2">
                      <input className="w-full px-3 py-2 rounded-xl outline-none text-lg font-bold" style={inputStyle}
                        onFocus={e => e.target.style.borderColor = C.slate} onBlur={e => e.target.style.borderColor = C.border}
                        value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
                      <textarea className="w-full px-3 py-2 rounded-xl outline-none resize-none text-sm" style={inputStyle}
                        onFocus={e => e.target.style.borderColor = C.slate} onBlur={e => e.target.style.borderColor = C.border}
                        value={bio} onChange={e => setBio(e.target.value)} rows={2} placeholder="Tell us about yourself..." />
                    </div>
                  ) : (
                    <>
                      <h1 className="text-2xl font-bold" style={{ color: C.ivory }}>{user.name}</h1>
                      <p className="text-sm mb-1" style={{ color: C.slate }}>{user.email}</p>
                      {user.bio && <p className="text-sm mt-1" style={{ color: C.gray }}>{user.bio}</p>}
                    </>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                {editing ? (
                  <>
                    <button onClick={() => { setEditing(false); setName(user.name); setBio(user.bio || ''); setPreviewUrl(null); }}
                      className="px-4 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-80"
                      style={{ backgroundColor: C.bg, color: C.gray, border: `1px solid ${C.border}` }}>Cancel</button>
                    <button onClick={handleSave} disabled={uploading}
                      className="px-4 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-90 disabled:opacity-50 flex items-center gap-2"
                      style={{ backgroundColor: C.slate, color: C.ivory }}>
                      {uploading ? <><div className="w-3 h-3 rounded-full animate-spin" style={{ border: `2px solid ${C.ivory}`, borderTopColor: 'transparent' }}></div>Saving...</> : 'Save Changes'}
                    </button>
                  </>
                ) : (
                  <button onClick={() => setEditing(true)}
                    className="px-5 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-90"
                    style={{ backgroundColor: C.slate, color: C.ivory, boxShadow: '0 4px 15px rgba(109,129,156,0.3)' }}>
                    Edit Profile
                  </button>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mt-6 pt-5" style={{ borderTop: `1px solid ${C.border}` }}>
              {[{ label: 'Recipes', val: recipes.length }, { label: 'Followers', val: user.followers?.length || 0 }, { label: 'Following', val: user.following?.length || 0 }].map(s => (
                <div key={s.label} className="text-center p-3 rounded-xl" style={{ backgroundColor: C.bg }}>
                  <div className="text-2xl font-bold" style={{ color: C.ivory }}>{s.val}</div>
                  <div className="text-xs mt-1" style={{ color: C.gray }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recipes */}
        <div>
          <div className="flex items-center gap-3 mb-5">
            <h2 className="text-xl font-bold" style={{ color: C.ivory }}>My Recipes</h2>
            <div className="flex-1 h-px" style={{ backgroundColor: C.border }}></div>
          </div>

          {recipes.length === 0 ? (
            <div className="text-center py-16 rounded-2xl" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl overflow-hidden">
                <img src="https://images.unsplash.com/photo-1466637574441-749b8f19452f?w=200&h=200&fit=crop" alt="" className="w-full h-full object-cover opacity-50" />
              </div>
              <p className="mb-4" style={{ color: C.gray }}>No recipes yet</p>
              <Link to="/upload" className="px-5 py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-90"
                style={{ backgroundColor: C.slate, color: C.ivory }}>
                Create First Recipe
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {recipes.map(r => (
                <div key={r._id} className="relative">
                  <RecipeCard recipe={r} />
                  <button onClick={e => { e.preventDefault(); e.stopPropagation(); setEditingRecipe(r._id); setRecipePreview(null); }}
                    className="absolute top-2 right-2 p-2 rounded-full shadow-lg z-20 transition-all hover:scale-110"
                    style={{ backgroundColor: C.slate, color: C.ivory }}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {editingRecipe && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}>
          <div className="rounded-2xl p-6 max-w-md w-full shadow-2xl" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
            <h3 className="text-xl font-bold mb-4" style={{ color: C.ivory }}>Change Recipe Image</h3>
            <label className="block w-full h-48 rounded-xl cursor-pointer overflow-hidden mb-4" style={{ border: `2px dashed ${C.border}` }}>
              {recipePreview ? <img src={recipePreview} alt="Preview" className="w-full h-full object-cover" />
                : <div className="w-full h-full flex flex-col items-center justify-center" style={{ color: C.gray }}>
                    <svg className="w-10 h-10 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm">Click to upload</span>
                  </div>
              }
              <input type="file" accept="image/*" className="hidden"
                onChange={e => { const f = e.target.files[0]; if (f) { setRecipePreview(URL.createObjectURL(f)); handleImageSave(f); } }} />
            </label>
            <button onClick={() => { setEditingRecipe(null); setRecipePreview(null); }}
              className="w-full py-2 rounded-lg font-medium" style={{ backgroundColor: C.bg, color: C.gray }}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
