import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import FoodCard from '../components/FoodCard';

export default function FoodListings() {
  const { user } = useAuth();
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', foodType: '', status: '' });

  const fetchFoods = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.foodType) params.append('foodType', filters.foodType);
      if (filters.status) params.append('status', filters.status);
      const { data } = await api.get(`/food?${params}`);
      setFoods(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFoods(); }, [filters]);

  const handleUpdate = (updated, deletedId) => {
    if (deletedId) {
      setFoods((prev) => prev.filter((f) => f._id !== deletedId));
    } else if (updated) {
      setFoods((prev) => prev.map((f) => (f._id === updated._id ? updated : f)));
    }
  };

  const isDonor = user?.role === 'donor';

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900">
            {isDonor ? 'My listings' : 'Available food'}
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            {foods.length} listing{foods.length !== 1 ? 's' : ''} found
          </p>
        </div>
        {isDonor && (
          <Link to="/food/add" className="btn-primary">+ Donate food</Link>
        )}
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6 flex flex-wrap gap-3">
        <input
          className="input-field flex-1 min-w-48"
          placeholder="Search by name…"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        <select
          className="input-field w-auto"
          value={filters.foodType}
          onChange={(e) => setFilters({ ...filters, foodType: e.target.value })}
        >
          <option value="">All types</option>
          <option value="veg">Vegetarian</option>
          <option value="non-veg">Non-veg</option>
          <option value="both">Mixed</option>
        </select>
        {isDonor && (
          <select
            className="input-field w-auto"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All statuses</option>
            <option value="available">Available</option>
            <option value="accepted">Accepted</option>
            <option value="completed">Completed</option>
            <option value="expired">Expired</option>
          </select>
        )}
        <button onClick={fetchFoods} className="btn-secondary">Refresh</button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-5 h-52 animate-pulse bg-stone-50" />
          ))}
        </div>
      ) : foods.length === 0 ? (
        <div className="card p-16 text-center">
          <p className="text-5xl mb-3">🍱</p>
          <p className="font-medium text-stone-700 mb-1">
            {isDonor ? 'No listings yet' : 'No food available right now'}
          </p>
          <p className="text-stone-400 text-sm mb-5">
            {isDonor ? 'Post your first surplus food to help your community.' : 'No listings match your filters. Try adjusting them.'}
          </p>
          {isDonor && <Link to="/food/add" className="btn-primary inline-block">+ Post food now</Link>}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {foods.map((food) => (
            <FoodCard key={food._id} food={food} onUpdate={handleUpdate} />
          ))}
        </div>
      )}
    </div>
  );
}
