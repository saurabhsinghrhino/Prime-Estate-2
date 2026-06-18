import React, { useState, useEffect } from 'react';
import { Landmark, PlusCircle, Trash, Edit, Check, X, Eye, BarChart3, Mail, Calendar, ListFilter } from 'lucide-react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const OwnerDashboard = () => {
  // Tabs
  const [activeTab, setActiveTab] = useState('listings');

  // Listings / Analytics
  const [myListings, setMyListings] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [visits, setVisits] = useState([]);
  const [selectedPropAnalytics, setSelectedPropAnalytics] = useState(null);
  const [selectedPropId, setSelectedPropId] = useState('');

  const [loading, setLoading] = useState(false);

  // Form States (Add/Edit)
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('villa');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [areaSize, setAreaSize] = useState('');
  const [amenities, setAmenities] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);

  useEffect(() => {
    fetchTabData();
  }, [activeTab]);

  const fetchTabData = async () => {
    setLoading(true);
    setFormError('');
    setFormSuccess(false);
    try {
      if (activeTab === 'listings') {
        const res = await axios.get('/api/properties/my-listings');
        setMyListings(res.data.data);
      } else if (activeTab === 'enquiries') {
        const res = await axios.get('/api/enquiries/owner');
        setEnquiries(res.data.data);
      } else if (activeTab === 'visits') {
        const res = await axios.get('/api/visits/owner');
        setVisits(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleFetchAnalytics = async (propId) => {
    setSelectedPropId(propId);
    try {
      const res = await axios.get(`/api/properties/analytics/${propId}`);
      setSelectedPropAnalytics(res.data.analytics);
    } catch (e) {
      console.error(e);
    }
  };

  const handleImageChange = (e) => {
    setSelectedImages(Array.from(e.target.files));
  };

  const handleOpenAddForm = () => {
    setEditId(null);
    setTitle('');
    setDescription('');
    setPrice('');
    setLocation('');
    setType('villa');
    setBedrooms('');
    setBathrooms('');
    setAreaSize('');
    setAmenities('');
    setSelectedImages([]);
    setShowForm(true);
  };

  const handleOpenEditForm = (prop) => {
    setEditId(prop._id);
    setTitle(prop.title);
    setDescription(prop.description);
    setPrice(prop.price);
    setLocation(prop.location);
    setType(prop.type);
    setBedrooms(prop.bedrooms);
    setBathrooms(prop.bathrooms);
    setAreaSize(prop.areaSize);
    setAmenities(prop.amenities.join(', '));
    setSelectedImages([]);
    setShowForm(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('price', price);
    formData.append('location', location);
    formData.append('type', type);
    formData.append('bedrooms', bedrooms);
    formData.append('bathrooms', bathrooms);
    formData.append('areaSize', areaSize);
    formData.append('amenities', amenities);
    
    selectedImages.forEach((img) => {
      formData.append('images', img);
    });

    try {
      if (editId) {
        await axios.put(`/api/properties/${editId}`, formData);
      } else {
        await axios.post('/api/properties', formData);
      }
      setFormSuccess(true);
      setShowForm(false);
      fetchTabData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Submission failed');
    }
  };

  const handleDeleteListing = async (id) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await axios.delete(`/api/properties/${id}`);
      setMyListings((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateVisitStatus = async (id, status) => {
    try {
      await axios.put(`/api/visits/${id}`, { status });
      setVisits((prev) =>
        prev.map((v) => (v._id === id ? { ...v, status } : v))
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-dark min-h-screen text-white font-sans pt-28 pb-20 px-6 md:px-12">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="border border-dark-border p-6 rounded bg-dark-lighter">
            <span className="text-[10px] text-gray-500 font-bold tracking-widest uppercase block mb-1">PORTFOLIO CONTROL</span>
            <h2 className="font-serif text-lg text-white">Owner Dashboard</h2>
          </div>

          <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
            {[
              { id: 'listings', label: 'My Listings', icon: ListFilter },
              { id: 'enquiries', label: 'Enquiries', icon: Mail },
              { id: 'visits', label: 'Viewing Schedules', icon: Calendar },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => { setActiveTab(t.id); setShowForm(false); }}
                  className={`w-full text-left px-5 py-3.5 rounded text-xs tracking-wider font-semibold font-sans flex items-center gap-3 flex-shrink-0 ${
                    activeTab === t.id && !showForm
                      ? 'bg-gold text-dark'
                      : 'bg-dark-lighter hover:bg-dark-border border border-dark-border text-gray-300'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  {t.label}
                </button>
              );
            })}
            <button
              onClick={handleOpenAddForm}
              className="w-full text-left px-5 py-3.5 rounded text-xs tracking-wider font-semibold font-sans flex items-center gap-3 bg-emerald-950/20 hover:bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 flex-shrink-0"
            >
              <PlusCircle className="h-4.5 w-4.5" />
              Add Residence
            </button>
          </div>
        </aside>

        {/* Contents Area */}
        <main className="lg:col-span-9 glass-panel border border-dark-border p-8 rounded">
          {showForm ? (
            /* Add/Edit Form */
            <div className="space-y-6">
              <h3 className="font-serif text-2xl text-white pb-3 border-b border-dark-border">
                {editId ? 'Edit Residence Specifications' : 'List New Residence'}
              </h3>
              
              {formError && <p className="text-red-400 text-xs">{formError}</p>}

              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-gray-400 tracking-wider block mb-1">TITLE</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Modernist Beverly Hills Villa"
                      className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-white focus:outline-none focus:border-gold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 tracking-wider block mb-1">LOCATION</label>
                    <input
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Los Angeles, CA"
                      className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-white focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-[10px] text-gray-400 tracking-wider block mb-1">PRICE ($)</label>
                    <input
                      type="number"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="e.g. 2450000"
                      className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-white focus:outline-none focus:border-gold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 tracking-wider block mb-1">PROPERTY TYPE</label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-gray-300 focus:outline-none focus:border-gold cursor-pointer"
                    >
                      <option value="villa">Villa</option>
                      <option value="apartment">Apartment</option>
                      <option value="penthouse">Penthouse</option>
                      <option value="townhouse">Townhouse</option>
                      <option value="office">Office</option>
                      <option value="land">Land</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 tracking-wider block mb-1">BEDS</label>
                    <input
                      type="number"
                      required
                      value={bedrooms}
                      onChange={(e) => setBedrooms(e.target.value)}
                      placeholder="4"
                      className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-white focus:outline-none focus:border-gold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 tracking-wider block mb-1">BATHS</label>
                    <input
                      type="number"
                      required
                      value={bathrooms}
                      onChange={(e) => setBathrooms(e.target.value)}
                      placeholder="3.5"
                      className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-white focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-gray-400 tracking-wider block mb-1">AREA SIZE (SQ FT)</label>
                    <input
                      type="number"
                      required
                      value={areaSize}
                      onChange={(e) => setAreaSize(e.target.value)}
                      placeholder="4500"
                      className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-white focus:outline-none focus:border-gold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 tracking-wider block mb-1">AMENITIES (comma-separated)</label>
                    <input
                      type="text"
                      value={amenities}
                      onChange={(e) => setAmenities(e.target.value)}
                      placeholder="Pool, Smart Home, Wine Cellar, Private Deck"
                      className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-white focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-gray-400 tracking-wider block mb-1">DESCRIPTION</label>
                  <textarea
                    required
                    rows={5}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide a luxurious description highlighting structural art elements..."
                    className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-white focus:outline-none focus:border-gold resize-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-gray-400 tracking-wider block mb-1">IMAGES (Multiple Uploads)</label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-gray-300 focus:outline-none focus:border-gold cursor-pointer"
                  />
                  {editId && <span className="text-[10px] text-gray-500 mt-1 block">Leave empty to keep existing images.</span>}
                </div>

                <div className="flex gap-2 pt-4 border-t border-dark-border">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 bg-dark-lighter border border-dark-border text-white text-xs font-bold py-3 rounded tracking-wider"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-gold text-dark hover:bg-gold-light text-xs font-bold py-3 rounded tracking-wider"
                  >
                    {editId ? 'UPDATE RESIDENCE' : 'PUBLISH RESIDENCE'}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Dashboard listings lists, enquiries lists, and schedules lists */
            <div className="space-y-6">
              {activeTab === 'listings' && (
                <div className="space-y-6">
                  <h3 className="font-serif text-2xl text-white pb-3 border-b border-dark-border flex justify-between items-center">
                    <span>Manage Residences</span>
                  </h3>

                  {myListings.length === 0 ? (
                    <div className="text-center py-20 text-xs text-gray-500">You have no published properties. Click "Add Residence" to start.</div>
                  ) : (
                    <div className="space-y-4">
                      {myListings.map((prop) => (
                        <div key={prop._id} className="border border-dark-border rounded bg-dark-card p-5 space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className={`text-[9px] font-bold tracking-widest px-2.5 py-1 rounded uppercase mr-2 ${
                                prop.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : prop.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                              }`}>
                                {prop.status}
                              </span>
                              <Link to={`/properties/${prop._id}`} className="text-sm font-bold text-white hover:text-gold block mt-2">{prop.title}</Link>
                              <span className="text-[10px] text-gray-500 block">{prop.location}</span>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleOpenEditForm(prop)}
                                className="p-2 border border-dark-border hover:border-gold hover:text-gold text-gray-400 rounded transition-colors"
                                aria-label="Edit Listing"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteListing(prop._id)}
                                className="p-2 border border-red-950/40 hover:bg-red-950/20 text-red-400 rounded transition-colors"
                                aria-label="Delete Listing"
                              >
                                <Trash className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          <div className="border-t border-dark-border/40 pt-3 flex flex-wrap gap-4 justify-between items-center">
                            <button
                              onClick={() => handleFetchAnalytics(prop._id)}
                              className="text-[10px] text-gold font-bold flex items-center gap-1 hover:text-white transition-colors"
                            >
                              <BarChart3 className="h-3.5 w-3.5" /> VIEW ANALYTICS
                            </button>

                            {selectedPropId === prop._id && selectedPropAnalytics && (
                              <div className="w-full grid grid-cols-3 gap-2 bg-dark-lighter border border-dark-border p-3.5 rounded text-center text-xs mt-2 font-sans">
                                <div>
                                  <span className="text-[9px] text-gray-500 block">TOTAL VIEWS</span>
                                  <span className="text-white font-bold">{selectedPropAnalytics.views}</span>
                                </div>
                                <div>
                                  <span className="text-[9px] text-gray-500 block">ENQUIRIES</span>
                                  <span className="text-white font-bold">{selectedPropAnalytics.enquiries}</span>
                                </div>
                                <div>
                                  <span className="text-[9px] text-gray-500 block">VISIT REQUESTS</span>
                                  <span className="text-white font-bold">{selectedPropAnalytics.visits}</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'enquiries' && (
                <div className="space-y-6">
                  <h3 className="font-serif text-2xl text-white pb-3 border-b border-dark-border">Inbound Client Enquiries</h3>

                  {enquiries.length === 0 ? (
                    <div className="text-center py-20 text-xs text-gray-500">No client enquiries received yet.</div>
                  ) : (
                    <div className="space-y-4">
                      {enquiries.map((enq) => (
                        <div key={enq._id} className="border border-dark-border rounded bg-dark-card p-5 space-y-3">
                          <div className="flex justify-between items-baseline border-b border-dark-border/40 pb-2">
                            <div>
                              <span className="text-[9px] text-gray-500 block">CLIENT NAME</span>
                              <span className="text-xs font-bold text-white uppercase">{enq.name}</span>
                            </div>
                            <span className="text-[10px] text-gold font-sans font-bold">{enq.property?.title}</span>
                          </div>
                          
                          <p className="text-xs text-gray-400 font-sans leading-relaxed italic">" {enq.message} "</p>
                          
                          <div className="grid grid-cols-2 gap-4 text-[10px] text-gray-500 font-sans border-t border-dark-border/40 pt-2.5">
                            <div>PHONE: <span className="text-gray-300 font-medium">{enq.phone}</span></div>
                            <div>EMAIL: <span className="text-gray-300 font-medium">{enq.email}</span></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'visits' && (
                <div className="space-y-6">
                  <h3 className="font-serif text-2xl text-white pb-3 border-b border-dark-border">Manage Private Viewings</h3>

                  {visits.length === 0 ? (
                    <div className="text-center py-20 text-xs text-gray-500">No scheduled viewing requests on record.</div>
                  ) : (
                    <div className="space-y-4">
                      {visits.map((vis) => (
                        <div key={vis._id} className="border border-dark-border rounded bg-dark-card p-5 space-y-3">
                          <div className="flex justify-between items-start border-b border-dark-border/40 pb-2">
                            <div>
                              <span className="text-[9px] text-gray-500 block">CLIENT</span>
                              <span className="text-xs font-bold text-white uppercase">{vis.customer?.name}</span>
                            </div>
                            <span className="text-[10px] text-gold font-sans font-bold">{vis.property?.title}</span>
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-xs font-sans text-gray-400 py-1">
                            <div>
                              <span className="text-[9px] text-gray-500 block">DATE</span>
                              <span className="text-gray-200 font-medium">{new Date(vis.date).toDateString()}</span>
                            </div>
                            <div>
                              <span className="text-[9px] text-gray-500 block">TIME SLOT</span>
                              <span className="text-gray-200 font-medium">{vis.timeSlot}</span>
                            </div>
                          </div>

                          <div className="flex gap-2 justify-between items-center pt-2.5 border-t border-dark-border/40">
                            <span className={`text-[10px] font-bold uppercase ${
                              vis.status === 'pending' ? 'text-amber-400' : vis.status === 'approved' ? 'text-emerald-400' : 'text-red-400'
                            }`}>
                              STATUS: {vis.status}
                            </span>
                            {vis.status === 'pending' && (
                              <div className="flex gap-1.5">
                                <button
                                  onClick={() => handleUpdateVisitStatus(vis._id, 'approved')}
                                  className="p-1 px-2.5 bg-emerald-950/20 text-emerald-400 border border-emerald-900/40 text-[10px] font-bold rounded flex items-center gap-1"
                                >
                                  <Check className="h-3 w-3" /> APPROVE
                                </button>
                                <button
                                  onClick={() => handleUpdateVisitStatus(vis._id, 'rejected')}
                                  className="p-1 px-2.5 bg-red-950/20 text-red-400 border border-red-900/40 text-[10px] font-bold rounded flex items-center gap-1"
                                >
                                  <X className="h-3 w-3" /> DECLINE
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </main>

      </div>
    </div>
  );
};

export default OwnerDashboard;
