import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

function StatusBadge({ food }) {
  const isUrgent =
    food.status === 'available' &&
    new Date(food.expiryTime) <= new Date(Date.now() + 2 * 60 * 60 * 1000);

  if (isUrgent) return <span className="badge-urgent">⚡ Urgent — expiring soon</span>;
  if (food.status === 'available') return <span className="badge-available">✓ Available for pickup</span>;
  if (food.status === 'accepted') return <span className="badge-accepted">→ Pickup in progress</span>;
  if (food.status === 'completed') return <span className="badge-completed">✓ Completed</span>;
  if (food.status === 'expired') return <span className="badge-expired">✗ Expired</span>;
}

export default function FoodDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [food, setFood] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFood = async () => {
      try {
        const { data } = await api.get(`/food/${id}`);
        setFood(data);
      } catch {
        toast.error('Listing not found');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchFood();
  }, [id]);

  const handleAccept = async () => {
    try {
      const { data } = await api.patch(`/food/${id}/accept`);
      setFood(data);
      toast.success('Accepted! Contact the donor to arrange pickup.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept');
    }
  };

  const handleComplete = async () => {
    try {
      const { data } = await api.patch(`/food/${id}/complete`);
      setFood(data);
      toast.success('Marked as completed!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center text-stone-400">
        Loading...
      </div>
    );
  }

  if (!food) return null;

  const isDonor = food.donor?._id === user._id || food.donor === user._id;
  const isAcceptor = food.acceptedBy?._id === user._id || food.acceptedBy === user._id;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <Link to="/dashboard" className="text-sm text-stone-500 hover:text-stone-700 mb-6 inline-flex items-center gap-1">
        ← Back to dashboard
      </Link>

      <div className="card p-8 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-2xl text-stone-900 mb-2">{food.title}</h1>
            <StatusBadge food={food} />
          </div>
        </div>

        {/* Description */}
        {food.description && (
          <p className="text-stone-600 text-sm leading-relaxed border-l-2 border-green-200 pl-4">
            {food.description}
          </p>
        )}

        {/* Details grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-stone-50 rounded-xl p-4">
            <p className="text-xs text-stone-400 mb-1 uppercase tracking-wide">Quantity</p>
            <p className="font-medium text-stone-900">{food.quantity}</p>
          </div>
          <div className="bg-stone-50 rounded-xl p-4">
            <p className="text-xs text-stone-400 mb-1 uppercase tracking-wide">Food type</p>
            <p className="font-medium text-stone-900 capitalize">
              {food.foodType === 'veg' ? '🥦 ' : food.foodType === 'non-veg' ? '🍗 ' : '🥗 '}
              {food.foodType}
            </p>
          </div>
          <div className="bg-stone-50 rounded-xl p-4">
            <p className="text-xs text-stone-400 mb-1 uppercase tracking-wide">Pickup address</p>
            <p className="font-medium text-stone-900 text-sm">{food.location?.address}</p>
          </div>
          <div className={`rounded-xl p-4 ${new Date(food.expiryTime) < new Date() ? 'bg-red-50' : 'bg-stone-50'}`}>
            <p className="text-xs text-stone-400 mb-1 uppercase tracking-wide">Expires</p>
            <p className="font-medium text-stone-900 text-sm">
              {new Date(food.expiryTime).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
          </div>
        </div>

        {/* Donor info */}
        <div className="border border-stone-100 rounded-xl p-4">
          <p className="text-xs text-stone-400 uppercase tracking-wide mb-3">Posted by</p>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-green-700 font-semibold text-sm uppercase">
                {food.donor?.name?.charAt(0)}
              </span>
            </div>
            <div>
              <p className="font-medium text-stone-900">
                {food.donor?.organization || food.donor?.name}
              </p>
              <p className="text-stone-500 text-xs">{food.donor?.email}</p>
              {food.donor?.phone && (
                <p className="text-stone-500 text-xs">📞 {food.donor.phone}</p>
              )}
            </div>
          </div>
        </div>

        {/* Accepted by */}
        {food.acceptedBy && (
          <div className="border border-blue-100 bg-blue-50 rounded-xl p-4">
            <p className="text-xs text-blue-500 uppercase tracking-wide mb-3">Accepted by</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-blue-700 font-semibold text-sm uppercase">
                  {food.acceptedBy?.name?.charAt(0)}
                </span>
              </div>
              <div>
                <p className="font-medium text-stone-900">
                  {food.acceptedBy?.organization || food.acceptedBy?.name}
                </p>
                <p className="text-stone-500 text-xs">{food.acceptedBy?.email}</p>
                {food.acceptedBy?.phone && (
                  <p className="text-stone-500 text-xs">📞 {food.acceptedBy.phone}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Timeline */}
        <div className="space-y-2">
          <p className="text-xs text-stone-400 uppercase tracking-wide">Timeline</p>
          <div className="space-y-1 text-sm text-stone-600">
            <p>📅 Posted: {new Date(food.createdAt).toLocaleString()}</p>
            {food.acceptedAt && <p>✋ Accepted: {new Date(food.acceptedAt).toLocaleString()}</p>}
            {food.completedAt && <p>✅ Completed: {new Date(food.completedAt).toLocaleString()}</p>}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          {/* NGO/volunteer: accept */}
          {(user.role === 'ngo' || user.role === 'volunteer') && food.status === 'available' && (
            <button onClick={handleAccept} className="btn-primary flex-1 py-3">
              Accept this pickup
            </button>
          )}

          {/* Mark complete: acceptor or donor */}
          {food.status === 'accepted' && (isDonor || isAcceptor) && (
            <button onClick={handleComplete} className="btn-primary flex-1 py-3">
              Mark as completed
            </button>
          )}

          <Link to="/dashboard" className="btn-secondary flex-1 py-3 text-center">
            Back
          </Link>
        </div>
      </div>
    </div>
  );
}
