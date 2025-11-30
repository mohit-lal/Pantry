import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto text-center">
        <div className="mb-8">
          <div className="inline-block p-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-xl mb-6">
            <span className="text-6xl">🍽️</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4 bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
            Welcome to My Pantry
          </h1>
          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
            Keep track of your pantry items, manage quantities, track prices, and never let anything expire again.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto mb-12">
          <Link
            href="/pantry"
            className="group card p-8 text-left hover:scale-105 transition-transform duration-300"
          >
            <div className="text-4xl mb-4">📦</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
              My Pantry
            </h2>
            <p className="text-gray-600">
              View and manage all your pantry items. Track quantities, prices, and expiry dates.
            </p>
            <div className="mt-4 text-blue-600 font-semibold group-hover:translate-x-2 transition-transform inline-flex items-center">
              View Pantry →
            </div>
          </Link>

          <Link
            href="/recipes"
            className="group card p-8 text-left hover:scale-105 transition-transform duration-300"
          >
            <div className="text-4xl mb-4">📝</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
              Recipes
            </h2>
            <p className="text-gray-600">
              Save and organize your favorite recipes. Plan meals with ingredients from your pantry.
            </p>
            <div className="mt-4 text-blue-600 font-semibold group-hover:translate-x-2 transition-transform inline-flex items-center">
              View Recipes →
            </div>
          </Link>
        </div>

        <div className="flex gap-4 justify-center">
          <Link href="/pantry/add-item" className="btn-primary">
            + Add Your First Item
          </Link>
        </div>
      </div>
    </div>
  );
}


