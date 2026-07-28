import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FoodCard from '../components/FoodCard';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function NGODashboard() {
  const { user } = useAuth();
  const [foods, setFoods] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, active: 0 });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('browse');
  const [search, setSearch] = useState('');
  const [foodTypeFilter, setFoodTypeFilter] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [foodRes, statsRes] = await Promise.all([
        api.get('/food?status=available'),
        api.get('/user/stats'),
      ]);
      setFoods(foodRes.data);
      setStats(statsRes.data);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const fetchMyPickups = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/food?status=accepted');
      setFoods(data.filter((f) => f.acceptedBy?._id === user._id || f.acceptedBy === user._id));
    } catch (err) {
      toast.error('Failed to load pickups');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (t) => {
    setTab(t);
    if (t === 'browse') fetchData();
    else fetchMyPickups();
  };

  const handleAccept = async (id) => {
    try {
      const { data } = await api.patch(`/food/${id}/accept`);
      setFoods(foods.filter((f) => f._id !== id));
      toast.success(`Accepted! Contact ${data.donor?.phone || data.donor?.email} for pickup.`);
      setStats((s) => ({ ...s, active: s.active + 1, total: s.total + 1 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept');
    }
  };

  const handleComplete = async (id) => {
    try {
      const { data } = await api.patch(`/food/${id}/complete`);
      setFoods(foods.map((f) => (f._id === id ? data : f)));
      toast.success('Pickup completed! Great work 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const filtered = foods.filter((f) => {
    const matchSearch = !search || f.title.toLowerCase().includes(search.toLowerCase());
    const matchType = !foodTypeFilter || f.foodType === foodTypeFilter;
    return matchSearch && matchType;
  });

  const urgentCount = foods.filter(
    (f) => f.status === 'available' && new Date(f.expiryTime) <= new Date(Date.now() + 2 * 60 * 60 * 1000)
  ).length;

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center text-stone-400">
        Loading available food...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-2xl text-stone-900">
            Welcome, {user.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            {user.organization || (user.role === 'ngo' ? 'NGO Dashboard' : 'Volunteer Dashboard')}
          </p>
        </div>
        {urgentCount > 0 && (
          <div className="bg-orange-50 border border-orange-200 text-orange-700 text-sm px-4 py-2 rounded-xl">
            ⚡ {urgentCount} urgent listing{urgentCount > 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="card p-5 text-center">
          <p className="font-display font-bold text-3xl text-stone-900">{foods.length}</p>
          <p className="text-stone-500 text-xs mt-1">Available now</p>
        </div>
        <div className="card p-5 text-center">
          <p className="font-display font-bold text-3xl text-green-600">{stats.completed}</p>
          <p className="text-stone-500 text-xs mt-1">Pickups done</p>
        </div>
        <div className="card p-5 text-center">
          <p className="font-display font-bold text-3xl text-blue-600">{stats.active}</p>
          <p className="text-stone-500 text-xs mt-1">In progress</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-stone-100 p-1 rounded-xl mb-6 w-fit">
        <button
          onClick={() => handleTabChange('browse')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
            tab === 'browse' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500'
          }`}
        >
          Browse available
        </button>
        <button
          onClick={() => handleTabChange('mine')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
            tab === 'mine' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500'
          }`}
        >
          My pickups
        </button>
      </div>

      {/* Search + filter bar (browse only) */}
      {tab === 'browse' && (
        <div className="flex gap-3 mb-6">
          <input
            type="text"
            className="input-field max-w-xs"
            placeholder="Search food..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="input-field max-w-[160px]"
            value={foodTypeFilter}
            onChange={(e) => setFoodTypeFilter(e.target.value)}
          >
            <option value="">All types</option>
            <option value="veg">Veg only</option>
            <option value="non-veg">Non-veg</option>
            <option value="both">Mixed</option>
          </select>
        </div>
      )}

      {/* Food grid */}
      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-4xl mb-4">{tab === 'browse' ? '🌿' : '📦'}</p>
          <p className="font-medium text-stone-700 mb-2">
            {tab === 'browse' ? 'No food available right now' : 'No active pickups'}
          </p>
          <p className="text-stone-400 text-sm">
            {tab === 'browse'
              ? 'Check back soon — donors post new listings throughout the day.'
              : 'Accept a listing from the Browse tab to start a pickup.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((food) => (
            <FoodCard
              key={food._id}
              food={food}
              actions={
                <div className="flex gap-2">
                  {tab === 'browse' && food.status === 'available' && (
                    <button
                      onClick={() => handleAccept(food._id)}
                      className="btn-primary flex-1 text-xs py-2"
                    >
                      Accept Pickup
                    </button>
                  )}
                  {tab === 'mine' && food.status === 'accepted' && (
                    <button
                      onClick={() => handleComplete(food._id)}
                      className="btn-primary flex-1 text-xs py-2"
                    >
                      Mark Completed
                    </button>
                  )}
                  <Link
                    to={`/food/${food._id}`}
                    className="btn-secondary flex-1 text-xs py-2 text-center"
                  >
                    Details
                  </Link>
                </div>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
