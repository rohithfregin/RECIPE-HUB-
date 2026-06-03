import { useState, useEffect } from 'react';
import axios from '../utils/axios';
import RecipeCard from '../components/RecipeCard';

const C = { bg: '#2e2e2e', card: '#4A4A4A', border: '#5e5e5e', gray: '#CBCBCB', ivory: '#FFFFE3', slate: '#6D819C' };

const channels = [
  { id: 'italian',       name: 'Italian',       description: 'Pasta, Pizza, Risotto',       image: 'https://images.unsplash.com/photo-1498579397066-22750a3cb424?w=400&h=300&fit=crop' },
  { id: 'indian',        name: 'Indian',        description: 'Curries, Biryani, Tandoor',    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop' },
  { id: 'chinese',       name: 'Chinese',       description: 'Stir-fry, Dim Sum, Noodles',  image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400&h=300&fit=crop' },
  { id: 'mexican',       name: 'Mexican',       description: 'Tacos, Burritos, Enchiladas', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&h=300&fit=crop' },
  { id: 'japanese',      name: 'Japanese',      description: 'Sushi, Ramen, Tempura',       image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=300&fit=crop' },
  { id: 'thai',          name: 'Thai',          description: 'Pad Thai, Curry, Tom Yum',    image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=400&h=300&fit=crop' },
  { id: 'french',        name: 'French',        description: 'Croissants, Soufflé, Wine',   image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&h=300&fit=crop' },
  { id: 'mediterranean', name: 'Mediterranean', description: 'Greek, Turkish, Lebanese',    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&h=300&fit=crop' },
  { id: 'american',      name: 'American',      description: 'Burgers, BBQ, Soul Food',     image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&h=300&fit=crop' },
  { id: 'korean',        name: 'Korean',        description: 'Kimchi, BBQ, Bibimbap',       image: 'https://images.unsplash.com/photo-1498654896293-37aacf113fd9?w=400&h=300&fit=crop' },
  { id: 'dessert',       name: 'Desserts',      description: 'Cakes, Pastries, Sweets',     image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&h=300&fit=crop' },
  { id: 'vegan',         name: 'Vegan',         description: 'Plant-Based Meals',           image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop' },
];

const keywords = {
  italian:       ['italian','pizza','pasta','risotto','carbonara','margherita','spaghetti'],
  indian:        ['indian','curry','biryani','masala','tikka','dosa','idli','paneer','samosa','butter chicken','chana','paratha','rasam','sambar'],
  chinese:       ['chinese','noodles','fried rice','wonton','dumpling','stir-fry'],
  mexican:       ['mexican','taco','burrito','enchilada','quesadilla','guacamole'],
  japanese:      ['japanese','sushi','ramen','tempura','teriyaki','miso','udon'],
  thai:          ['thai','pad thai','tom yum','green curry','red curry','coconut'],
  french:        ['french','croissant','baguette','soufflé','coq au vin','ratatouille'],
  mediterranean: ['mediterranean','greek','turkish','lebanese','hummus','falafel'],
  american:      ['american','burger','bbq','steak','hot dog','mac and cheese'],
  korean:        ['korean','kimchi','bibimbap','bulgogi'],
  dessert:       ['dessert','cake','cookie','brownie','pie','pastry','sweet','chocolate'],
  vegan:         ['vegan','plant-based','vegetarian','tofu','quinoa','chickpea','buddha bowl'],
};

export default function Channels() {
  const [selected, setSelected] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [allRecipes, setAllRecipes] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get('/recipes').then(res => setAllRecipes(res.data.recipes)).catch(console.error);
  }, []);

  const getCount = (id) => {
    const kws = keywords[id] || [id];
    return allRecipes.filter(r => {
      const cat = r.category?.toLowerCase() || '';
      const title = r.title?.toLowerCase() || '';
      const ings = r.ingredients?.join(' ').toLowerCase() || '';
      return kws.some(k => cat.includes(k) || title.includes(k) || ings.includes(k));
    }).length;
  };

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    axios.get('/recipes').then(res => {
      const kws = keywords[selected.id] || [selected.id];
      setRecipes(res.data.recipes.filter(r => {
        const cat = r.category?.toLowerCase() || '';
        const title = r.title?.toLowerCase() || '';
        const ings = r.ingredients?.join(' ').toLowerCase() || '';
        return kws.some(k => cat.includes(k) || title.includes(k) || ings.includes(k));
      }));
    }).catch(() => setRecipes([])).finally(() => setLoading(false));
  }, [selected]);

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.bg }}>
      {/* Hero */}
      <div className="relative h-52 overflow-hidden">
        <img src="https://images.unsplash.com/photo-1543353071-873f17a7a088?w=1920&h=400&fit=crop" alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(46,46,46,0.4) 0%, rgba(46,46,46,0.9) 100%)' }}></div>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 drop-shadow-lg" style={{ color: C.ivory }}>Cuisine Channels</h1>
          <p className="text-sm" style={{ color: C.gray }}>Explore recipes from 12 world cuisines</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 pb-24">
        {!selected ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {channels.map(ch => {
              const count = getCount(ch.id);
              return (
                <button key={ch.id} onClick={() => setSelected(ch)}
                  className="group relative overflow-hidden rounded-2xl transition-all duration-400 hover:scale-[1.03] hover:-translate-y-1 text-left shadow-lg"
                  style={{ boxShadow: '0 4px 15px rgba(0,0,0,0.3)' }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 30px rgba(109,129,156,0.3)'}
                  onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.3)'}>
                  <div className="relative h-44">
                    <img src={ch.image} alt={ch.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    <div className="absolute inset-0 transition-all duration-300"
                      style={{ background: 'linear-gradient(to top, rgba(46,46,46,0.95) 0%, rgba(46,46,46,0.2) 60%, transparent 100%)' }}></div>
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{ backgroundColor: 'rgba(109,129,156,0.15)' }}></div>

                    {count > 0 && (
                      <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-xs font-bold"
                        style={{ backgroundColor: 'rgba(46,46,46,0.9)', color: C.ivory, backdropFilter: 'blur(8px)', border: `1px solid ${C.border}` }}>
                        {count}
                      </div>
                    )}

                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <h3 className="text-base font-bold drop-shadow-lg" style={{ color: C.ivory }}>{ch.name}</h3>
                      <p className="text-xs mt-0.5 drop-shadow-md" style={{ color: '#CBCBCB' }}>{ch.description}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div>
            {/* Channel Header */}
            <div className="relative h-40 rounded-2xl overflow-hidden mb-6 shadow-xl">
              <img src={selected.image} alt={selected.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(46,46,46,0.9) 0%, rgba(46,46,46,0.5) 100%)' }}></div>
              <div className="absolute inset-0 flex items-center justify-between px-6">
                <div>
                  <h2 className="text-3xl font-bold drop-shadow-lg" style={{ color: C.ivory }}>{selected.name}</h2>
                  <p className="text-sm mt-1" style={{ color: C.gray }}>{selected.description}</p>
                </div>
                <button onClick={() => { setSelected(null); setRecipes([]); }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-80"
                  style={{ backgroundColor: 'rgba(46,46,46,0.8)', color: C.gray, border: `1px solid ${C.border}`, backdropFilter: 'blur(10px)' }}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back
                </button>
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center py-20">
                <div className="w-10 h-10 rounded-full animate-spin" style={{ border: `3px solid ${C.border}`, borderTopColor: C.slate }}></div>
              </div>
            ) : recipes.length === 0 ? (
              <div className="text-center py-16 rounded-2xl" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                <p style={{ color: C.gray }}>No {selected.name} recipes found yet.</p>
              </div>
            ) : (
              <>
                <p className="text-sm mb-5" style={{ color: C.gray }}>
                  <span style={{ color: C.ivory }}>{recipes.length}</span> recipes found
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {recipes.map(r => <RecipeCard key={r._id} recipe={r} />)}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
