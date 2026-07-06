'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { 
  Building2, Mail, Phone, Plus, Trash2, MapPin, 
  Bed, Bath, ShieldAlert, Sparkles, ClipboardList, 
  Send, User, FileText, ChevronRight, Pencil 
} from 'lucide-react';

export default function Dashboard() {
  const router = useRouter();
  const { user, loading } = useAuth();

  // Owners States
  const [listings, setListings] = useState<any[]>([]);
  const [inquiriesReceived, setInquiriesReceived] = useState<any[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // New listing form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [propertyType, setPropertyType] = useState('Apartment');
  const [bedrooms, setBedrooms] = useState('2');
  const [bathrooms, setBathrooms] = useState('2');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('');
  const [location, setLocation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  
  // Edit listing form state
  const [editingProperty, setEditingProperty] = useState<any | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editPropertyType, setEditPropertyType] = useState('Apartment');
  const [editBedrooms, setEditBedrooms] = useState('2');
  const [editBathrooms, setEditBathrooms] = useState('2');
  const [editArea, setEditArea] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');

  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Buyers States
  const [inquiriesSent, setInquiriesSent] = useState<any[]>([]);

  // Page level loading state
  const [fetchingData, setFetchingData] = useState(true);

  // Load dashboard data based on role
  const loadDashboardData = async () => {
    if (!user) return;
    setFetchingData(true);
    try {
      if (user.role === 'owner') {
        // Fetch owner properties
        const propsData = await api.properties.list({ ownerId: user.id });
        if (propsData && propsData.properties) {
          setListings(propsData.properties);
        }
        // Fetch inquiries received
        const inqs = await api.inquiries.received();
        setInquiriesReceived(inqs || []);
      } else {
        // Fetch inquiries sent by buyer
        const inqs = await api.inquiries.sent();
        setInquiriesSent(inqs || []);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setFetchingData(false);
    }
  };

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user) {
      loadDashboardData();
    }
  }, [user, loading]);

  const handleCreateProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!title || !description || !price || !area || !city || !location) {
      setFormError('Please fill in all required fields.');
      return;
    }

    // Default sample image if none provided
    const imageList = imageUrl 
      ? [imageUrl] 
      : ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'];

    setFormSubmitting(true);
    try {
      await api.properties.create({
        title,
        description,
        price: parseFloat(price),
        propertyType,
        bedrooms: parseInt(bedrooms, 10),
        bathrooms: parseInt(bathrooms, 10),
        area: parseInt(area, 10),
        city,
        location,
        images: imageList
      });

      setFormSuccess('Property listing published successfully!');
      
      // Reset form fields
      setTitle('');
      setDescription('');
      setPrice('');
      setArea('');
      setCity('');
      setLocation('');
      setImageUrl('');
      setShowAddForm(false);
      
      // Reload listing lists
      loadDashboardData();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create listing. Please try again.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const [propertyToDelete, setPropertyToDelete] = useState<any | null>(null);

  const confirmDelete = async () => {
    if (!propertyToDelete) return;
    try {
      await api.properties.delete(propertyToDelete.id);
      setPropertyToDelete(null);
      loadDashboardData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete listing.');
    }
  };

  const handleEditClick = (prop: any) => {
    setEditingProperty(prop);
    setEditTitle(prop.title || '');
    setEditDescription(prop.description || '');
    setEditPrice(String(prop.price || ''));
    setEditPropertyType(prop.propertyType || 'Apartment');
    setEditBedrooms(String(prop.bedrooms || '2'));
    setEditBathrooms(String(prop.bathrooms || '2'));
    setEditArea(String(prop.area || ''));
    setEditCity(prop.city || '');
    setEditLocation(prop.location || '');
    setEditImageUrl(prop.images && prop.images.length > 0 ? prop.images[0] : '');
    
    // Clear alerts and hide add form
    setFormError('');
    setFormSuccess('');
    setShowAddForm(false);
  };

  const handleUpdateProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!editingProperty) return;

    if (!editTitle || !editDescription || !editPrice || !editArea || !editCity || !editLocation) {
      setFormError('Please fill in all required fields.');
      return;
    }

    const imageList = editImageUrl 
      ? [editImageUrl] 
      : ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'];

    setFormSubmitting(true);
    try {
      await api.properties.update(editingProperty.id, {
        title: editTitle,
        description: editDescription,
        price: parseFloat(editPrice),
        propertyType: editPropertyType,
        bedrooms: parseInt(editBedrooms, 10),
        bathrooms: parseInt(editBathrooms, 10),
        area: parseInt(editArea, 10),
        city: editCity,
        location: editLocation,
        images: imageList
      });

      setFormSuccess('Property listing updated successfully!');
      setEditingProperty(null);
      loadDashboardData();
    } catch (err: any) {
      setFormError(err.message || 'Failed to update listing. Please try again.');
    } finally {
      setFormSubmitting(false);
    }
  };

  if (loading || (!user && fetchingData)) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-500 animate-pulse">
        Initializing user session dashboard...
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header Profile Dashboard banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        {/* Glow */}
        <div className="absolute right-0 top-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-indigo-300 text-xs font-bold uppercase tracking-wider">
            <User className="w-3.5 h-3.5" />
            Account Dashboard
          </div>
          <h1 className="text-3xl font-extrabold">{user.name}</h1>
          <p className="text-slate-350 text-sm">{user.email} &bull; Access Role: <span className="uppercase text-indigo-400 font-bold">{user.role}</span></p>
        </div>

        {user.role === 'owner' && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition-all hover:scale-[1.02] shadow-lg shadow-indigo-600/25 duration-200 z-10"
          >
            <Plus className="w-4.5 h-4.5" />
            {showAddForm ? 'View My Listings' : 'Post New Listing'}
          </button>
        )}
      </div>

      {fetchingData ? (
        <div className="text-center py-10 text-slate-500 animate-pulse">
          Loading listings and inquiries data...
        </div>
      ) : user.role === 'owner' ? (
        /* =========================================================
           OWNER DASHBOARD
           ========================================================= */
        <div className="space-y-10">
          {showAddForm ? (
            /* CREATE LISTING FORM */
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl shadow-sm space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex justify-between items-center">
                <h2 className="font-extrabold text-2xl">Publish a New Property</h2>
                <button 
                  onClick={() => setShowAddForm(false)}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Cancel
                </button>
              </div>

              {formError && (
                <div className="flex items-center gap-2 p-3 text-sm text-rose-600 bg-rose-50 dark:bg-rose-950/30 rounded-xl border border-rose-100 dark:border-rose-900">
                  <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleCreateProperty} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Title */}
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Listing Title*</label>
                  <input
                    type="text"
                    placeholder="e.g. Modern 3 BHK Apartment in Prime Location"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
                    required
                  />
                </div>

                {/* Description */}
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Detailed Description*</label>
                  <textarea
                    rows={4}
                    placeholder="Provide full description of the property, highlights, local areas..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all resize-none"
                    required
                  />
                </div>

                {/* Price */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Price (in INR)*</label>
                  <input
                    type="number"
                    placeholder="e.g. 7500000"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
                    required
                  />
                </div>

                {/* Area */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Super Builtup Area (Sq.Ft)*</label>
                  <input
                    type="number"
                    placeholder="e.g. 1400"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
                    required
                  />
                </div>

                {/* Property Type */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Property Type</label>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all cursor-pointer"
                  >
                    <option value="Apartment">Apartment</option>
                    <option value="House">House</option>
                    <option value="Villa">Villa</option>
                    <option value="Plot">Plot</option>
                  </select>
                </div>

                {/* Bedrooms */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Bedrooms</label>
                  <select
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all cursor-pointer"
                  >
                    <option value="0">0 (Plot/Commercial)</option>
                    <option value="1">1 BHK</option>
                    <option value="2">2 BHK</option>
                    <option value="3">3 BHK</option>
                    <option value="4">4 BHK</option>
                    <option value="5">5 BHK</option>
                  </select>
                </div>

                {/* Bathrooms */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Bathrooms</label>
                  <select
                    value={bathrooms}
                    onChange={(e) => setBathrooms(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all cursor-pointer"
                  >
                    <option value="0">0</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                  </select>
                </div>

                {/* City */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">City*</label>
                  <input
                    type="text"
                    placeholder="e.g. Bangalore"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
                    required
                  />
                </div>

                {/* Full Location */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Locality Address*</label>
                  <input
                    type="text"
                    placeholder="e.g. Indiranagar, 100 Feet Road"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
                    required
                  />
                </div>

                {/* Image URL */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Image URL (Optional)</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
                  />
                </div>

                {/* Submit Form */}
                <div className="md:col-span-2 pt-4 flex gap-4">
                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm transition-colors"
                  >
                    {formSubmitting ? 'Publishing...' : 'Publish Property'}
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-6 py-2.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl text-sm transition-colors text-slate-600 dark:text-slate-350"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : editingProperty ? (
            /* EDIT LISTING FORM */
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl shadow-sm space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex justify-between items-center">
                <h2 className="font-extrabold text-2xl">Edit Property Listing</h2>
                <button 
                  onClick={() => setEditingProperty(null)}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Cancel
                </button>
              </div>

              {formError && (
                <div className="flex items-center gap-2 p-3 text-sm text-rose-600 bg-rose-50 dark:bg-rose-950/30 rounded-xl border border-rose-100 dark:border-rose-900">
                  <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-center gap-2 p-3 text-sm text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-100 dark:border-emerald-900">
                  <Sparkles className="w-4 h-4 flex-shrink-0 text-emerald-500" />
                  <span>{formSuccess}</span>
                </div>
              )}

              <form onSubmit={handleUpdateProperty} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Title */}
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Listing Title*</label>
                  <input
                    type="text"
                    placeholder="e.g. Modern 3 BHK Apartment in Prime Location"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
                    required
                  />
                </div>

                {/* Description */}
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Detailed Description*</label>
                  <textarea
                    rows={4}
                    placeholder="Provide full description of the property, highlights, local areas..."
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all resize-none"
                    required
                  />
                </div>

                {/* Price */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Price (in INR)*</label>
                  <input
                    type="number"
                    placeholder="e.g. 7500000"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
                    required
                  />
                </div>

                {/* Area */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Super Builtup Area (Sq.Ft)*</label>
                  <input
                    type="number"
                    placeholder="e.g. 1400"
                    value={editArea}
                    onChange={(e) => setEditArea(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
                    required
                  />
                </div>

                {/* Property Type */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Property Type</label>
                  <select
                    value={editPropertyType}
                    onChange={(e) => setEditPropertyType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all cursor-pointer"
                  >
                    <option value="Apartment">Apartment</option>
                    <option value="House">House</option>
                    <option value="Villa">Villa</option>
                    <option value="Plot">Plot</option>
                  </select>
                </div>

                {/* Bedrooms */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Bedrooms</label>
                  <select
                    value={editBedrooms}
                    onChange={(e) => setEditBedrooms(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all cursor-pointer"
                  >
                    <option value="0">0 (Plot/Commercial)</option>
                    <option value="1">1 BHK</option>
                    <option value="2">2 BHK</option>
                    <option value="3">3 BHK</option>
                    <option value="4">4 BHK</option>
                    <option value="5">5 BHK</option>
                  </select>
                </div>

                {/* Bathrooms */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Bathrooms</label>
                  <select
                    value={editBathrooms}
                    onChange={(e) => setEditBathrooms(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all cursor-pointer"
                  >
                    <option value="0">0</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                  </select>
                </div>

                {/* City */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">City*</label>
                  <input
                    type="text"
                    placeholder="e.g. Bangalore"
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
                    required
                  />
                </div>

                {/* Full Locality Address */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Locality Address*</label>
                  <input
                    type="text"
                    placeholder="e.g. Indiranagar, 100 Feet Road"
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
                    required
                  />
                </div>

                {/* Image URL */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Image URL (Optional)</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={editImageUrl}
                    onChange={(e) => setEditImageUrl(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
                  />
                </div>

                {/* Submit Form */}
                <div className="md:col-span-2 pt-4 flex gap-4">
                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm transition-colors"
                  >
                    {formSubmitting ? 'Saving Changes...' : 'Save Changes'}
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setEditingProperty(null)}
                    className="px-6 py-2.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl text-sm transition-colors text-slate-600 dark:text-slate-350"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* OWNER DASHBOARD CONTENT (LISTINGS & INQUIRIES) */
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              {/* 1. MY ACTIVE LISTINGS */}
              <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                  <Building2 className="w-5 h-5 text-indigo-500" />
                  <h2 className="font-extrabold text-xl">My Published Listings</h2>
                </div>

                {listings.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {listings.map((prop) => (
                      <div 
                        key={prop.id} 
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:shadow-md transition-shadow flex flex-col justify-between h-[360px]"
                      >
                        <div>
                          <div className="h-36 bg-slate-100 relative">
                            <img
                              src={prop.images && prop.images.length > 0 ? prop.images[0] : 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'}
                              alt={prop.title}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute top-3 right-3 flex gap-2">
                              <button
                                onClick={() => handleEditClick(prop)}
                                className="p-2 bg-slate-50/90 dark:bg-slate-900/90 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl shadow border border-slate-200/50 dark:border-slate-800 transition-colors"
                                title="Edit Listing"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setPropertyToDelete(prop)}
                                className="p-2 bg-rose-50/90 dark:bg-rose-900/90 hover:bg-rose-100 dark:hover:bg-rose-950/50 text-rose-600 dark:text-rose-400 rounded-xl shadow border border-rose-100 transition-colors"
                                title="Delete Listing"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <div className="p-4 space-y-1">
                            <div className="flex gap-1 items-center text-[10px] text-slate-400">
                              <MapPin className="w-3.5 h-3.5" />
                              <span>{prop.location}, {prop.city}</span>
                            </div>
                            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 line-clamp-1">{prop.title}</h3>
                            <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">₹{prop.price.toLocaleString('en-IN')}</p>
                          </div>
                        </div>

                        <div className="p-4 pt-0 flex justify-between items-center mt-auto border-t border-slate-50 dark:border-slate-800/50 text-[10px] text-slate-500">
                          <span>{prop.bedrooms} BHK | {prop.area} sqft</span>
                          <Link
                            href={`/properties/${prop.id}`}
                            className="text-indigo-600 hover:underline font-semibold"
                          >
                            View details
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 text-slate-500 bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                    <Building2 className="w-10 h-10 mx-auto text-slate-350 mb-3" />
                    <h3 className="font-bold text-base">No active listings</h3>
                    <p className="text-xs text-slate-400 mt-1">You haven&apos;t published any real-estate listings yet.</p>
                  </div>
                )}
              </div>

              {/* 2. INQUIRIES RECEIVED */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                  <ClipboardList className="w-5 h-5 text-indigo-500" />
                  <h2 className="font-extrabold text-xl">Leads / Inquiries</h2>
                </div>

                {inquiriesReceived.length > 0 ? (
                  <div className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
                    {inquiriesReceived.map((inq) => (
                      <div 
                        key={inq.id} 
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded font-bold uppercase tracking-wider truncate max-w-[150px]">
                            {inq.property?.title || 'Property'}
                          </span>
                          <span className="text-[9px] text-slate-400">
                            {new Date(inq.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">{inq.name}</h4>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                            <Mail className="w-3.5 h-3.5 text-slate-400" />
                            <a href={`mailto:${inq.email}`} className="hover:underline">{inq.email}</a>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            <a href={`tel:${inq.phone}`} className="hover:underline">{inq.phone}</a>
                          </div>
                        </div>

                        <p className="text-xs text-slate-650 dark:text-slate-350 bg-slate-50 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-100 dark:border-slate-850">
                          &ldquo;{inq.message}&rdquo;
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
                    <Mail className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                    <h3 className="font-bold text-sm">No inquiries received</h3>
                    <p className="text-[11px] text-slate-400 mt-1">When buyers contact your listings, leads appear here.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* =========================================================
           BUYER DASHBOARD
           ========================================================= */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* 1. MY SUBMITTED LEADS */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <Send className="w-5 h-5 text-indigo-500" />
              <h2 className="font-extrabold text-xl">My Sent Inquiries</h2>
            </div>

            {inquiriesSent.length > 0 ? (
              <div className="space-y-4">
                {inquiriesSent.map((inq) => (
                  <div 
                    key={inq.id} 
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex gap-2 items-center">
                        <span className="font-bold text-sm text-slate-800 dark:text-slate-100">
                          {inq.property?.title || 'Unknown Property'}
                        </span>
                        <span className="text-[10px] text-slate-450">
                          &bull; {inq.property?.location}, {inq.property?.city}
                        </span>
                      </div>
                      
                      <div className="text-xs text-slate-500 dark:text-slate-400 italic">
                        Message sent: &ldquo;{inq.message}&rdquo;
                      </div>

                      <div className="text-[10px] text-slate-400">
                        Submitted on {new Date(inq.createdAt).toLocaleString()}
                      </div>
                    </div>

                    <Link
                      href={`/properties/${inq.propertyId}`}
                      className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950 font-bold text-xs rounded-xl flex items-center gap-1 transition-colors self-end md:self-auto"
                    >
                      View Property
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 text-slate-500 bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                <Send className="w-10 h-10 mx-auto text-slate-350 mb-3" />
                <h3 className="font-bold text-base">No sent inquiries</h3>
                <p className="text-xs text-slate-400 mt-1">Browse properties and submit inquiry requests to owners.</p>
                <Link
                  href="/properties"
                  className="inline-block mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-colors"
                >
                  Explore Listings
                </Link>
              </div>
            )}
          </div>

          {/* 2. SIDEBAR RECOMMENDATIONS TIPS */}
          <div className="space-y-6 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/50 dark:border-indigo-950/50 p-6 rounded-2xl">
            <h3 className="font-extrabold text-sm uppercase text-indigo-900 dark:text-indigo-400 flex items-center gap-1">
              <Sparkles className="w-4 h-4" />
              Buyer Information
            </h3>
            
            <ul className="space-y-3 text-xs text-indigo-850 dark:text-indigo-300 leading-relaxed">
              <li>
                <strong>Direct Negotiations:</strong> Contacting owners directly saves 1% to 2% in agent brokerage fees.
              </li>
              <li>
                <strong>Spam Policy:</strong> Inquiries are rate-limited to 5 submissions per 10 minutes. You can send 1 inquiry per property per day.
              </li>
              <li>
                <strong>Anti-Scam Tip:</strong> Never transfer funds online before viewing the property and meeting the owner in person.
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {propertyToDelete && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 transition-opacity">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 rounded-2xl shadow-xl max-w-sm w-full space-y-4">
            <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
              <div className="p-2 bg-rose-50 dark:bg-rose-950/30 rounded-xl">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-lg">Delete Listing?</h3>
            </div>
            
            <p className="text-sm text-slate-550 dark:text-slate-400 leading-relaxed">
              Are you sure you want to permanently delete <strong className="text-slate-800 dark:text-slate-100">&ldquo;{propertyToDelete.title}&rdquo;</strong>? This action cannot be undone.
            </p>

            <div className="flex gap-3 pt-2">
              <button
                onClick={confirmDelete}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-sm transition-colors cursor-pointer"
              >
                Delete
              </button>
              <button
                onClick={() => setPropertyToDelete(null)}
                className="flex-1 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl text-sm text-slate-650 dark:text-slate-350 transition-colors font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
