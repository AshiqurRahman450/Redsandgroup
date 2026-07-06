'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, MapPin, Building, DollarSign, ArrowRight, Sparkles, Shield, Zap, Users } from 'lucide-react';
import { api } from '@/lib/api';

export default function Home() {
  const router = useRouter();
  
  // Search state
  const [city, setCity] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  
  // Featured listings
  const [featured, setFeatured] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const data = await api.properties.list({ limit: 3 });
        if (data && data.properties) {
          setFeatured(data.properties);
        }
      } catch (err) {
        console.error('Error fetching featured listings:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchFeatured();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (city) query.set('city', city);
    if (propertyType) query.set('propertyType', propertyType);
    if (maxPrice) query.set('maxPrice', maxPrice);
    router.push(`/properties?${query.toString()}`);
  };

  return (
    <div className="space-y-16 pb-20">
      {/* 1. Hero Section with Interactive Glass Search */}
      <section className="relative overflow-hidden pt-20 pb-24 md:pt-28 md:pb-36 bg-gradient-to-b from-indigo-950 via-slate-950 to-slate-950 text-white">
        {/* Glow decorative graphics */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] bg-violet-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/15 border border-indigo-500/30 rounded-full text-indigo-300 text-xs font-semibold uppercase tracking-wider animate-pulse">
            <Sparkles className="w-3.5 h-3.5" />
            Direct Owner Listings. Zero Brokerage.
          </div>
          
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-[1.15]">
            Find Your Next <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">Dream Property</span> Without the Broker
          </h1>
          
          <p className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto">
            Discover verified apartments, independent houses, luxury villas, and plots. Contact owners directly with instant inquiries and rate-limit anti-spam protections.
          </p>

          {/* Glass Search Bar */}
          <form 
            onSubmit={handleSearchSubmit} 
            className="max-w-4xl mx-auto backdrop-blur-lg bg-white/10 dark:bg-slate-900/40 p-4 rounded-2xl border border-white/10 shadow-2xl flex flex-col md:flex-row gap-4 items-center"
          >
            {/* City Search */}
            <div className="w-full relative flex items-center">
              <MapPin className="absolute left-3 w-5 h-5 text-indigo-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Enter city (e.g. Bangalore, Mumbai)..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-slate-900/60 pl-10 pr-4 py-3 rounded-xl border border-slate-700/60 focus:outline-none focus:border-indigo-500 text-white placeholder-slate-400 text-sm transition-all"
              />
            </div>

            {/* Property Type Filter */}
            <div className="w-full relative flex items-center">
              <Building className="absolute left-3 w-5 h-5 text-indigo-400 pointer-events-none" />
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full bg-slate-900/60 pl-10 pr-4 py-3 rounded-xl border border-slate-700/60 focus:outline-none focus:border-indigo-500 text-white placeholder-slate-400 text-sm transition-all appearance-none cursor-pointer"
              >
                <option value="" className="bg-slate-950">Select Property Type</option>
                <option value="Apartment" className="bg-slate-950">Apartment</option>
                <option value="House" className="bg-slate-950">House</option>
                <option value="Villa" className="bg-slate-950">Villa</option>
                <option value="Plot" className="bg-slate-950">Plot</option>
              </select>
            </div>

            {/* Max Budget Filter */}
            <div className="w-full relative flex items-center">
              <DollarSign className="absolute left-3 w-5 h-5 text-indigo-400 pointer-events-none" />
              <input
                type="number"
                placeholder="Max Budget (e.g. 10000000)"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full bg-slate-900/60 pl-10 pr-4 py-3 rounded-xl border border-slate-700/60 focus:outline-none focus:border-indigo-500 text-white placeholder-slate-400 text-sm transition-all"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white font-semibold rounded-xl text-sm transition-all flex items-center justify-center gap-2 hover:scale-[1.02] shadow-lg shadow-indigo-500/20 duration-200"
            >
              <Search className="w-4 h-4" />
              Search
            </button>
          </form>
        </div>
      </section>

      {/* 2. Platform Value Propositions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-10">
          <h2 className="text-3xl font-bold tracking-tight">Why Choose Redsand Properties?</h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            A production-ready platform designed for direct, broker-free negotiations at extreme scale.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 hover:shadow-xl transition-all duration-200 space-y-4">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl text-indigo-600 dark:text-indigo-400 w-fit">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg">Anti-Spam Verification</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              IP-based rate limiting, honeypot inputs, and daily inquiry limits prevent spam leads and bots from contacting sellers.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 hover:shadow-xl transition-all duration-200 space-y-4">
            <div className="p-3 bg-violet-50 dark:bg-violet-950/50 rounded-xl text-violet-600 dark:text-violet-400 w-fit">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg">High Scalability (50,000+ Records)</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Multi-column index scans and selective data loading ensure listing retrieval queries run in milliseconds.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 hover:shadow-xl transition-all duration-200 space-y-4">
            <div className="p-3 bg-fuchsia-50 dark:bg-fuchsia-950/50 rounded-xl text-fuchsia-600 dark:text-fuchsia-400 w-fit">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg">Direct Owner Relations</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Directly submit inquiry forms to verified owners. Receive notification links inside your private buyer dashboard.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Featured / Recent Listings Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Recent Featured Listings</h2>
            <p className="text-slate-500 dark:text-slate-400">Verified and updated in real time</p>
          </div>
          <Link 
            href="/properties" 
            className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
          >
            View all listings
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl overflow-hidden h-96 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featured.length > 0 ? (
              featured.map((prop) => (
                <div 
                  key={prop.id} 
                  className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col h-[420px]"
                >
                  {/* Property Image */}
                  <div className="relative h-48 bg-slate-100 overflow-hidden">
                    <img
                      src={prop.images && prop.images[0] ? prop.images[0] : 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'}
                      alt={prop.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 bg-white/95 dark:bg-slate-900/95 text-indigo-600 dark:text-indigo-400 text-xs font-bold px-2.5 py-1 rounded-lg border border-slate-200/30">
                      {prop.propertyType}
                    </div>
                    <div className="absolute bottom-3 right-3 bg-slate-950/80 backdrop-blur-sm text-white text-sm font-bold px-3 py-1 rounded-lg">
                      ₹{(prop.price / 100000).toLocaleString('en-IN')} L
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-5 flex-grow flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{prop.location}, {prop.city}</span>
                      </div>
                      <h3 className="font-bold text-lg line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {prop.title}
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">
                        {prop.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs font-medium text-slate-600 dark:text-slate-400">
                      <div className="flex gap-4">
                        <span>{prop.bedrooms} Bedrooms</span>
                        <span>{prop.bathrooms} Baths</span>
                        <span>{prop.area} sqft</span>
                      </div>
                      
                      <Link 
                        href={`/properties/${prop.id}`}
                        className="p-1.5 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg transition-colors"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-3 text-center py-12 text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800">
                No featured properties available. Start the backend server and ensure seeding is run.
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
