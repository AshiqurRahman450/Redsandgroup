'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Search, MapPin, Building, DollarSign, Filter, ChevronLeft, ChevronRight, SlidersHorizontal, ArrowUpDown } from 'lucide-react';

function SearchResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Search parameters states
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [propertyType, setPropertyType] = useState(searchParams.get('propertyType') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [bedrooms, setBedrooms] = useState(searchParams.get('bedrooms') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'newest');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1', 10));

  // Response listings state
  const [properties, setProperties] = useState<any[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);

  // Sync state with URL params
  useEffect(() => {
    setCity(searchParams.get('city') || '');
    setPropertyType(searchParams.get('propertyType') || '');
    setMinPrice(searchParams.get('minPrice') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
    setBedrooms(searchParams.get('bedrooms') || '');
    setSortBy(searchParams.get('sortBy') || 'newest');
    setPage(parseInt(searchParams.get('page') || '1', 10));
  }, [searchParams]);

  // Fetch properties on params/page change
  useEffect(() => {
    async function loadProperties() {
      setLoading(true);
      try {
        const data = await api.properties.list({
          city,
          propertyType,
          minPrice,
          maxPrice,
          bedrooms,
          sortBy,
          page,
          limit: 9
        });
        
        if (data) {
          setProperties(data.properties || []);
          setTotalItems(data.totalItems || 0);
          setTotalPages(data.totalPages || 1);
        }
      } catch (error) {
        console.error('Error loading properties:', error);
      } finally {
        setLoading(false);
      }
    }
    loadProperties();
  }, [city, propertyType, minPrice, maxPrice, bedrooms, sortBy, page]);

  // Apply filters by pushing to URL
  const applyFilters = (newParams: Record<string, string | number>) => {
    const updatedParams = new URLSearchParams(searchParams.toString());
    
    // Always reset page to 1 when filters change unless paging
    if (!newParams.page) {
      updatedParams.set('page', '1');
    }

    Object.entries(newParams).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        updatedParams.set(key, String(val));
      } else {
        updatedParams.delete(key);
      }
    });

    router.push(`/properties?${updatedParams.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      applyFilters({ page: newPage });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Explore Properties</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Found {totalItems} verified listings in database (Supports 50k+ records)
          </p>
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-slate-400" />
          <select
            value={sortBy}
            onChange={(e) => applyFilters({ sortBy: e.target.value })}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-sm font-medium focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="bedrooms_desc">Bedrooms: High to Low</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* FILTERS SIDEBAR */}
        <aside className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-800/50 p-6 rounded-2xl shadow-sm space-y-6 lg:sticky lg:top-24">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <SlidersHorizontal className="w-4.5 h-4.5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="font-bold text-lg">Filters</h2>
          </div>

          {/* City */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">City</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search city..."
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  applyFilters({ city: e.target.value });
                }}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
              />
            </div>
          </div>

          {/* Property Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Property Type</label>
            <select
              value={propertyType}
              onChange={(e) => {
                setPropertyType(e.target.value);
                applyFilters({ propertyType: e.target.value });
              }}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all cursor-pointer"
            >
              <option value="">All Types</option>
              <option value="Apartment">Apartment</option>
              <option value="House">House</option>
              <option value="Villa">Villa</option>
              <option value="Plot">Plot</option>
            </select>
          </div>

          {/* Bedrooms */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Bedrooms</label>
            <div className="grid grid-cols-5 gap-1.5">
              {['', '1', '2', '3', '4'].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    setBedrooms(num);
                    applyFilters({ bedrooms: num });
                  }}
                  className={`py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                    bedrooms === num
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-350 bg-slate-50/50 dark:bg-slate-950/50'
                  }`}
                >
                  {num === '' ? 'All' : `${num}B`}
                </button>
              ))}
            </div>
          </div>

          {/* Price Budget Ranges */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Price Budget</label>
            <div className="flex gap-2 items-center">
              <input
                type="number"
                placeholder="Min Price"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                onBlur={() => applyFilters({ minPrice })}
                className="w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
              />
              <span className="text-slate-400">-</span>
              <input
                type="number"
                placeholder="Max Price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                onBlur={() => applyFilters({ maxPrice })}
                className="w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
              />
            </div>
          </div>

          {/* Clear Filters */}
          <button
            onClick={() => {
              setCity('');
              setPropertyType('');
              setMinPrice('');
              setMaxPrice('');
              setBedrooms('');
              setSortBy('newest');
              router.push('/properties');
            }}
            className="w-full py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950 text-slate-600 dark:text-slate-300 font-semibold rounded-xl text-xs transition-colors"
          >
            Clear All Filters
          </button>
        </aside>

        {/* PROPERTY LISTINGS GRID */}
        <div className="lg:col-span-3 space-y-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl overflow-hidden h-[380px] animate-pulse" />
              ))}
            </div>
          ) : properties.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {properties.map((prop) => (
                  <Link
                    href={`/properties/${prop.id}`}
                    key={prop.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 group flex flex-col justify-between h-[385px]"
                  >
                    <div>
                      {/* Image */}
                      <div className="relative h-40 bg-slate-100 overflow-hidden">
                        <img
                          src={prop.images && prop.images[0] ? prop.images[0] : 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'}
                          alt={prop.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                        <div className="absolute top-2.5 left-2.5 bg-white/95 dark:bg-slate-900/95 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold px-2 py-0.5 rounded border border-slate-200/20">
                          {prop.propertyType}
                        </div>
                        <div className="absolute bottom-2.5 right-2.5 bg-slate-950/85 backdrop-blur-sm text-white text-xs font-bold px-2 py-0.5 rounded">
                          ₹{prop.price >= 10000000 
                            ? `${(prop.price / 10000000).toFixed(2)} Cr` 
                            : `${(prop.price / 100000).toFixed(2)} L`}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4 space-y-1">
                        <div className="flex items-center gap-1 text-[10px] text-slate-400">
                          <MapPin className="w-3 h-3 text-slate-450" />
                          <span className="truncate">{prop.location}, {prop.city}</span>
                        </div>
                        <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {prop.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                          {prop.description}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 mt-auto">
                      <span>{prop.bedrooms} Bed | {prop.bathrooms} Bath</span>
                      <span>{prop.area} Sq.Ft</span>
                    </div>
                  </Link>
                ))}
              </div>

              {/* PAGINATION CONTROLS */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 pt-4 border-t border-slate-200/50 dark:border-slate-800/50">
                  <button
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                    className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 disabled:opacity-50 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-semibold text-slate-650 dark:text-slate-350">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === totalPages}
                    className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 disabled:opacity-50 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20 text-slate-550 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-250 dark:border-slate-800">
              <SlidersHorizontal className="w-8 h-8 mx-auto text-slate-350 mb-3" />
              <h3 className="font-bold text-base">No listings found</h3>
              <p className="text-xs text-slate-400 mt-1">Try widening your search terms or adjusting budget filters.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SearchResults() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-500 animate-pulse">
        Loading listings directory...
      </div>
    }>
      <SearchResultsContent />
    </Suspense>
  );
}
