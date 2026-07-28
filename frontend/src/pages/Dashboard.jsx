import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import FoodCard from '../components/FoodCard';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, completed: 0, active: 0 });
  const [recentFood, setRecentFood] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, foodRes] = await Promise.all([
          api.get('/user/stats'),
          api.get('/food'),
        ]);
        setStats(statsRes.data);
        setRecentFood(foodRes.data.slice(0, 6));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleUpdate = (updated, deletedId) => {
    if (deletedId) {
      setRecentFood((prev) => prev.filter((f) => f._id !== deletedId));
    } else if (updated) {
      setRecentFood((prev) => prev.map((f) => (f._id === updated._id ? updated : f)));
    }
  };

  const isDonor = user?.role === 'donor';

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Welcome */}
      <div className="mb-8 flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900">
            Hello, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-stone-500 mt-1 text-sm capitalize">
            {user?.role === 'ngo' ? 'NGO / Shelter' : user?.role} account
            {user?.organization ? ` — ${user.organization}` : ''}
          </p>
        </div>
        {isDonor && (
          <Link to="/food/add" className="btn-primary">+ Donate food</Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {[
          { label: isDonor ? 'Total donated' : 'Total accepted', value: stats.total },
          { label: 'Completed', value: stats.completed },
          { label: isDonor ? 'Active listings' : 'In progress', value: stats.active },
        ].map(({ label, value }) => (
          <div key={label} className="card p-5">
            <p className="text-stone-400 text-xs font-medium uppercase tracking-wide mb-1">{label}</p>
            <p className="font-display text-3xl font-bold text-stone-900">{loading ? '—' : value}</p>
          </div>
        ))}
      </div>

      {/* Recent activity */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-stone-800 text-lg">
            {isDonor ? 'Your listings' : 'Available near you'}
          </h2>
          <Link to="/food" className="text-sm text-green-600 font-medium hover:text-green-700">
            View all →
          </Link>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="card p-5 h-48 animate-pulse bg-stone-50" />
            ))}
          </div>
        ) : recentFood.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-4xl mb-3">🍱</p>
            <p className="font-medium text-stone-700 mb-1">
              {isDonor ? 'No listings yet' : 'No food available right now'}
            </p>
            <p className="text-stone-400 text-sm mb-4">
              {isDonor ? 'Post your first surplus food listing to get started.' : 'Check back soon — donors post throughout the day.'}
            </p>
            {isDonor && <Link to="/food/add" className="btn-primary inline-block">+ Post food</Link>}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentFood.map((food) => (
              <FoodCard key={food._id} food={food} onUpdate={handleUpdate} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
