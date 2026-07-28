import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

function StatusBadge({ food }) {
  const now = new Date();
  const expiry = new Date(food.expiryTime);
  const isUrgent = food.status === 'available' && expiry - now < 7200000 && expiry > now;
  if (isUrgent) return <span className="badge-urgent">⚡ Urgent</span>;
  if (food.status === 'available') return <span className="badge-available">● Available</span>;
  if (food.status === 'accepted') return <span className="badge-accepted">● Accepted</span>;
  if (food.status === 'completed') return <span className="badge-completed">✓ Completed</span>;
  return <span className="badge-expired">✕ Expired</span>;
}

function timeLeft(expiryTime) {
  const diff = new Date(expiryTime) - new Date();
  if (diff <= 0) return 'Expired';
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (h > 24) return `${Math.floor(h / 24)}d ${h % 24}h left`;
  if (h > 0) return `${h}h ${m}m left`;
  return `${m}m left`;
}

export default function FoodCard({ food, onUpdate }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleAccept = async () => {
    setLoading(true);
    try {
      const { data } = await api.patch(`/food/${food._id}/accept`);
      toast.success('Accepted! Contact the donor for pickup.');
      onUpdate?.(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept');
    } finally { setLoading(false); }
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      const { data } = await api.patch(`/food/${food._id}/complete`);
      toast.success('Marked as completed!');
      onUpdate?.(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete');
    } finally { setLoading(false); }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this listing?')) return;
    setLoading(true);
    try {
      await api.delete(`/food/${food._id}`);
      toast.success('Listing removed');
      onUpdate?.(null, food._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    } finally { setLoading(false); }
  };

  const isDonor = user?.role === 'donor';
  const isNGO = user?.role === 'ngo' || user?.role === 'volunteer';
  const isMyListing = food.donor?._id === user?._id || food.donor === user?._id;
  const isMyAccepted = food.acceptedBy?._id === user?._id || food.acceptedBy === user?._id;

  return (
    <div className="card p-5 flex flex-col gap-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-stone-800 text-base leading-tight">{food.title}</h3>
          <p className="text-sm text-stone-500 mt-0.5">{food.location?.address}</p>
        </div>
        <StatusBadge food={food} />
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="bg-stone-50 rounded-lg px-3 py-2">
          <p className="text-stone-400 text-xs mb-0.5">Quantity</p>
          <p className="font-medium text-stone-700">{food.quantity}</p>
        </div>
        <div className="bg-stone-50 rounded-lg px-3 py-2">
          <p className="text-stone-400 text-xs mb-0.5">Type</p>
          <p className="font-medium text-stone-700 capitalize">{food.foodType}</p>
        </div>
        <div className="bg-stone-50 rounded-lg px-3 py-2 col-span-2">
          <p className="text-stone-400 text-xs mb-0.5">Expires</p>
          <p className="font-medium text-stone-700">
            {new Date(food.expiryTime).toLocaleString()} —{' '}
            <span className={new Date(food.expiryTime) - new Date() < 7200000 ? 'text-orange-500' : 'text-stone-500'}>
              {timeLeft(food.expiryTime)}
            </span>
          </p>
        </div>
      </div>

      {food.description && <p className="text-sm text-stone-500 leading-relaxed">{food.description}</p>}

      {isNGO && food.status === 'accepted' && isMyAccepted && food.donor && (
        <div className="bg-green-50 border border-green-100 rounded-xl p-3 text-sm">
          <p className="font-medium text-green-800 mb-1">Donor contact</p>
          <p className="text-green-700">{food.donor.name}{food.donor.organization ? ` — ${food.donor.organization}` : ''}</p>
          <p className="text-green-600">{food.donor.phone || food.donor.email}</p>
        </div>
      )}

      <div className="flex gap-2 mt-auto pt-2 border-t border-stone-50">
        {isNGO && food.status === 'available' && (
          <button onClick={handleAccept} disabled={loading} className="btn-primary flex-1">{loading ? 'Accepting…' : 'Accept pickup'}</button>
        )}
        {(isMyAccepted || isMyListing) && food.status === 'accepted' && (
          <button onClick={handleComplete} disabled={loading} className="btn-primary flex-1">{loading ? 'Saving…' : 'Mark complete'}</button>
        )}
        {isDonor && isMyListing && food.status === 'available' && (
          <button onClick={handleDelete} disabled={loading} className="btn-danger flex-1">{loading ? 'Removing…' : 'Remove listing'}</button>
        )}
        {(food.status === 'completed' || food.status === 'expired') && (
          <span className="text-sm text-stone-400 py-2 text-center w-full">No actions available</span>
        )}
      </div>
    </div>
  );
}
