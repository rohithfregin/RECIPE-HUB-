import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../utils/axios';
import { useAuth } from '../contexts/AuthContext';

const C = { bg: '#2e2e2e', card: '#4A4A4A', border: '#5e5e5e', gray: '#CBCBCB', ivory: '#FFFFE3', slate: '#6D819C' };

const getVideoEmbedUrl = (url) => {
  if (!url) return null;
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    let id = null;
    if (url.includes('youtu.be/')) id = url.split('youtu.be/')[1]?.split(/[?&#]/)[0];
    else if (url.includes('watch?v=')) id = url.split('watch?v=')[1]?.split(/[&#]/)[0];
    else if (url.includes('/embed/')) id = url.split('/embed/')[1]?.split(/[?&#]/)[0];
    if (id && id.length === 11) return `https://www.youtube.com/embed/${id}`;
  }
  if (url.includes('vimeo.com')) {
    const id = url.split('vimeo.com/')[1]?.split(/[?&#]/)[0];
    if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
  }
  return null;
};

export default function RecipeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, loadUser } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [processing, setProcessing] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState(false);
  const [form, setForm] = useState({ title: '', ingredients: [], steps: '', category: '' });

  const fetchRecipe = async () => {
    try { const res = await axios.get(`/recipe/${id}`); setRecipe(res.data.recipe); }
    catch (e) { console.error(e); }
  };

  useEffect(() => { fetchRecipe(); }, [id]);

  const handleLike    = async () => { if (!user) return; try { await axios.post(`/like/${id}`); await fetchRecipe(); } catch (e) { console.error(e); } };
  const handleSave    = async () => { if (!user) return; try { await axios.post(`/save/${id}`); await loadUser(); } catch (e) { console.error(e); } };
  const handleFollow  = async () => { if (!user || !recipe) return; try { await axios.post(`/follow/${recipe.userId._id}`); await loadUser(); } catch (e) { console.error(e); } };
  const handleComment = async (e) => {
    e.preventDefault(); if (!commentText.trim()) return;
    setProcessing(true);
    try { await axios.post(`/comment/${id}`, { text: commentText }); setCommentText(''); await fetchRecipe(); }
    catch (e) { console.error(e); }
    setProcessing(false);
  };

  if (!recipe) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: C.bg }}>
      <div className="w-10 h-10 rounded-full animate-spin" style={{ border: `3px solid ${C.border}`, borderTopColor: C.slate }}></div>
    </div>
  );

  const isLiked     = user && recipe.likes.some(lid => lid === user._id || lid === user.id);
  const isSaved     = user && user.saved && user.saved.some(rid => rid === recipe._id);
  const isFollowing = user && user.following && recipe.userId && user.following.some(fid => fid === recipe.userId._id);
  const isOwner     = user && recipe.userId && (user._id === recipe.userId._id || user.id === recipe.userId._id);
  const steps       = (recipe.steps || '').split('\n').filter(s => s.trim()).map(s => s.replace(/^\d+\.\s*/, '').trim());

  const inputStyle = { backgroundColor: '#3a3a3a', border: `1px solid ${C.border}`, color: C.ivory };

  return (
    <div className="min-h-screen pt-6 pb-24" style={{ backgroundColor: C.bg }}>
      <div className="max-w-4xl mx-auto px-4 py-6">

        {/* Media */}
        {recipe.mediaType === 'video' && recipe.videoURL ? (
          <div className="rounded-2xl overflow-hidden mb-6 shadow-xl">
            {getVideoEmbedUrl(recipe.videoURL)
              ? <iframe src={getVideoEmbedUrl(recipe.videoURL)} className="w-full h-72 md:h-96"
                  frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen title={recipe.title} />
              : <div className="w-full h-72 flex items-center justify-center" style={{ backgroundColor: C.card }}>
                  <a href={recipe.videoURL} target="_blank" rel="noopener noreferrer" className="text-sm underline" style={{ color: C.slate }}>Watch on external site</a>
                </div>
            }
          </div>
        ) : recipe.mediaURL ? (
          <div className="relative rounded-2xl overflow-hidden mb-6 shadow-xl">
            <img src={recipe.mediaURL} alt={recipe.title} className="w-full h-72 md:h-96 object-cover" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(46,46,46,0.8) 0%, transparent 60%)' }}></div>
            <div className="absolute bottom-5 left-5 right-5">
              <h1 className="text-3xl font-bold mb-2 drop-shadow-lg" style={{ color: C.ivory }}>{recipe.title}</h1>
              {recipe.category && <span className="px-3 py-1 rounded-full text-sm font-medium" style={{ backgroundColor: C.slate, color: C.ivory }}>{recipe.category}</span>}
            </div>
          </div>
        ) : (
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2" style={{ color: C.ivory }}>{recipe.title}</h1>
            {recipe.category && <span className="px-3 py-1 rounded-full text-sm font-medium" style={{ backgroundColor: C.slate, color: C.ivory }}>{recipe.category}</span>}
          </div>
        )}

        {/* Author Bar */}
        <div className="flex items-center justify-between mb-4 p-4 rounded-xl" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm"
              style={{ backgroundColor: C.slate, color: C.ivory }}>
              {recipe.userId?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-sm" style={{ color: C.ivory }}>{recipe.userId?.name}</p>
              <p className="text-xs" style={{ color: C.gray }}>{new Date(recipe.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {user && recipe.userId && recipe.userId._id !== user._id && recipe.userId._id !== user.id && (
              <button onClick={handleFollow}
                className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all hover:opacity-80"
                style={{ backgroundColor: isFollowing ? C.bg : C.slate, color: C.ivory, border: `1px solid ${isFollowing ? C.border : C.slate}` }}>
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            )}
            {isOwner && (
              <div className="flex gap-2">
                <button onClick={() => { setEditingRecipe(true); setForm({ title: recipe.title, ingredients: recipe.ingredients.slice(), steps: recipe.steps, category: recipe.category || '' }); }}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-all hover:opacity-80"
                  style={{ backgroundColor: C.bg, color: C.gray, border: `1px solid ${C.border}` }}>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Edit
                </button>
                <button onClick={async () => { if (window.confirm('Delete this recipe?')) { await axios.delete(`/recipe/delete/${id}`); navigate('/'); } }}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-all hover:opacity-80"
                  style={{ backgroundColor: '#3a2020', color: '#e88', border: '1px solid #5a3030' }}>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between mb-6 p-3 rounded-xl" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
          <div className="flex items-center gap-3">
            <button onClick={handleLike}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-80"
              style={{ backgroundColor: isLiked ? C.slate : C.bg, color: isLiked ? C.ivory : C.gray, border: `1px solid ${isLiked ? C.slate : C.border}` }}>
              <svg className="w-4 h-4" fill={isLiked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {recipe.likes.length}
            </button>
            {user && (
              <button onClick={handleSave}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-80"
                style={{ backgroundColor: isSaved ? C.slate : C.bg, color: isSaved ? C.ivory : C.gray, border: `1px solid ${isSaved ? C.slate : C.border}` }}>
                <svg className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
                {isSaved ? 'Saved' : 'Save'}
              </button>
            )}
          </div>
          <div className="flex items-center gap-4 text-sm" style={{ color: C.gray }}>
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              {recipe.comments.length}
            </span>
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {steps.length} steps
            </span>
          </div>
        </div>

        {/* Edit Form */}
        {editingRecipe ? (
          <div className="rounded-2xl p-6 mb-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
            <h2 className="text-xl font-bold mb-5" style={{ color: C.ivory }}>Edit Recipe</h2>
            <div className="space-y-4">
              <input className="w-full p-3 rounded-xl outline-none" style={inputStyle}
                onFocus={e => e.target.style.borderColor = C.slate} onBlur={e => e.target.style.borderColor = C.border}
                placeholder="Recipe title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
              <div>
                <p className="text-sm font-medium mb-2" style={{ color: C.gray }}>Ingredients</p>
                {form.ingredients.map((ing, idx) => (
                  <input key={idx} className="w-full mb-2 p-3 rounded-lg outline-none" style={inputStyle}
                    onFocus={e => e.target.style.borderColor = C.slate} onBlur={e => e.target.style.borderColor = C.border}
                    value={ing} onChange={e => { const a = [...form.ingredients]; a[idx] = e.target.value; setForm({ ...form, ingredients: a }); }} />
                ))}
                <button type="button" onClick={() => setForm({ ...form, ingredients: [...form.ingredients, ''] })}
                  className="text-sm font-medium" style={{ color: C.slate }}>+ Add ingredient</button>
              </div>
              <textarea className="w-full p-3 rounded-xl outline-none resize-none" style={inputStyle}
                onFocus={e => e.target.style.borderColor = C.slate} onBlur={e => e.target.style.borderColor = C.border}
                placeholder="Steps (one per line)" value={form.steps} onChange={e => setForm({ ...form, steps: e.target.value })} rows={7} />
              <input className="w-full p-3 rounded-xl outline-none" style={inputStyle}
                onFocus={e => e.target.style.borderColor = C.slate} onBlur={e => e.target.style.borderColor = C.border}
                placeholder="Category" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
              <div className="flex gap-3 pt-2">
                <button onClick={async () => { try { await axios.put(`/recipe/update/${id}`, form); await fetchRecipe(); setEditingRecipe(false); } catch (e) { console.error(e); } }}
                  className="px-5 py-2 rounded-lg font-medium transition-all hover:opacity-90"
                  style={{ backgroundColor: C.slate, color: C.ivory }}>Save</button>
                <button onClick={() => setEditingRecipe(false)}
                  className="px-5 py-2 rounded-lg font-medium transition-all hover:opacity-80"
                  style={{ backgroundColor: C.bg, color: C.gray, border: `1px solid ${C.border}` }}>Cancel</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6 mb-6">
            {/* Ingredients */}
            <div className="md:col-span-1">
              <div className="rounded-2xl p-5 sticky top-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                <h2 className="font-bold mb-4" style={{ color: C.ivory }}>Ingredients</h2>
                <div className="space-y-2">
                  {recipe.ingredients.map((ing, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-2.5 rounded-lg" style={{ backgroundColor: C.bg }}>
                      <div className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0" style={{ backgroundColor: C.slate }}></div>
                      <span className="text-sm leading-relaxed" style={{ color: C.gray }}>{ing}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Steps */}
            <div className="md:col-span-2">
              <div className="rounded-2xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                <h2 className="font-bold mb-4" style={{ color: C.ivory }}>Preparation Steps</h2>
                <div className="space-y-4">
                  {steps.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-4">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                        style={{ backgroundColor: C.slate, color: C.ivory }}>{idx + 1}</div>
                      <div className="flex-1 pt-1 p-3 rounded-xl" style={{ backgroundColor: C.bg }}>
                        <p className="text-sm leading-relaxed" style={{ color: C.gray }}>{step}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 p-4 rounded-xl flex items-center gap-3" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: C.slate }}>
                    <svg className="w-4 h-4" style={{ color: C.ivory }} fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: C.ivory }}>Recipe Complete</p>
                    <p className="text-xs" style={{ color: C.gray }}>Adjust seasoning to taste and enjoy!</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Comments */}
        <div className="rounded-2xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
          <h2 className="font-bold mb-5" style={{ color: C.ivory }}>Comments ({recipe.comments.length})</h2>

          {user && (
            <form onSubmit={handleComment} className="flex gap-3 mb-5">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                style={{ backgroundColor: C.slate, color: C.ivory }}>
                {user.name?.charAt(0)?.toUpperCase()}
              </div>
              <div className="flex-1 flex gap-2">
                <input value={commentText} onChange={e => setCommentText(e.target.value)}
                  className="flex-1 p-2.5 rounded-xl outline-none text-sm" style={{ ...inputStyle }}
                  onFocus={e => e.target.style.borderColor = C.slate} onBlur={e => e.target.style.borderColor = C.border}
                  placeholder="Add a comment..." />
                <button disabled={processing || !commentText.trim()}
                  className="px-4 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-90 disabled:opacity-40"
                  style={{ backgroundColor: C.slate, color: C.ivory }}>
                  {processing ? '...' : 'Post'}
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {recipe.comments.length === 0 ? (
              <p className="text-center py-8 text-sm" style={{ color: C.gray }}>No comments yet. Be the first!</p>
            ) : (
              recipe.comments.map(c => (
                <div key={c._id} className="flex gap-3 p-3 rounded-xl" style={{ backgroundColor: C.bg }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ backgroundColor: C.slate, color: C.ivory }}>
                    {c.userId?.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold" style={{ color: C.ivory }}>{c.userId?.name}</span>
                      <span className="text-xs" style={{ color: C.border }}>•</span>
                      <span className="text-xs" style={{ color: C.gray }}>{new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: C.gray }}>{c.text}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
