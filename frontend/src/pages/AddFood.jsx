import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function AddFood() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    quantity: '',
    foodType: 'veg',
    expiryTime: '',
    location: { address: '' },
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'address') {
      setForm({ ...form, location: { address: value } });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const expiry = new Date(form.expiryTime);
    if (expiry <= new Date()) {
      return toast.error('Expiry time must be in the future');
    }
    setLoading(true);
    try {
      await api.post('/food', form);
      toast.success('Food listing posted! NGOs will be notified.');
      navigate('/food');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post listing');
    } finally {
      setLoading(false);
    }
  };

  // Min datetime = now (for expiry picker)
  const minDatetime = new Date(Date.now() + 30 * 60000).toISOString().slice(0, 16);

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <Link to="/food" className="text-sm text-stone-400 hover:text-stone-600 mb-3 inline-block">← Back to listings</Link>
        <h1 className="font-display text-3xl font-bold text-stone-900">Post surplus food</h1>
        <p className="text-stone-500 text-sm mt-1">Fill in the details. Takes under 2 minutes.</p>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Food name *</label>
            <input name="title" required value={form.title} onChange={handleChange} className="input-field" placeholder="e.g. Biryani from wedding banquet, Leftover lunch boxes" />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Description</label>
            <textarea name="description" rows={3} value={form.description} onChange={handleChange} className="input-field resize-none" placeholder="Any important details about the food, packaging, allergens…" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Quantity *</label>
              <input name="quantity" required value={form.quantity} onChange={handleChange} className="input-field" placeholder="e.g. 50 plates, 10 kg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Food type *</label>
              <select name="foodType" value={form.foodType} onChange={handleChange} className="input-field">
                <option value="veg">Vegetarian</option>
                <option value="non-veg">Non-vegetarian</option>
                <option value="both">Mixed / Both</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Expiry / pickup deadline *
            </label>
            <input
              name="expiryTime"
              type="datetime-local"
              required
              min={minDatetime}
              value={form.expiryTime}
              onChange={handleChange}
              className="input-field"
            />
            <p className="text-xs text-stone-400 mt-1">After this time, the listing expires automatically.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Pickup address *</label>
            <input name="address" required value={form.location.address} onChange={handleChange} className="input-field" placeholder="Full address where food can be collected" />
          </div>

          {/* Preview card */}
          {form.title && (
            <div className="bg-green-50 border border-green-100 rounded-xl p-4 text-sm">
              <p className="font-medium text-green-800 mb-1">Preview</p>
              <p className="text-green-700 font-semibold">{form.title}</p>
              <p className="text-green-600">{form.quantity} · {form.foodType}</p>
              {form.location.address && <p className="text-green-500 text-xs mt-1">{form.location.address}</p>}
            </div>
          )}

          <div className="flex gap-3 mt-2">
            <Link to="/food" className="btn-secondary flex-1 text-center">Cancel</Link>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Posting…' : 'Post food listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
