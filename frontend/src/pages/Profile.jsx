import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    organization: user?.organization || '',
    location: { address: user?.location?.address || '' },
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'address') {
      setForm({ ...form, location: { address: value } });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.patch('/user/me', form);
      updateUser(data);
      toast.success('Profile updated!');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const roleLabels = { donor: 'Donor', ngo: 'NGO / Shelter', volunteer: 'Volunteer' };

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-stone-900 mb-8">Your profile</h1>

      <div className="card p-6">
        {/* Avatar + role */}
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-stone-100">
          <div className="w-16 h-16 rounded-2xl bg-green-100 flex items-center justify-center text-green-700 font-display font-bold text-2xl">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-stone-800 text-lg">{user?.name}</p>
            <span className="inline-block mt-1 bg-green-50 border border-green-200 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full">
              {roleLabels[user?.role] || user?.role}
            </span>
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Full name</label>
              <input name="name" required value={form.name} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} className="input-field" placeholder="+91 98765…" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Organization</label>
              <input name="organization" value={form.organization} onChange={handleChange} className="input-field" placeholder="Optional" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Location / area</label>
              <input name="address" value={form.location.address} onChange={handleChange} className="input-field" placeholder="e.g. Banjara Hills, Hyderabad" />
            </div>
            <div className="flex gap-3 mt-2">
              <button type="button" onClick={() => setEditing(false)} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1">{loading ? 'Saving…' : 'Save changes'}</button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-3">
            {[
              { label: 'Email', value: user?.email },
              { label: 'Phone', value: user?.phone || '—' },
              { label: 'Organization', value: user?.organization || '—' },
              { label: 'Location', value: user?.location?.address || '—' },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center py-2 border-b border-stone-50">
                <span className="text-sm text-stone-400">{label}</span>
                <span className="text-sm text-stone-700 font-medium text-right max-w-xs">{value}</span>
              </div>
            ))}
            <button onClick={() => setEditing(true)} className="btn-secondary w-full mt-3">Edit profile</button>
          </div>
        )}
      </div>
    </div>
  );
}
