import { useState } from 'react';
import axios from '../utils/axios';
import RecipeCard from '../components/RecipeCard';
import { useAuth } from '../contexts/AuthContext';

const C = { bg: '#2e2e2e', card: '#4A4A4A', border: '#5e5e5e', gray: '#CBCBCB', ivory: '#FFFFE3', slate: '#6D819C' };

export default function Search() {
  const [activeTab, setActiveTab] = useState('title');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const { user } = useAuth();
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [recipePreview, setRecipePreview] = useState(null);
  const [uploading, setUploading] = useState(false);

  const searchRecipes = async (q = query, tab = activeTab) => {
    if (!q.trim()) return;
    setLoading(true); setHasSearched(true);
    try {
      const map = { title: ['/search', { query: q }], ingredients: ['/search/ingredients', { ing: q }], hashtag: ['/search/hashtag', { tag: q.replace('#', '') }] };
      const [endpoint, params] = map[tab];
      const res = await axios.get(endpoint, { params });
      setResults(res.data.recipes);
    } catch { setResults([]); }
    setLoading(false);
  };

  const handleImageSave = async (file) => {
    if (!file || !editingRecipe) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      try { await axios.put(`/recipe/update/${editingRecipe}`, { mediaURL: reader.result, mediaType: 'image' }); searchRecipes(); setEditingRecipe(null); setRecipePreview(null); }
      catch (e) { console.error(e); }
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const tabs = [{ id: 'title', label: 'Recipe Name' }, { id: 'ingredients', label: 'Ingredients' }, { id: 'hashtag', label: 'Tags' }];
  const popular = [{ type: 'title', term: 'pizza' }, { type: 'title', term: 'pasta' }, { type: 'ingredients', term: 'chicken' }, { type: 'hashtag', term: 'vegan' }, { type: 'hashtag', term: 'indian' }, { type: 'ingredients', term: 'chocolate' }];

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.bg }}>
      {/* Hero */}
      <div className="relative h-52 overflow-hidden">
        <img src="https://images.unsplash.com/photo-1466637574441-749b8f19452f?w=1920&h=400&fit=crop" alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(46,46,46,0.5) 0%, rgba(46,46,46,0.9) 100%)' }}></div>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 drop-shadow-lg" style={{ color: C.ivory }}>Find Your Next Dish</h1>
          <p className="text-sm" style={{ color: C.gray }}>Search by name, ingredients, or tags</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6 pb-24">
        {/* Search Box */}
        <div className="rounded-2xl p-5 mb-6 -mt-8 relative z-10 shadow-2xl" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
          <div className="flex flex-wrap gap-2 mb-4">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className="px-4 py-1.5 rounded-full font-medium transition-all text-sm"
                style={{ backgroundColor: activeTab === tab.id ? C.slate : C.bg, color: activeTab === tab.id ? C.ivory : C.gray, border: `1px solid ${activeTab === tab.id ? C.slate : C.border}` }}>
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <input
                className="w-full px-4 py-3 pl-11 rounded-xl outline-none transition-all text-sm"
                style={{ backgroundColor: C.bg, border: `1px solid ${C.border}`, color: C.ivory }}
                onFocus={e => e.target.style.borderColor = C.slate}
                onBlur={e => e.target.style.borderColor = C.border}
                placeholder={activeTab === 'title' ? 'Search recipes...' : activeTab === 'ingredients' ? 'e.g. chicken, tomato...' : 'e.g. vegan, spicy...'}
                value={query} onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && searchRecipes()} />
              <svg className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2" style={{ color: C.gray }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <button onClick={() => searchRecipes()} disabled={!query.trim() || loading}
              className="px-6 py-3 rounded-xl font-semibold text-sm transition-all hover:opacity-90 disabled:opacity-40"
              style={{ backgroundColor: C.slate, color: C.ivory, boxShadow: '0 4px 15px rgba(109,129,156,0.3)' }}>
              {loading ? '...' : 'Search'}
            </button>
          </div>
        </div>

        {/* Popular */}
        {!hasSearched && (
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: C.gray }}>Popular Searches</p>
            <div className="flex flex-wrap gap-2">
              {popular.map((s, i) => (
                <button key={i} onClick={() => { setActiveTab(s.type); setQuery(s.term); searchRecipes(s.term, s.type); }}
                  className="px-4 py-2 rounded-full text-sm capitalize transition-all hover:opacity-80"
                  style={{ backgroundColor: C.card, color: C.gray, border: `1px solid ${C.border}` }}>
                  {s.term}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center py-20">
            <div className="w-10 h-10 rounded-full animate-spin mb-3" style={{ border: `3px solid ${C.border}`, borderTopColor: C.slate }}></div>
            <p className="text-sm" style={{ color: C.gray }}>Searching...</p>
          </div>
        )}

        {!loading && hasSearched && (
          <div>
            <p className="text-sm mb-5" style={{ color: C.gray }}>
              {results.length > 0 ? <><span style={{ color: C.ivory }}>{results.length}</span> results found</> : 'No recipes found — try different keywords'}
            </p>
            {results.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {results.map(r => (
                  <div key={r._id} className="relative">
                    <RecipeCard recipe={r} />
                    {user && (
                      <button onClick={e => { e.preventDefault(); e.stopPropagation(); setEditingRecipe(r._id); setRecipePreview(null); }}
                        className="absolute top-2 right-2 p-2 rounded-full shadow-lg z-20 transition-all hover:scale-110"
                        style={{ backgroundColor: C.slate, color: C.ivory }}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!hasSearched && !loading && (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 rounded-2xl overflow-hidden shadow-xl">
              <img src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200&h=200&fit=crop" alt="" className="w-full h-full object-cover" />
            </div>
            <h3 className="text-xl font-semibold mb-2" style={{ color: C.ivory }}>What are you craving?</h3>
            <p className="text-sm" style={{ color: C.gray }}>Search by recipe name, ingredients, or tags</p>
          </div>
        )}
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
