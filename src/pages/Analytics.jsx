import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from '../utils/axios';
import { useAuth } from '../contexts/AuthContext';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const C = { bg: '#2e2e2e', card: '#3a3a3a', border: '#4A4A4A', gray: '#CBCBCB', ivory: '#FFFFE3', slate: '#6D819C' };
const CHART_COLORS = ['#6D819C', '#a8c5da', '#FFFFE3', '#f0a500', '#e07b54', '#7ec8a4'];

const StatCard = ({ icon, label, value, sub, color }) => (
  <div className="rounded-2xl p-5 flex items-center gap-4 shadow-lg"
    style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
      style={{ backgroundColor: `${color}22`, border: `1px solid ${color}44` }}>
      {icon}
    </div>
    <div>
      <div className="text-3xl font-bold" style={{ color: C.ivory }}>{value}</div>
      <div className="text-sm font-medium" style={{ color: C.gray }}>{label}</div>
      {sub && <div className="text-xs mt-0.5" style={{ color: color }}>{sub}</div>}
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl px-4 py-3 shadow-2xl" style={{ backgroundColor: '#1e1e1e', border: `1px solid ${C.border}` }}>
      <p className="text-xs mb-1" style={{ color: C.gray }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-bold" style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

const MEDAL = ['🥇', '🥈', '🥉'];

export default function Analytics() {
  const { user } = useAuth();
  const [dash, setDash] = useState(null);
  const [creators, setCreators] = useState([]);
  const [tab, setTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [c] = await Promise.all([axios.get('/analytics/trending-creators')]);
        setCreators(c.data.creators);
        if (user) {
          const d = await axios.get('/analytics/dashboard');
          setDash(d.data);
        }
      } catch (e) { console.error(e); }
      setLoading(false);
    };
    fetchAll();
  }, [user]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: C.bg }}>
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full animate-spin" style={{ border: `3px solid ${C.border}`, borderTopColor: C.slate }}></div>
        <p style={{ color: C.gray }}>Loading analytics...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pb-28" style={{ backgroundColor: C.bg }}>
      {/* Header */}
      <div className="relative overflow-hidden" style={{ background: `linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)` }}>
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #6D819C 0%, transparent 50%), radial-gradient(circle at 80% 20%, #a8c5da 0%, transparent 40%)' }} />
        <div className="relative max-w-6xl mx-auto px-4 py-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">📊</span>
            <h1 className="text-3xl font-bold" style={{ color: C.ivory }}>Analytics</h1>
          </div>
          <p style={{ color: C.gray }}>Track your performance & discover top creators</p>

          {/* Tabs */}
          <div className="flex gap-2 mt-6">
            {[
              { key: 'dashboard', label: '📈 My Dashboard', show: !!user },
              { key: 'trending', label: '🏆 Trending Creators', show: true },
            ].filter(t => t.show).map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className="px-5 py-2 rounded-xl text-sm font-semibold transition-all"
                style={{
                  backgroundColor: tab === t.key ? C.slate : 'rgba(255,255,255,0.08)',
                  color: tab === t.key ? C.ivory : C.gray,
                  border: `1px solid ${tab === t.key ? C.slate : 'transparent'}`,
                }}>
                {t.label}
              </button>
            ))}
            {!user && (
              <Link to="/login" className="px-5 py-2 rounded-xl text-sm font-semibold transition-all"
                style={{ backgroundColor: 'rgba(109,129,156,0.2)', color: C.slate, border: `1px solid ${C.slate}44` }}>
                🔒 Login for My Dashboard
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-8">

        {/* ── DASHBOARD TAB ── */}
        {tab === 'dashboard' && dash && (
          <div className="space-y-8">

            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <StatCard icon="🍽️" label="Recipes" value={dash.stats.totalRecipes} color="#6D819C" />
              <StatCard icon="❤️" label="Total Likes" value={dash.stats.totalLikes} color="#e07b54" />
              <StatCard icon="💬" label="Comments" value={dash.stats.totalComments} color="#7ec8a4" />
              <StatCard icon="🔖" label="Saves" value={dash.stats.totalSaves} color="#f0a500" />
              <StatCard icon="👥" label="Followers" value={dash.stats.followers} color="#a8c5da" />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {/* Likes Over Time */}
              <div className="rounded-2xl p-6 shadow-lg" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                <h3 className="text-lg font-bold mb-1" style={{ color: C.ivory }}>❤️ Likes Over Time</h3>
                <p className="text-xs mb-5" style={{ color: C.gray }}>Last 6 months</p>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={dash.likesOverTime}>
                    <defs>
                      <linearGradient id="likesGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#e07b54" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#e07b54" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                    <XAxis dataKey="month" tick={{ fill: C.gray, fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: C.gray, fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="likes" stroke="#e07b54" strokeWidth={2.5} fill="url(#likesGrad)" dot={{ fill: '#e07b54', r: 4 }} activeDot={{ r: 6 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Comments Over Time */}
              <div className="rounded-2xl p-6 shadow-lg" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                <h3 className="text-lg font-bold mb-1" style={{ color: C.ivory }}>💬 Comments Over Time</h3>
                <p className="text-xs mb-5" style={{ color: C.gray }}>Last 6 months</p>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={dash.commentsOverTime}>
                    <defs>
                      <linearGradient id="commGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7ec8a4" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#7ec8a4" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                    <XAxis dataKey="month" tick={{ fill: C.gray, fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: C.gray, fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="comments" stroke="#7ec8a4" strokeWidth={2.5} fill="url(#commGrad)" dot={{ fill: '#7ec8a4', r: 4 }} activeDot={{ r: 6 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bottom Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Top Recipes */}
              <div className="lg:col-span-2 rounded-2xl p-6 shadow-lg" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                <h3 className="text-lg font-bold mb-1" style={{ color: C.ivory }}>🔥 Top Recipes by Likes</h3>
                <p className="text-xs mb-5" style={{ color: C.gray }}>Your best performing recipes</p>
                {dash.topRecipes.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-40" style={{ color: C.gray }}>
                    <span className="text-4xl mb-2">🍽️</span>
                    <p className="text-sm">No recipes yet</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={dash.topRecipes} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={C.border} horizontal={false} />
                      <XAxis type="number" tick={{ fill: C.gray, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                      <YAxis type="category" dataKey="title" tick={{ fill: C.gray, fontSize: 11 }} axisLine={false} tickLine={false} width={120}
                        tickFormatter={v => v.length > 16 ? v.slice(0, 16) + '…' : v} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="likes" name="Likes" radius={[0, 8, 8, 0]} fill="#6D819C">
                        {dash.topRecipes.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Category Breakdown */}
              <div className="rounded-2xl p-6 shadow-lg" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                <h3 className="text-lg font-bold mb-1" style={{ color: C.ivory }}>🗂️ Categories</h3>
                <p className="text-xs mb-4" style={{ color: C.gray }}>Recipe distribution</p>
                {dash.categoryBreakdown.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-40" style={{ color: C.gray }}>
                    <span className="text-4xl mb-2">📂</span>
                    <p className="text-sm">No data yet</p>
                  </div>
                ) : (
                  <>
                    <ResponsiveContainer width="100%" height={160}>
                      <PieChart>
                        <Pie data={dash.categoryBreakdown} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                          dataKey="value" paddingAngle={3}>
                          {dash.categoryBreakdown.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-1.5 mt-2">
                      {dash.categoryBreakdown.map((c, i) => (
                        <div key={c.name} className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                            <span style={{ color: C.gray }}>{c.name}</span>
                          </div>
                          <span className="font-bold" style={{ color: C.ivory }}>{c.value}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── TRENDING CREATORS TAB ── */}
        {tab === 'trending' && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold" style={{ color: C.ivory }}>🏆 Trending Creators</h2>
              <div className="flex-1 h-px" style={{ backgroundColor: C.border }} />
              <span className="text-xs px-3 py-1 rounded-full" style={{ backgroundColor: C.card, color: C.gray, border: `1px solid ${C.border}` }}>
                This Week
              </span>
            </div>

            {creators.length === 0 ? (
              <div className="text-center py-20 rounded-2xl" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                <span className="text-5xl">👨‍🍳</span>
                <p className="mt-4" style={{ color: C.gray }}>No creators yet. Be the first!</p>
              </div>
            ) : (
              <>
                {/* Top 3 Podium */}
                {creators.length >= 3 && (
                  <div className="grid grid-cols-3 gap-4 mb-8">
                    {[creators[1], creators[0], creators[2]].map((c, i) => {
                      const heights = ['h-36', 'h-44', 'h-32'];
                      const realRank = i === 0 ? 1 : i === 1 ? 0 : 2;
                      return (
                        <Link key={c.id} to={`/user/${c.id}`}
                          className={`relative flex flex-col items-center justify-end rounded-2xl p-4 transition-all hover:scale-105 ${heights[i]}`}
                          style={{
                            backgroundColor: realRank === 0 ? 'rgba(240,165,0,0.15)' : C.card,
                            border: `2px solid ${realRank === 0 ? '#f0a500' : realRank === 1 ? '#a8a8a8' : '#cd7f32'}44`,
                            boxShadow: realRank === 0 ? '0 0 30px rgba(240,165,0,0.2)' : 'none',
                          }}>
                          <div className="absolute -top-5 text-3xl">{MEDAL[realRank]}</div>
                          <img
                            src={c.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=6D819C&color=FFFFE3`}
                            alt={c.name}
                            className="w-14 h-14 rounded-2xl object-cover mb-2 shadow-lg"
                            style={{ border: `2px solid ${realRank === 0 ? '#f0a500' : C.border}` }}
                          />
                          <p className="text-sm font-bold text-center truncate w-full" style={{ color: C.ivory }}>{c.name}</p>
                          <p className="text-xs mt-0.5" style={{ color: C.slate }}>{c.followerCount} followers</p>
                          <p className="text-xs" style={{ color: C.gray }}>{c.recipeCount} recipes</p>
                        </Link>
                      );
                    })}
                  </div>
                )}

                {/* Full Leaderboard */}
                <div className="rounded-2xl overflow-hidden shadow-lg" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                  <div className="px-6 py-4" style={{ borderBottom: `1px solid ${C.border}`, background: 'linear-gradient(90deg, rgba(109,129,156,0.15) 0%, transparent 100%)' }}>
                    <h3 className="font-bold" style={{ color: C.ivory }}>Full Leaderboard</h3>
                  </div>
                  {creators.map((c, i) => (
                    <Link key={c.id} to={`/user/${c.id}`}
                      className="flex items-center gap-4 px-6 py-4 transition-all hover:bg-white/5"
                      style={{ borderBottom: i < creators.length - 1 ? `1px solid ${C.border}` : 'none' }}>

                      {/* Rank */}
                      <div className="w-8 text-center flex-shrink-0">
                        {i < 3
                          ? <span className="text-xl">{MEDAL[i]}</span>
                          : <span className="text-sm font-bold" style={{ color: C.gray }}>#{i + 1}</span>
                        }
                      </div>

                      {/* Avatar */}
                      <div className="relative flex-shrink-0">
                        <img
                          src={c.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=6D819C&color=FFFFE3`}
                          alt={c.name}
                          className="w-12 h-12 rounded-xl object-cover"
                          style={{ border: `2px solid ${i === 0 ? '#f0a500' : C.border}` }}
                        />
                        {i === 0 && (
                          <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-xs"
                            style={{ backgroundColor: '#f0a500' }}>⭐</div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate" style={{ color: C.ivory }}>{c.name}</p>
                        {c.bio && <p className="text-xs truncate mt-0.5" style={{ color: C.gray }}>{c.bio}</p>}
                      </div>

                      {/* Stats */}
                      <div className="flex gap-4 flex-shrink-0 text-right">
                        <div>
                          <div className="text-sm font-bold" style={{ color: C.ivory }}>{c.followerCount}</div>
                          <div className="text-xs" style={{ color: C.gray }}>followers</div>
                        </div>
                        <div>
                          <div className="text-sm font-bold" style={{ color: C.slate }}>{c.recipeCount}</div>
                          <div className="text-xs" style={{ color: C.gray }}>recipes</div>
                        </div>
                      </div>

                      {/* Bar */}
                      <div className="w-20 hidden md:block">
                        <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: C.border }}>
                          <div className="h-full rounded-full transition-all"
                            style={{
                              width: `${Math.min(100, (c.followerCount / (creators[0]?.followerCount || 1)) * 100)}%`,
                              backgroundColor: i === 0 ? '#f0a500' : i === 1 ? '#a8a8a8' : i === 2 ? '#cd7f32' : C.slate,
                            }} />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
