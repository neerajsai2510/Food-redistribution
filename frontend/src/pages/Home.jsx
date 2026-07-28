import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-green-50 border border-green-200 rounded-full px-4 py-1.5 text-sm text-green-700 font-medium mb-8">
          <span className="w-2 h-2 bg-green-500 rounded-full inline-block"></span>
          Zero Hunger Initiative
        </div>
        <h1 className="font-display text-5xl md:text-6xl font-bold text-stone-900 leading-tight mb-6">
          Good food deserves<br />
          <span className="text-green-600">a second chance</span>
        </h1>
        <p className="text-lg text-stone-500 max-w-xl mx-auto leading-relaxed mb-10">
          FoodBridge connects hotels, restaurants, and events with nearby NGOs to redistribute
          surplus food — reducing waste while fighting hunger.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {user ? (
            <Link to="/dashboard" className="btn-primary text-base px-8 py-3">Go to dashboard</Link>
          ) : (
            <>
              <Link to="/register?role=donor" className="btn-primary text-base px-8 py-3">Donate surplus food</Link>
              <Link to="/register?role=ngo" className="btn-secondary text-base px-8 py-3">Find food for your NGO</Link>
            </>
          )}
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-y border-stone-100 py-12">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-3 gap-8 text-center">
          <div>
            <p className="font-display text-4xl font-bold text-green-600">1.3B</p>
            <p className="text-stone-500 text-sm mt-1">Tonnes of food wasted globally per year</p>
          </div>
          <div>
            <p className="font-display text-4xl font-bold text-green-600">828M</p>
            <p className="text-stone-500 text-sm mt-1">People go to bed hungry every night</p>
          </div>
          <div>
            <p className="font-display text-4xl font-bold text-green-600">30%</p>
            <p className="text-stone-500 text-sm mt-1">Of all food produced is never eaten</p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="font-display text-3xl font-bold text-stone-900 text-center mb-12">How it works</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { step: '01', title: 'Post surplus food', desc: 'Donors list available food with quantity, type, and expiry time. Takes under 2 minutes.', color: 'bg-green-50 border-green-100', num: 'text-green-600' },
            { step: '02', title: 'NGO accepts', desc: 'Nearby NGOs and volunteers get notified. They claim the listing and arrange pickup.', color: 'bg-blue-50 border-blue-100', num: 'text-blue-600' },
            { step: '03', title: 'Food reaches people', desc: 'Pickup happens, both parties mark it complete. The food reaches those who need it.', color: 'bg-orange-50 border-orange-100', num: 'text-orange-600' },
          ].map(({ step, title, desc, color, num }) => (
            <div key={step} className={`card border p-6 ${color}`}>
              <p className={`font-display text-4xl font-bold mb-4 ${num}`}>{step}</p>
              <h3 className="font-semibold text-stone-800 text-lg mb-2">{title}</h3>
              <p className="text-stone-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-green-600 py-16 text-center">
        <h2 className="font-display text-3xl font-bold text-white mb-4">Ready to make a difference?</h2>
        <p className="text-green-100 mb-8 text-base">Join FoodBridge today. It's free and takes 2 minutes to set up.</p>
        {!user && (
          <Link to="/register" className="bg-white text-green-700 font-semibold px-8 py-3 rounded-xl hover:bg-green-50 transition-colors text-sm inline-block">
            Create free account
          </Link>
        )}
      </section>
    </div>
  );
}
