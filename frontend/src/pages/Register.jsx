import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: searchParams.get('role') || 'ngo',
    phone: '',
    organization: '',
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
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome to FoodBridge.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { value: 'donor', label: 'Donor', desc: 'I have surplus food to donate' },
    { value: 'ngo', label: 'NGO / Shelter', desc: 'We collect food for communities' },
    { value: 'volunteer', label: 'Volunteer', desc: 'I help with food delivery' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-xl font-bold">F</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-stone-900">Create your account</h1>
          <p className="text-stone-500 text-sm mt-1">Join FoodBridge — free forever</p>
        </div>

        <div className="card p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Role picker */}
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">I am a…</label>
              <div className="grid grid-cols-3 gap-2">
                {roles.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setForm({ ...form, role: r.value })}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      form.role === r.value
                        ? 'border-green-500 bg-green-50'
                        : 'border-stone-200 hover:border-stone-300 bg-white'
                    }`}
                  >
                    <p className={`text-sm font-medium ${form.role === r.value ? 'text-green-700' : 'text-stone-700'}`}>{r.label}</p>
                    <p className="text-xs text-stone-400 mt-0.5 leading-tight">{r.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Full name</label>
              <input name="name" required value={form.name} onChange={handleChange} className="input-field" placeholder="Your name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Email</label>
              <input name="email" type="email" required value={form.email} onChange={handleChange} className="input-field" placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Password</label>
              <input name="password" type="password" required value={form.password} onChange={handleChange} className="input-field" placeholder="Min. 6 characters" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1.5">Phone</label>
                <input name="phone" value={form.phone} onChange={handleChange} className="input-field" placeholder="+91 98765…" />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1.5">Organization</label>
                <input name="organization" value={form.organization} onChange={handleChange} className="input-field" placeholder="Optional" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Your location / area</label>
              <input name="address" value={form.location.address} onChange={handleChange} className="input-field" placeholder="e.g. Banjara Hills, Hyderabad" />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-stone-500 mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-green-600 font-medium hover:text-green-700">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
