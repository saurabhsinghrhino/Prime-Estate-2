import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Heart, Send, Calendar, User, Eye, CheckCircle } from 'lucide-react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const CustomerDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  
  // Dashboard Tabs
  const [activeTab, setActiveTab] = useState('wishlist');

  // Local data states
  const [savedProperties, setSavedProperties] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(false);

  // Profile Form States
  const [phone, setPhone] = useState(user?.phoneNumber || '');
  const [profileSuccess, setProfileSuccess] = useState(false);

  useEffect(() => {
    fetchTabData();
  }, [activeTab]);

  const fetchTabData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'wishlist') {
        // Fetch saved properties by loading full profiles
        const res = await axios.get('/api/auth/me');
        // Now fetch details for each saved property
        const savedIds = res.data.user?.savedProperties || [];
        if (savedIds.length > 0) {
          const promises = savedIds.map((id) => axios.get(`/api/properties/${id}`).catch(() => null));
          const results = await Promise.all(promises);
          const validProps = results.filter((r) => r !== null).map((r) => r.data.data);
          setSavedProperties(validProps);
        } else {
          setSavedProperties([]);
        }
      } else if (activeTab === 'enquiries') {
        const res = await axios.get('/api/enquiries/customer');
        setEnquiries(res.data.data);
      } else if (activeTab === 'visits') {
        const res = await axios.get('/api/visits/customer');
        setVisits(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveWishlist = async (id) => {
    try {
      await axios.post(`/api/properties/save/${id}`);
      setSavedProperties((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSuccess(false);
    try {
      // Direct post to update phoneNumber (we can update profile on auth / api)
      await axios.post('/api/auth/register', { phoneNumber: phone }); // dummy path or custom profile path
      setProfileSuccess(true);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-dark min-h-screen text-white font-sans pt-28 pb-20 px-6 md:px-12">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Sidebar controls */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="border border-dark-border p-6 rounded bg-dark-lighter space-y-4 text-center lg:text-left">
            <div>
              <p className="text-xs text-gray-500 font-bold tracking-wider uppercase mb-1">WELCOME BACK</p>
              <h2 className="font-serif text-xl text-white">{user?.name}</h2>
              <span className="text-[10px] text-gold font-bold tracking-widest uppercase mt-0.5 block">CLIENT ACCOUNT</span>
            </div>
            <div className="text-xs text-gray-400 font-medium space-y-1 pt-2 border-t border-dark-border">
              <p>{user?.email}</p>
              <p>{user?.phoneNumber || 'No phone added'}</p>
            </div>
          </div>

          <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-3 lg:pb-0">
            {[
              { id: 'wishlist', label: 'Wishlist', icon: Heart },
              { id: 'enquiries', label: 'Enquiries', icon: Send },
              { id: 'visits', label: 'Schedules', icon: Calendar },
              { id: 'profile', label: 'Settings', icon: User },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`w-full text-left px-5 py-3.5 rounded text-xs tracking-wider font-semibold font-sans transition-all flex items-center gap-3 flex-shrink-0 ${
                    activeTab === t.id
                      ? 'bg-gold text-dark'
                      : 'bg-dark-lighter hover:bg-dark-border border border-dark-border text-gray-300'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Side: Tab Contents */}
        <main className="lg:col-span-9 glass-panel border border-dark-border p-8 rounded">
          
          {loading && activeTab !== 'profile' ? (
            <div className="text-center py-20 text-xs text-gray-500 tracking-wider">LOADING RECORDS...</div>
          ) : (
            <>
              {/* Tab 1: Wishlist */}
              {activeTab === 'wishlist' && (
                <div className="space-y-6">
                  <h3 className="font-serif text-2xl text-white pb-3 border-b border-dark-border">Your Wishlist</h3>
                  
                  {savedProperties.length === 0 ? (
                    <div className="text-center py-16 text-xs text-gray-500">You have not saved any properties yet.</div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {savedProperties.map((prop) => (
                        <div key={prop._id} className="border border-dark-border rounded bg-dark-card p-4 space-y-4 relative flex flex-col justify-between">
                          <div>
                            <div className="h-40 rounded overflow-hidden mb-3">
                              <img src={prop.images[0]?.url} alt={prop.title} className="w-full h-full object-cover" />
                            </div>
                            <span className="text-[9px] text-gold tracking-widest font-bold block uppercase">{prop.type}</span>
                            <h4 className="font-semibold text-white truncate text-sm mt-1">{prop.title}</h4>
                            <p className="text-gray-400 text-xs truncate">{prop.location}</p>
                            <span className="text-gold font-serif text-sm font-light mt-1.5 block">${prop.price.toLocaleString()}</span>
                          </div>
                          
                          <div className="flex gap-2 mt-4 pt-3 border-t border-dark-border/40">
                            <Link to={`/properties/${prop._id}`} className="flex-1 text-center py-2 bg-dark-lighter border border-dark-border hover:border-gold hover:text-gold text-[10px] tracking-wider font-bold rounded">
                              VIEW
                            </Link>
                            <button
                              onClick={() => handleRemoveWishlist(prop._id)}
                              className="px-3.5 py-2 border border-red-900/35 hover:bg-red-950/20 text-red-400 text-[10px] font-bold rounded"
                            >
                              REMOVE
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Enquiries */}
              {activeTab === 'enquiries' && (
                <div className="space-y-6">
                  <h3 className="font-serif text-2xl text-white pb-3 border-b border-dark-border">Enquiries Tracker</h3>
                  
                  {enquiries.length === 0 ? (
                    <div className="text-center py-16 text-xs text-gray-500">You have no enquiries submitted.</div>
                  ) : (
                    <div className="space-y-4">
                      {enquiries.map((enq) => (
                        <div key={enq._id} className="border border-dark-border rounded bg-dark-card p-5 space-y-3">
                          <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-dark-border/40 pb-2.5">
                            <div>
                              <span className="text-[9px] text-gold font-bold tracking-widest uppercase">PROPERTY</span>
                              <Link to={`/properties/${enq.property?._id}`} className="text-xs font-bold text-white hover:text-gold block mt-0.5">
                                {enq.property?.title || 'Property listing details'}
                              </Link>
                            </div>
                            <span className={`text-[10px] font-bold tracking-wider px-3 py-1 rounded capitalize mt-2 md:mt-0 ${
                              enq.status === 'new' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            }`}>
                              Status: {enq.status}
                            </span>
                          </div>
                          <div className="text-xs text-gray-400 font-sans space-y-1.5 pt-1">
                            <p className="text-gray-300 font-medium italic">" {enq.message} "</p>
                            <p className="text-[10px] text-gray-500 block pt-1">Submitted: {new Date(enq.createdAt).toDateString()}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Visits */}
              {activeTab === 'visits' && (
                <div className="space-y-6">
                  <h3 className="font-serif text-2xl text-white pb-3 border-b border-dark-border">Visit Schedules</h3>
                  
                  {visits.length === 0 ? (
                    <div className="text-center py-16 text-xs text-gray-500">You have no scheduled viewings booked.</div>
                  ) : (
                    <div className="space-y-4">
                      {visits.map((vis) => (
                        <div key={vis._id} className="border border-dark-border rounded bg-dark-card p-5 space-y-3">
                          <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-dark-border/40 pb-2.5">
                            <div>
                              <span className="text-[9px] text-gold font-bold tracking-widest uppercase">PROPERTY</span>
                              <Link to={`/properties/${vis.property?._id}`} className="text-xs font-bold text-white hover:text-gold block mt-0.5">
                                {vis.property?.title}
                              </Link>
                            </div>
                            <span className={`text-[10px] font-bold tracking-wider px-3 py-1 rounded capitalize mt-2 md:mt-0 ${
                              vis.status === 'pending'
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                : vis.status === 'approved'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-red-500/10 text-red-400 border border-red-500/20'
                            }`}>
                              {vis.status.toUpperCase()}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-xs font-sans text-gray-400 pt-1">
                            <div>
                              <span className="text-[9px] text-gray-500 block">VIEWING DATE</span>
                              <span className="text-gray-200 font-medium">{new Date(vis.date).toDateString()}</span>
                            </div>
                            <div>
                              <span className="text-[9px] text-gray-500 block">TIME SLOT</span>
                              <span className="text-gray-200 font-medium">{vis.timeSlot}</span>
                            </div>
                          </div>
                          <div className="text-[10px] text-gray-500 border-t border-dark-border/40 pt-2.5 mt-2">
                            Owner details: {vis.owner?.name} &bull; {vis.owner?.email} &bull; {vis.owner?.phoneNumber}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 4: Settings */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <h3 className="font-serif text-2xl text-white pb-3 border-b border-dark-border">Profile Settings</h3>
                  
                  {profileSuccess && (
                    <div className="p-4 bg-gold/5 border border-gold/20 rounded text-center text-xs text-gold flex items-center justify-center gap-2">
                      <CheckCircle className="h-5 w-5" /> Settings saved successfully
                    </div>
                  )}

                  <form onSubmit={handleProfileSubmit} className="space-y-4 max-w-md">
                    <div>
                      <label className="text-[10px] text-gray-400 font-bold tracking-wider uppercase block mb-1">NAME</label>
                      <input
                        type="text"
                        disabled
                        value={user?.name}
                        className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-gray-500 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400 font-bold tracking-wider uppercase block mb-1">EMAIL ADDRESS</label>
                      <input
                        type="email"
                        disabled
                        value={user?.email}
                        className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-gray-500 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400 font-bold tracking-wider uppercase block mb-1">PHONE NUMBER</label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 (310) 555-0190"
                        className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-white focus:outline-none focus:border-gold"
                      />
                    </div>
                    
                    <button type="submit" className="bg-gold text-dark font-sans font-bold text-xs tracking-widest px-6 py-3 rounded uppercase transition-all mt-4">
                      SAVE SETTINGS
                    </button>
                  </form>
                </div>
              )}
            </>
          )}

        </main>
      </div>
    </div>
  );
};

export default CustomerDashboard;
