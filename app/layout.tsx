import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'My Pantry App',
  description: 'Track your pantry items and recipes',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <nav className="bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg sticky top-0 z-50">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between h-16">
              <Link href="/" className="flex items-center space-x-2 group">
                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="text-blue-600 font-bold text-xl">🍽️</span>
                </div>
                <span className="text-white font-bold text-xl">My Pantry</span>
              </Link>
              <div className="flex items-center space-x-6">
                <Link
                  href="/pantry"
                  className="text-white hover:text-blue-100 font-medium transition-colors duration-200 px-3 py-2 rounded-lg hover:bg-white/10"
                >
                  Pantry
                </Link>
                <Link
                  href="/budgets"
                  className="text-white hover:text-blue-100 font-medium transition-colors duration-200 px-3 py-2 rounded-lg hover:bg-white/10"
                >
                  Budgets
                </Link>
                <Link
                  href="/recipes"
                  className="text-white hover:text-blue-100 font-medium transition-colors duration-200 px-3 py-2 rounded-lg hover:bg-white/10"
                >
                  Recipes
                </Link>
              </div>
            </div>
          </div>
        </nav>
        <main className="min-h-screen">{children}</main>
        <footer className="bg-gray-800 text-gray-300 py-8 mt-16">
          <div className="container mx-auto px-4 text-center">
            <p className="text-sm">© 2024 My Pantry App. Track your pantry with ease.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}


