import { Link } from 'react-router-dom';

const FEATURES = [
  {
    icon: '✅',
    title: 'Verified Publishers',
    desc: 'Every seller is vetted. Browse only high-quality, trusted websites with real domain metrics.',
  },
  {
    icon: '🔒',
    title: 'Secure Transactions',
    desc: 'Payments and orders are managed through our platform — no direct dealings, no risk.',
  },
  {
    icon: '⚡',
    title: 'Simple Workflow',
    desc: 'Place an order, our admin approves it, the seller delivers. Easy three-step process.',
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight mb-4">
            Buy &amp; Sell Guest Posts
          </h1>
          <p className="text-lg sm:text-xl text-blue-100 mb-8 max-w-xl mx-auto">
            Connect with verified website owners to publish high-quality guest
            posts and grow your online presence.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              to="/marketplace"
              className="px-6 py-3 rounded-xl bg-white text-blue-700 font-semibold hover:bg-blue-50 transition-colors shadow"
            >
              Browse Marketplace
            </Link>
            <Link
              to="/register"
              className="px-6 py-3 rounded-xl bg-indigo-500 text-white font-semibold border border-indigo-400 hover:bg-indigo-600 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="bg-blue-50 py-6 px-4">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-6 text-center">
          <div>
            <p className="text-2xl font-extrabold text-blue-700">500+</p>
            <p className="text-sm text-gray-500">Listings</p>
          </div>
          <div>
            <p className="text-2xl font-extrabold text-blue-700">1,200+</p>
            <p className="text-sm text-gray-500">Orders Completed</p>
          </div>
          <div>
            <p className="text-2xl font-extrabold text-blue-700">300+</p>
            <p className="text-sm text-gray-500">Happy Buyers</p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 mb-12">
            Why choose Marketplace?
          </h2>
          <div className="grid sm:grid-cols-3 gap-8">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col items-center text-center gap-3 hover:shadow-md transition-shadow"
              >
                <span className="text-4xl">{f.icon}</span>
                <h3 className="text-lg font-semibold text-gray-900">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA banner */}
      <section className="bg-gray-900 text-white py-14 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">
            Ready to boost your SEO?
          </h2>
          <p className="text-gray-400 mb-6">
            Join thousands of marketers and publishers on our platform.
          </p>
          <Link
            to="/register"
            className="inline-block px-8 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
          >
            Create Free Account
          </Link>
        </div>
      </section>
    </div>
  );
}
