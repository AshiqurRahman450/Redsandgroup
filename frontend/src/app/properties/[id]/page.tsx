import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MapPin, Building, Ruler, BedDouble, Bath, IndianRupee, PhoneCall, ArrowLeft, ArrowRight } from 'lucide-react';
import InquiryForm from './InquiryForm';

interface PageProps {
  params: Promise<{ id: string }>;
}

// 1. Dynamic SEO Metadata Generation
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  
  try {
    const res = await fetch(`http://localhost:5000/api/properties/${id}`, { cache: 'no-store' });
    if (!res.ok) {
      return { title: 'Property Not Found | Redsand Properties' };
    }
    const prop = await res.json();
    
    const displayPrice = prop.price >= 10000000 
      ? `₹${(prop.price / 10000000).toFixed(2)} Cr` 
      : `₹${(prop.price / 100000).toFixed(2)} L`;

    return {
      title: `${prop.title} - ${displayPrice} in ${prop.city} | Redsand`,
      description: `${prop.propertyType} for sale: ${prop.bedrooms} BHK, ${prop.area} Sq.Ft located at ${prop.location}, ${prop.city}. Click to view details and contact owner directly without brokers.`,
      openGraph: {
        title: `${prop.title} | Redsand Properties`,
        description: prop.description,
        type: 'website',
        url: `http://localhost:3000/properties/${id}`,
        images: prop.images && prop.images.length > 0 ? [{ url: prop.images[0] }] : []
      }
    };
  } catch (error) {
    return {
      title: 'Property Details | Redsand Properties',
      description: 'View property details and contact owners directly.'
    };
  }
}

// 2. Server Component Implementation
export default async function PropertyDetailPage({ params }: PageProps) {
  const { id } = await params;

  let property: any = null;
  let similarProperties: any[] = [];

  try {
    // Fetch property details
    const res = await fetch(`http://localhost:5000/api/properties/${id}`, { cache: 'no-store' });
    if (res.ok) {
      property = await res.json();
    }

    // Fetch similar property recommendations
    const similarRes = await fetch(`http://localhost:5000/api/properties/${id}/similar`, { cache: 'no-store' });
    if (similarRes.ok) {
      similarProperties = await similarRes.json();
    }
  } catch (error) {
    console.error('Error fetching property details in Server Component:', error);
  }

  if (!property) {
    notFound();
  }

  const priceInLakhs = property.price >= 10000000 
    ? `${(property.price / 10000000).toFixed(2)} Crore` 
    : `${(property.price / 100000).toFixed(2)} Lakh`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Back button */}
      <div>
        <Link 
          href="/properties" 
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Listings Search
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* LEFT COLUMN: Property Spec Sheets & Gallery */}
        <div className="lg:col-span-2 space-y-8">
          {/* Images Section */}
          <div className="bg-slate-100 dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200/50 dark:border-slate-800/50 shadow-sm relative h-[450px]">
            <img
              src={property.images && property.images.length > 0 ? property.images[0] : 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'}
              alt={property.title}
              className="w-full h-full object-cover"
            />
            {/* Gallery tags */}
            <div className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-lg">
              {property.propertyType}
            </div>
            <div className="absolute bottom-4 right-4 bg-indigo-600 text-white text-sm font-bold px-4 py-1.5 rounded-xl shadow-lg">
              ₹ {property.price.toLocaleString('en-IN')}
            </div>
          </div>

          {/* Heading Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <MapPin className="w-4 h-4 text-indigo-500" />
              <span>{property.location}, {property.city}</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {property.title}
            </h1>
            <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
              ₹ {priceInLakhs} (Direct from Owner, Zero Brokerage)
            </p>
          </div>

          {/* SPECIFICATIONS GRID */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-250/50 dark:border-slate-800/50 shadow-sm">
            <div className="flex flex-col items-center justify-center p-3 text-center space-y-1">
              <BedDouble className="w-5 h-5 text-indigo-500" />
              <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Bedrooms</span>
              <span className="font-bold text-sm">{property.bedrooms} BHK</span>
            </div>

            <div className="flex flex-col items-center justify-center p-3 text-center space-y-1">
              <Bath className="w-5 h-5 text-indigo-500" />
              <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Bathrooms</span>
              <span className="font-bold text-sm">{property.bathrooms} Baths</span>
            </div>

            <div className="flex flex-col items-center justify-center p-3 text-center space-y-1">
              <Ruler className="w-5 h-5 text-indigo-500" />
              <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Super Area</span>
              <span className="font-bold text-sm">{property.area} Sq.Ft</span>
            </div>

            <div className="flex flex-col items-center justify-center p-3 text-center space-y-1">
              <Building className="w-5 h-5 text-indigo-500" />
              <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Type</span>
              <span className="font-bold text-sm">{property.propertyType}</span>
            </div>
          </div>

          {/* DESCRIPTION */}
          <div className="space-y-3">
            <h2 className="text-xl font-bold tracking-tight">Property Description</h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-350 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm whitespace-pre-line">
              {property.description}
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: Inquiry Form & Owner Details */}
        <div className="space-y-6">
          {/* Owner details card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-bold text-xs uppercase text-slate-400 tracking-wider">Property Owner</h3>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-950/60 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold">
                {property.owner?.name ? property.owner.name.charAt(0) : 'O'}
              </div>
              <div>
                <h4 className="font-bold text-sm">{property.owner?.name || 'Verified Owner'}</h4>
                <p className="text-xs text-slate-550 dark:text-slate-400">{property.owner?.email || 'owner@example.com'}</p>
              </div>
            </div>
          </div>

          {/* Inquiry Form */}
          <InquiryForm propertyId={property.id} />
        </div>
      </div>

      {/* 3. SIMILAR PROPERTIES RECOMMENDATIONS */}
      <section className="space-y-6 pt-10 border-t border-slate-200/50 dark:border-slate-800/50">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Similar Properties Recommended</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Recommendations generated dynamically using price similarity and bedroom matching metrics
          </p>
        </div>

        {similarProperties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-6">
            {similarProperties.map((simProp) => (
              <Link
                href={`/properties/${simProp.id}`}
                key={simProp.id}
                className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl overflow-hidden hover:shadow-md transition-shadow group flex flex-col justify-between h-[280px]"
              >
                <div>
                  <div className="h-28 bg-slate-100 relative overflow-hidden">
                    <img
                      src={simProp.images && simProp.images.length > 0 ? simProp.images[0] : 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'}
                      alt={simProp.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
                    />
                  </div>
                  <div className="p-3 space-y-1">
                    <h4 className="font-bold text-xs line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {simProp.title}
                    </h4>
                    <p className="text-[10px] text-slate-400">{simProp.location}, {simProp.city}</p>
                    <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 pt-1">
                      ₹{simProp.price >= 10000000 
                        ? `${(simProp.price / 10000000).toFixed(1)} Cr` 
                        : `${(simProp.price / 100000).toFixed(1)} L`}
                    </p>
                  </div>
                </div>

                <div className="p-3 pt-0 text-[9px] text-slate-500 border-t border-slate-50 dark:border-slate-800/50 flex justify-between">
                  <span>{simProp.bedrooms} BHK</span>
                  <span>{simProp.area} sqft</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-xs text-slate-500 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
            No matching similar properties available in the area.
          </div>
        )}
      </section>
    </div>
  );
}
