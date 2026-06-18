import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { BedDouble, Bath, Maximize, MapPin, Phone, Mail, Calendar, Send, Star, StarHalf, ShieldAlert, CheckCircle } from 'lucide-react';
import { fetchPropertyById, clearSelectedProperty } from '../store/slices/propertySlice.js';
import axios from 'axios';

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { selectedProperty, loading, error } = useSelector((state) => state.properties);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  // Gallery Active Image
  const [activeImage, setActiveImage] = useState(0);

  // Similar properties
  const [similarProperties, setSimilarProperties] = useState([]);

  // Form states
  const [enquirySuccess, setEnquirySuccess] = useState(false);
  const [enquiryError, setEnquiryError] = useState('');
  
  const [visitSuccess, setVisitSuccess] = useState(false);
  const [visitError, setVisitError] = useState('');

  // Review states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    dispatch(fetchPropertyById(id));
    return () => {
      dispatch(clearSelectedProperty());
    };
  }, [id, dispatch]);

  // Load active image index resets and fetches similar properties
  useEffect(() => {
    if (selectedProperty) {
      setActiveImage(0);
      
      // Fetch similar properties of same type
      const fetchSimilar = async () => {
        try {
          const res = await axios.get(`/api/properties?type=${selectedProperty.type}&limit=3`);
          // Filter out current property
          const filtered = res.data.data.filter((p) => p._id !== selectedProperty._id);
          setSimilarProperties(filtered);
        } catch (e) {
          console.error(e);
        }
      };
      fetchSimilar();
    }
  }, [selectedProperty]);

  // Enquiry Submission Handler
  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setEnquiryError('');
    setEnquirySuccess(false);

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const data = new FormData(e.currentTarget);
    const name = data.get('name');
    const email = data.get('email');
    const phone = data.get('phone');
    const message = data.get('message');

    try {
      await axios.post('/api/enquiries', {
        name,
        email,
        phone,
        message,
        propertyId: selectedProperty._id,
      });
      setEnquirySuccess(true);
      e.target.reset();
    } catch (err) {
      setEnquiryError(err.response?.data?.message || 'Enquiry submission failed');
    }
  };

  // Visit Schedule Submission Handler
  const handleVisitSubmit = async (e) => {
    e.preventDefault();
    setVisitError('');
    setVisitSuccess(false);

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const data = new FormData(e.currentTarget);
    const date = data.get('date');
    const timeSlot = data.get('timeSlot');

    try {
      await axios.post('/api/visits', {
        propertyId: selectedProperty._id,
        date,
        timeSlot,
      });
      setVisitSuccess(true);
      e.target.reset();
    } catch (err) {
      setVisitError(err.response?.data?.message || 'Visit request scheduling failed');
    }
  };

  // Review Submission Handler
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess(false);

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      const res = await axios.post(`/api/reviews/${selectedProperty._id}`, {
        rating,
        comment,
      });
      setReviewSuccess(true);
      setComment('');
      // Show alerts
      alert(res.data.message);
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Review submission failed');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark flex flex-col items-center justify-center text-white">
        <span className="font-serif text-sm tracking-[0.2em] animate-pulse">LOADING SPECIFICATIONS...</span>
      </div>
    );
  }

  if (error || !selectedProperty) {
    return (
      <div className="min-h-screen bg-dark flex flex-col items-center justify-center text-white">
        <ShieldAlert className="h-10 w-10 text-gold mb-4 animate-bounce" />
        <p className="text-gray-400 font-serif mb-6">{error || 'Property details not found.'}</p>
        <Link to="/listings" className="bg-gold text-dark px-6 py-2.5 rounded font-sans font-bold text-xs tracking-widest uppercase">
          Back to Listings
        </Link>
      </div>
    );
  }

  const galleryImages = selectedProperty.images.length > 0
    ? selectedProperty.images
    : [{ url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80' }];

  return (
    <div className="bg-dark min-h-screen text-white font-sans pt-28 pb-20 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        
        {/* Breadcrumb details */}
        <div className="flex items-center gap-2 text-xs text-gray-500 font-medium tracking-wider mb-6">
          <Link to="/listings" className="hover:text-gold transition-colors">PROPERTIES</Link>
          <span>/</span>
          <span className="text-gray-300">{selectedProperty.type.toUpperCase()}</span>
          <span>/</span>
          <span className="text-gold truncate max-w-[150px]">{selectedProperty.title.toUpperCase()}</span>
        </div>

        {/* 1. Main Gallery */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          {/* Main Visual */}
          <div className="lg:col-span-9 h-[550px] w-full rounded border border-dark-border overflow-hidden relative shadow-2xl">
            <img
              src={galleryImages[activeImage]?.url}
              alt={selectedProperty.title}
              className="w-full h-full object-cover transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-dark/40 to-transparent" />
            <span className="absolute bottom-6 left-6 bg-dark/80 text-gold border border-gold/30 text-xs tracking-widest font-bold px-4 py-2 rounded uppercase font-sans">
              {selectedProperty.type}
            </span>
          </div>

          {/* Thumbnail list */}
          <div className="lg:col-span-3 flex lg:flex-col gap-4 overflow-x-auto lg:overflow-y-auto lg:max-h-[550px] scrollbar-thin">
            {galleryImages.map((img, idx) => (
              <div
                key={idx}
                onClick={() => setActiveImage(idx)}
                className={`h-28 lg:h-32 w-40 lg:w-full flex-shrink-0 cursor-pointer rounded border overflow-hidden transition-all duration-300 ${
                  activeImage === idx ? 'border-gold scale-95 shadow-md shadow-gold/15' : 'border-dark-border hover:border-gold/50'
                }`}
              >
                <img src={img.url} alt={`Listing thumbnail ${idx}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </section>

        {/* 2. Core Stats Bar */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-6 p-6 border border-dark-border rounded bg-dark-lighter mb-12 text-center">
          <div>
            <span className="text-[10px] text-gray-500 font-bold tracking-widest block uppercase mb-1">Price</span>
            <span className="text-xl md:text-2xl text-gold font-serif">${selectedProperty.price.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-[10px] text-gray-500 font-bold tracking-widest block uppercase mb-1">Bedrooms</span>
            <div className="flex justify-center items-center gap-1 text-white font-medium text-lg md:text-xl font-sans mt-0.5">
              <BedDouble className="h-4.5 w-4.5 text-gold" /> {selectedProperty.bedrooms} Beds
            </div>
          </div>
          <div>
            <span className="text-[10px] text-gray-500 font-bold tracking-widest block uppercase mb-1">Bathrooms</span>
            <div className="flex justify-center items-center gap-1 text-white font-medium text-lg md:text-xl font-sans mt-0.5">
              <Bath className="h-4.5 w-4.5 text-gold" /> {selectedProperty.bathrooms} Baths
            </div>
          </div>
          <div>
            <span className="text-[10px] text-gray-500 font-bold tracking-widest block uppercase mb-1">Area Size</span>
            <div className="flex justify-center items-center gap-1 text-white font-medium text-lg md:text-xl font-sans mt-0.5">
              <Maximize className="h-4.5 w-4.5 text-gold" /> {selectedProperty.areaSize.toLocaleString()} Sq Ft
            </div>
          </div>
        </section>

        {/* 3. Detail Columns */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-16">
          {/* Left: Info */}
          <div className="lg:col-span-8 space-y-10">
            {/* Title & Location */}
            <div className="space-y-3">
              <h1 className="font-serif text-3xl md:text-5xl font-light text-white leading-tight">{selectedProperty.title}</h1>
              <div className="flex items-center gap-1.5 text-xs text-gray-400 font-sans tracking-wide">
                <MapPin className="h-4 w-4 text-gold" /> {selectedProperty.location}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-4">
              <h3 className="font-serif text-lg text-white border-b border-dark-border pb-2">The Residence Description</h3>
              <p className="text-xs text-gray-400 leading-relaxed font-sans whitespace-pre-line">
                {selectedProperty.description}
              </p>
            </div>

            {/* Amenities */}
            <div className="space-y-4">
              <h3 className="font-serif text-lg text-white border-b border-dark-border pb-2">Exclusive Amenities</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {selectedProperty.amenities.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 border border-dark-border/40 bg-dark-card p-3 rounded text-[11px] font-medium tracking-wide text-gray-300 font-sans">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* Private Map Fallback */}
            <div className="space-y-4">
              <h3 className="font-serif text-lg text-white border-b border-dark-border pb-2">Residence Location</h3>
              <div className="h-64 w-full bg-dark-lighter border border-dark-border rounded flex flex-col items-center justify-center gap-3 relative overflow-hidden">
                {/* Fallback elegant illustration */}
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#808080_1px,transparent_1px)] bg-[size:16px_16px]" />
                <MapPin className="h-8 w-8 text-gold animate-bounce" />
                <span className="text-[10px] text-gray-400 font-bold tracking-[0.2em] font-sans uppercase">GPS COORDINATES SECURED</span>
                <span className="text-[9px] text-gray-500 font-sans font-medium">{selectedProperty.location}</span>
              </div>
            </div>

            {/* Reviews Section */}
            <div className="space-y-8 pt-6">
              <h3 className="font-serif text-lg text-white border-b border-dark-border pb-2">Resident Reviews</h3>
              
              {/* Review submit form */}
              {isAuthenticated && user?.role === 'customer' && (
                <form onSubmit={handleReviewSubmit} className="glass-panel border border-dark-border p-6 rounded space-y-4">
                  <h4 className="text-xs font-bold text-white tracking-widest uppercase">WRITE A PRIVATE REVIEW</h4>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-gray-400 font-bold tracking-wider mr-2 uppercase">STARS:</span>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRating(s)}
                        className={`p-1.5 hover:scale-110 transition-transform ${
                          s <= rating ? 'text-gold' : 'text-gray-600'
                        }`}
                      >
                        <Star className="h-4.5 w-4.5 fill-current" />
                      </button>
                    ))}
                  </div>

                  <textarea
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={3}
                    placeholder="Share your experience or inquiry regarding viewing..."
                    className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-gold resize-none"
                  />

                  {reviewError && <p className="text-red-400 text-xs">{reviewError}</p>}
                  
                  <button type="submit" className="bg-gold text-dark font-sans font-bold text-[10px] tracking-widest px-6 py-2.5 rounded uppercase">
                    Submit Review
                  </button>
                </form>
              )}

              {/* Review list */}
              <div className="space-y-4">
                {selectedProperty.reviews?.length === 0 ? (
                  <p className="text-xs text-gray-500 font-sans italic">No verified reviews have been submitted for this listing yet.</p>
                ) : (
                  selectedProperty.reviews?.map((r, idx) => (
                    <div key={idx} className="p-5 border border-dark-border rounded bg-dark-card space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-white tracking-wider uppercase font-sans">{r.user?.name}</span>
                        <div className="flex text-gold">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star key={s} className={`h-3 w-3 ${s <= r.rating ? 'fill-current' : 'text-gray-700'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 leading-relaxed font-sans">{r.comment}</p>
                      <span className="text-[9px] text-gray-600 block">{new Date(r.createdAt).toDateString()}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right: Contact & Scheduler Widgets */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Widget 1: Enquiry Form */}
            {(!user || user.role === 'customer') && (
              <div className="glass-panel border border-gold/15 p-6 rounded space-y-6">
                <div className="space-y-1">
                  <h3 className="font-serif text-lg text-white">Private Enquiry</h3>
                  <p className="text-[10px] text-gray-400 leading-relaxed">Submit a message regarding acquisition coordinates.</p>
                </div>

                {enquirySuccess ? (
                  <div className="p-4 border border-gold/30 bg-gold/5 rounded text-center text-xs text-gold font-sans space-y-2">
                    <CheckCircle className="h-6 w-6 text-gold mx-auto" />
                    <p className="font-bold tracking-wide">Enquiry Submitted Successfully</p>
                    <p className="text-[10px] text-gray-400">Our concierge has sent an alert to the property manager.</p>
                  </div>
                ) : (
                  <form onSubmit={handleEnquirySubmit} className="space-y-4">
                    <div>
                      <input
                        type="text"
                        name="name"
                        required
                        defaultValue={user?.name || ''}
                        placeholder="Your Name"
                        className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-gold"
                      />
                    </div>
                    <div>
                      <input
                        type="email"
                        name="email"
                        required
                        defaultValue={user?.email || ''}
                        placeholder="Email Address"
                        className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-gold"
                      />
                    </div>
                    <div>
                      <input
                        type="tel"
                        name="phone"
                        required
                        defaultValue={user?.phoneNumber || ''}
                        placeholder="Phone Number"
                        className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-gold"
                      />
                    </div>
                    <div>
                      <textarea
                        name="message"
                        required
                        rows={3}
                        placeholder="I would like to enquire about financing details..."
                        className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-gold resize-none"
                      />
                    </div>

                    {enquiryError && <p className="text-red-400 text-xs">{enquiryError}</p>}

                    <button
                      type="submit"
                      className="w-full bg-gold text-dark hover:bg-gold-light font-sans font-bold text-xs tracking-widest py-3 rounded uppercase transition-all flex items-center justify-center gap-2"
                    >
                      <Send className="h-3.5 w-3.5" /> SUBMIT ENQUIRY
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Widget 2: Visit Scheduler */}
            {(!user || user.role === 'customer') && (
              <div className="glass-panel border border-dark-border p-6 rounded space-y-6">
                <div className="space-y-1">
                  <h3 className="font-serif text-lg text-white">Private Viewing</h3>
                  <p className="text-[10px] text-gray-400 leading-relaxed">Book a physical visit slot for inspection.</p>
                </div>

                {visitSuccess ? (
                  <div className="p-4 border border-gold/30 bg-gold/5 rounded text-center text-xs text-gold font-sans space-y-2">
                    <CheckCircle className="h-6 w-6 text-gold mx-auto" />
                    <p className="font-bold tracking-wide">Viewing Scheduled</p>
                    <p className="text-[10px] text-gray-400">Owner will approve or propose a different slot shortly.</p>
                  </div>
                ) : (
                  <form onSubmit={handleVisitSubmit} className="space-y-4">
                    <div>
                      <label className="text-[9px] text-gray-400 tracking-wider block mb-1 uppercase">CHOOSE DATE</label>
                      <input
                        type="date"
                        name="date"
                        required
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-gold"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-gray-400 tracking-wider block mb-1 uppercase">TIME SLOT</label>
                      <select
                        name="timeSlot"
                        required
                        className="w-full bg-dark border border-dark-border rounded p-3 text-xs text-gray-300 focus:outline-none focus:border-gold cursor-pointer"
                      >
                        <option value="10:00 AM - 12:00 PM">10:00 AM - 12:00 PM</option>
                        <option value="01:00 PM - 03:00 PM">01:00 PM - 03:00 PM</option>
                        <option value="04:00 PM - 06:00 PM">04:00 PM - 06:00 PM</option>
                      </select>
                    </div>

                    {visitError && <p className="text-red-400 text-xs">{visitError}</p>}

                    <button
                      type="submit"
                      className="w-full border border-gold text-gold hover:bg-gold hover:text-dark font-sans font-bold text-xs tracking-widest py-3 rounded uppercase transition-all flex items-center justify-center gap-2"
                    >
                      <Calendar className="h-3.5 w-3.5" /> REQUEST VIEWING
                    </button>
                  </form>
                )}
              </div>
            )}
            
            {/* Owner Details Card */}
            <div className="border border-dark-border p-6 rounded space-y-4">
              <h4 className="text-[10px] font-bold text-gray-400 tracking-wider uppercase">LISTED BY</h4>
              <div>
                <p className="text-sm font-bold text-white font-serif">{selectedProperty.owner?.name}</p>
                <span className="text-[9px] text-gold tracking-widest font-bold uppercase mt-1 block">LICENSED PORTFOLIO OWNER</span>
              </div>
              <div className="space-y-2 pt-2 text-xs text-gray-400 font-sans">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-gold/85" />
                  <span>{selectedProperty.owner?.phoneNumber || 'Verified Number'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-gold/85" />
                  <span>{selectedProperty.owner?.email}</span>
                </div>
              </div>
            </div>
            
          </div>
        </section>

        {/* 4. Similar properties */}
        {similarProperties.length > 0 && (
          <section className="border-t border-dark-border pt-16 mt-16">
            <h3 className="font-serif text-2xl text-white tracking-tight mb-10">Similar Private Residences</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {similarProperties.map((prop) => (
                <div key={prop._id} className="glass-panel border border-dark-border rounded overflow-hidden p-4 space-y-4 hover:border-gold/30 transition-all">
                  <div className="h-44 rounded overflow-hidden">
                    <img src={prop.images[0]?.url} alt={prop.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-gold tracking-widest font-bold block uppercase">{prop.type}</span>
                    <Link to={`/properties/${prop._id}`} className="text-sm font-bold text-white hover:text-gold block truncate">{prop.title}</Link>
                    <span className="text-xs text-gold font-serif block">${prop.price.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
};

export default PropertyDetails;
