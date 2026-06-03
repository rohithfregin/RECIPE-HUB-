
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from '../utils/axios';
import { useAuth } from '../contexts/AuthContext';
import RecipeCard from '../components/RecipeCard';

export default function UserProfile() {
  const { id } = useParams();
  const { user, loadUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [recipes, setRecipes] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`/auth/user/${id}`);
        setProfile(res.data.user);
        const rec = await axios.get('/recipes', { params: { userId: id } });
        setRecipes(rec.data.recipes);
      } catch (e) {
        console.error(e);
      }
    };
    load();
  }, [id]);

  const handleFollow = async () => {
    if (!user) return;
    try {
      await axios.post(`/follow/${id}`);
      await loadUser();
      // refresh profile followers count
      const res = await axios.get(`/auth/user/${id}`);
      setProfile(res.data.user);
    } catch (e) { console.error(e); }
  };

  if (!profile) return <div className="p-4 pt-16">Loading...</div>;

  const isFollowing = user && user.following && user.following.includes(id);
  const isSelf = user && user._id === id;

  return (
    <div
      className="min-h-screen pt-16 pb-20"
      style={{
        backgroundImage: `linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)`,
        backgroundAttachment: 'fixed'
      }}
    >
      <div className="p-4">
      <h1 className="text-2xl mb-4">{profile.name}</h1>
      <div className="flex items-center mb-4">
        <img src={profile.profilePic || '/default-avatar.png'} alt="profile" className="w-24 h-24 rounded-full mr-4 object-cover" />
        <div>
          <p>{profile.email}</p>
          {profile.bio && <p>{profile.bio}</p>}
          <p className="text-sm text-gray-400">
            {profile.followers?.length || 0} followers · {profile.following?.length || 0} following
          </p>
          {!isSelf && user && (
            <button onClick={handleFollow} className="mt-2 px-4 py-2 bg-primary rounded">
              {isFollowing ? 'Unfollow' : 'Follow'}
            </button>
          )}
        </div>
      </div>
      <h2 className="mt-6 text-xl">Recipes by {profile.name}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {recipes.map(r => <RecipeCard key={r._id} recipe={r} />)}
      </div>
      </div>
    </div>
  );
}