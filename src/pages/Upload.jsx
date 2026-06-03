import { useState } from 'react';
import axios from '../utils/axios';
import { useNavigate } from 'react-router-dom';

const C = { bg: '#2e2e2e', card: '#4A4A4A', border: '#5e5e5e', gray: '#CBCBCB', ivory: '#FFFFE3', slate: '#6D819C' };

const inputStyle = { backgroundColor: '#3a3a3a', border: `1px solid #5e5e5e`, color: '#FFFFE3' };

export default function Upload() {
  const [title, setTitle] = useState('');
  const [ingredients, setIngredients] = useState(['']);
  const [steps, setSteps] = useState('');
  const [category, setCategory] = useState('');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [videoURL, setVideoURL] = useState('');
  const [mediaType, setMediaType] = useState('image');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const categories = ['Italian','Indian','Chinese','Mexican','Thai','American','Mediterranean','Japanese','French','Korean','Dessert','Breakfast','Vegan','Vegetarian','Seafood','South Indian'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || ingredients.filter(i => i.trim()).length === 0 || !steps.trim()) return;
    setSubmitting(true);
    try {
      let imageUrl = '';
      if (file && mediaType === 'image') {
        imageUrl = await new Promise((res, rej) => {
          const r = new FileReader();
          r.onloadend = () => res(r.result);
          r.onerror = rej;
          r.readAsDataURL(file);
        });
      }
      await axios.post('/recipe/create', {
        title: title.trim(), ingredients: ingredients.filter(i => i.trim()),
        steps: steps.trim(), category, mediaURL: imageUrl,
        videoURL: mediaType === 'video' ? videoURL.trim() : '', mediaType
      });
      navigate('/');
    } catch (e) { console.error(e); }
    setSubmitting(false);
  };

  const Section = ({ title, children }) => (
    <div className="rounded-2xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
      <h2 className="font-semibold mb-4" style={{ color: C.ivory }}>{title}</h2>
      {children}
    </div>
  );

  return (
    <div className="min-h-screen pt-6 pb-24" style={{ backgroundColor: C.bg }}>
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="mb-8 pb-6" style={{ borderBottom: `1px solid ${C.border}` }}>
          <h1 className="text-3xl font-bold mb-1" style={{ color: C.ivory }}>Create Recipe</h1>
          <p className="text-sm" style={{ color: C.gray }}>Share your culinary creation</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Section title="Recipe Title *">
            <input className="w-full p-3 rounded-xl outline-none transition-all" style={inputStyle}
              onFocus={e => e.target.style.borderColor = C.slate} onBlur={e => e.target.style.borderColor = C.border}
              placeholder="Enter recipe name..." value={title} onChange={e => setTitle(e.target.value)} required />
          </Section>

          <Section title="Category">
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-3">
              {categories.map(cat => (
                <button key={cat} type="button" onClick={() => setCategory(category === cat ? '' : cat)}
                  className="p-2 rounded-lg text-sm font-medium transition-all"
                  style={{ backgroundColor: category === cat ? C.slate : C.bg, color: category === cat ? C.ivory : C.gray, border: `1px solid ${category === cat ? C.slate : C.border}` }}>
                  {cat}
                </button>
              ))}
            </div>
          </Section>

          <Section title="Ingredients *">
            <div className="space-y-2">
              {ingredients.map((ing, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ backgroundColor: C.slate, color: C.ivory }}>{idx + 1}</span>
                  <input className="flex-1 p-3 rounded-lg outline-none transition-all" style={inputStyle}
                    onFocus={e => e.target.style.borderColor = C.slate} onBlur={e => e.target.style.borderColor = C.border}
                    placeholder={`Ingredient ${idx + 1}...`} value={ing}
                    onChange={e => { const a = [...ingredients]; a[idx] = e.target.value; setIngredients(a); }} />
                  {ingredients.length > 1 && (
                    <button type="button" onClick={() => setIngredients(ingredients.filter((_, i) => i !== idx))}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
                      style={{ backgroundColor: C.bg, color: C.gray }}>×</button>
                  )}
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setIngredients([...ingredients, ''])}
              className="mt-3 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-80"
              style={{ backgroundColor: C.bg, color: C.slate, border: `1px solid ${C.slate}` }}>
              + Add Ingredient
            </button>
          </Section>

          <Section title="Preparation Steps *">
            <textarea className="w-full p-3 rounded-xl outline-none transition-all resize-none" style={inputStyle}
              onFocus={e => e.target.style.borderColor = C.slate} onBlur={e => e.target.style.borderColor = C.border}
              placeholder={"1. Prepare ingredients...\n2. Heat the pan...\n3. Cook for 10 minutes..."}
              value={steps} onChange={e => setSteps(e.target.value)} rows={7} required />
          </Section>

          <Section title="Media">
            <div className="flex gap-3 mb-4">
              {['image', 'video'].map(type => (
                <button key={type} type="button" onClick={() => setMediaType(type)}
                  className="flex-1 py-2 rounded-lg font-medium text-sm capitalize transition-all"
                  style={{ backgroundColor: mediaType === type ? C.slate : C.bg, color: mediaType === type ? C.ivory : C.gray, border: `1px solid ${mediaType === type ? C.slate : C.border}` }}>
                  {type}
                </button>
              ))}
            </div>

            {mediaType === 'video' ? (
              <input type="url" className="w-full p-3 rounded-xl outline-none transition-all" style={inputStyle}
                onFocus={e => e.target.style.borderColor = C.slate} onBlur={e => e.target.style.borderColor = C.border}
                placeholder="https://youtube.com/watch?v=..." value={videoURL} onChange={e => setVideoURL(e.target.value)} />
            ) : (
              <label className="block w-full rounded-xl cursor-pointer overflow-hidden transition-all"
                style={{ border: `2px dashed ${C.border}` }}>
                {previewUrl ? (
                  <div className="relative">
                    <img src={previewUrl} alt="Preview" className="w-full h-48 object-cover" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                      <span className="text-sm font-medium" style={{ color: C.ivory }}>Click to change</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-10 flex flex-col items-center" style={{ color: C.gray }}>
                    <svg className="w-10 h-10 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-sm">Click to upload a photo</p>
                  </div>
                )}
                <input type="file" accept="image/*" className="hidden"
                  onChange={e => { const f = e.target.files[0]; if (f) { setFile(f); const r = new FileReader(); r.onload = ev => setPreviewUrl(ev.target.result); r.readAsDataURL(f); } }} />
              </label>
            )}
          </Section>

          <button type="submit" disabled={submitting}
            className="w-full py-4 rounded-xl font-semibold text-lg transition-all hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-3"
            style={{ backgroundColor: C.slate, color: C.ivory }}>
            {submitting ? (
              <><div className="w-5 h-5 rounded-full animate-spin" style={{ border: `2px solid ${C.ivory}`, borderTopColor: 'transparent' }}></div>Creating...</>
            ) : 'Share Recipe'}
          </button>
        </form>
      </div>
    </div>
  );
}
