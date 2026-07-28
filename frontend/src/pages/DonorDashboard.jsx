import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FoodCard from '../components/FoodCard';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function DonorDashboard() {
  const { user } = useAuth();
  const [foods, setFoods] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, active: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [foodRes, statsRes] = await Promise.all([
        api.get('/food'),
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

  const handleDelete = async (id) => {
    if (!confirm('Remove this listing?')) return;
    try {
      await api.delete(`/food/${id}`);
      setFoods(foods.filter((f) => f._id !== id));
      toast.success('Listing removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const handleComplete = async (id) => {
    try {
      const { data } = await api.patch(`/food/${id}/complete`);
      setFoods(foods.map((f) => (f._id === id ? data : f)));
      toast.success('Marked as completed!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete');
    }
  };

  const filtered = filter === 'all' ? foods : foods.filter((f) => f.status === filter);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center text-stone-400">
        Loading your listings...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-2xl text-stone-900">
            Good to have you, {user.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            {user.organization || 'Donor dashboard'}
          </p>
        </div>
        <Link to="/food/add" className="btn-primary">
          + Donate Food
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="card p-5 text-center">
          <p className="font-display font-bold text-3xl text-stone-900">{stats.total}</p>
          <p className="text-stone-500 text-xs mt-1">Total listings</p>
        </div>
        <div className="card p-5 text-center">
          <p className="font-display font-bold text-3xl text-green-600">{stats.completed}</p>
          <p className="text-stone-500 text-xs mt-1">Completed</p>
        </div>
        <div className="card p-5 text-center">
          <p className="font-display font-bold text-3xl text-blue-600">{stats.active}</p>
          <p className="text-stone-500 text-xs mt-1">Active</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
        {['all', 'available', 'accepted', 'completed', 'expired'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              filter === f
                ? 'bg-green-600 text-white'
                : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
            }`}
          >
            {f === 'all' ? 'All listings' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Food grid */}
      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-4xl mb-4">🍱</p>
          <p className="font-medium text-stone-700 mb-2">No listings yet</p>
          <p className="text-stone-400 text-sm mb-6">
            {filter === 'all'
              ? "You haven't posted any food donations yet."
              : `No ${filter} listings found.`}
          </p>
          {filter === 'all' && (
            <Link to="/food/add" className="btn-primary">
              Post your first donation
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((food) => (
            <FoodCard
              key={food._id}
              food={food}
              actions={
                <div className="flex gap-2">
                  {food.status === 'accepted' && (
                    <button
                      onClick={() => handleComplete(food._id)}
                      className="btn-primary flex-1 text-xs py-2"
                    >
                      Mark Completed
                    </button>
                  )}
                  {food.status === 'available' && (
                    <button
                      onClick={() => handleDelete(food._id)}
                      className="btn-danger flex-1 text-xs py-2"
                    >
                      Remove
                    </button>
                  )}
                  <Link
                    to={`/food/${food._id}`}
                    className="btn-secondary flex-1 text-xs py-2 text-center"
                  >
                    View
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
