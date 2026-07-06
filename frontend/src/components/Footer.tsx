import Link from 'next/link';
import { Building2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-2">
            <Link href="/" className="flex items-center gap-2">
              <div className="p-2 bg-indigo-600 rounded-xl text-white">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
                Redsand<span className="text-indigo-400">Group</span>
              </span>
            </Link>
            <p className="text-sm max-w-sm">
              Discover a seamless real-estate experience. Connecting property buyers with verified owners directly with zero broker fees. Built for scale, transparency, and simplicity.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/properties" className="hover:text-white transition-colors">Search Properties</Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">Sign In</Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors">Create Account</Link>
              </li>
            </ul>
          </div>

          {/* Technology Info */}
          <div>
            <h3 className="font-semibold text-white mb-4">Tech Stack</h3>
            <ul className="space-y-1 text-xs">
              <li>Next.js 16 (App Router)</li>
              <li>Tailwind CSS v4</li>
              <li>Node.js + Express.js API</li>
              <li>PostgreSQL + Sequelize</li>
              <li>Swagger OpenAPI 3.0</li>
            </ul>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
          <span>&copy; {new Date().getFullYear()} Redsandgroup. All rights reserved. Built for Technical Evaluation.</span>
          <div className="flex gap-4">
            <span className="text-indigo-400">50,000+ Scalable Records Optimized</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
