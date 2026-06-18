import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Search, MapPin, Compass, ShieldCheck, Award, Star, ArrowUpRight } from 'lucide-react';
import { fetchProperties } from '../store/slices/propertySlice.js';
import PropertyCard from '../components/PropertyCard.jsx';

const Landing = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { properties, loading } = useSelector((state) => state.properties);

  useEffect(() => {
    // Fetch top 3 featured properties
    dispatch(fetchProperties({ limit: 3, isFeatured: true }));
  }, [dispatch]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const location = data.get('location') || '';
    const type = data.get('type') || '';
    
    // Redirect to listings page with filters
    const query = new URLSearchParams();
    if (location) query.append('search', location);
    if (type && type !== 'all') query.append('type', type);
    navigate(`/listings?${query.toString()}`);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 25 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } }
  };

  return (
    <div className="bg-dark min-h-screen text-white font-sans overflow-x-hidden pt-20">
      
      {/* 1. Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center px-6 md:px-12 py-20 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gold/5 via-dark to-dark">
        {/* Decorative Grid Lines */}
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
        
        <div className="max-w-6xl w-full mx-auto text-center z-10 flex flex-col items-center">
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-xs font-bold tracking-[0.4em] text-gold uppercase mb-6"
          >
            EXCLUSIVE PRIVATE RESIDENCES
          </motion.span>
          
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="font-serif text-4xl md:text-7xl font-extralight tracking-tight leading-tight max-w-4xl mb-8 text-white"
          >
            Define Your Living <br />
            <span className="font-bold italic text-gold">In Pure Elegance</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-gray-400 font-light text-sm md:text-base max-w-xl mb-12 tracking-wide leading-relaxed"
          >
            Indulge in a carefully curated collection of luxury properties in the world's most sought-after architectural destinations.
          </motion.p>

          {/* Search bar */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            onSubmit={handleSearchSubmit}
            className="w-full max-w-4xl glass-panel border border-gold/20 p-4 md:p-6 rounded-lg shadow-2xl flex flex-col md:flex-row items-center gap-4"
          >
            {/* Location input */}
            <div className="flex items-center gap-3 w-full md:w-1/2 border-b md:border-b-0 md:border-r border-dark-border pb-3 md:pb-0 md:pr-4">
              <MapPin className="h-5 w-5 text-gold flex-shrink-0" />
              <input
                type="text"
                name="location"
                placeholder="Where would you like to live?"
                className="bg-transparent border-none outline-none text-xs text-white placeholder-gray-500 w-full font-medium tracking-wide uppercase"
              />
            </div>

            {/* Type selector */}
            <div className="flex items-center gap-3 w-full md:w-1/3 border-b md:border-b-0 md:border-r border-dark-border pb-3 md:pb-0 md:pr-4">
              <Compass className="h-5 w-5 text-gold flex-shrink-0" />
              <select
                name="type"
                className="bg-transparent border-none outline-none text-xs text-gray-400 placeholder-gray-500 w-full font-medium tracking-wide uppercase cursor-pointer"
              >
                <option value="all">ALL TYPES</option>
                <option value="villa">VILLA</option>
                <option value="apartment">APARTMENT</option>
                <option value="penthouse">PENTHOUSE</option>
                <option value="townhouse">TOWNHOUSE</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full md:w-auto font-sans font-bold text-xs tracking-widest text-dark bg-gold hover:bg-gold-light py-4 px-8 rounded flex items-center justify-center gap-2 transition-all"
            >
              <Search className="h-4 w-4" /> SEARCH
            </button>
          </motion.form>
        </div>
      </section>

      {/* 2. Statistics Section */}
      <section className="py-20 border-y border-dark-border bg-dark-lighter px-6 md:px-12">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <span className="font-serif text-3xl md:text-5xl text-gold font-light block mb-2">$4.2B+</span>
            <span className="text-[10px] text-gray-500 tracking-[0.2em] font-sans font-bold uppercase">TRANSACTIONS COMPLETED</span>
          </div>
          <div>
            <span className="font-serif text-3xl md:text-5xl text-gold font-light block mb-2">1,500+</span>
            <span className="text-[10px] text-gray-500 tracking-[0.2em] font-sans font-bold uppercase">PREMIUM RESIDENCES</span>
          </div>
          <div>
            <span className="font-serif text-3xl md:text-5xl text-gold font-light block mb-2">99.8%</span>
            <span className="text-[10px] text-gray-500 tracking-[0.2em] font-sans font-bold uppercase">CLIENT SATISFACTION</span>
          </div>
          <div>
            <span className="font-serif text-3xl md:text-5xl text-gold font-light block mb-2">15+</span>
            <span className="text-[10px] text-gray-500 tracking-[0.2em] font-sans font-bold uppercase">YEARS OF EXCELLENCE</span>
          </div>
        </div>
      </section>

      {/* 3. Featured Properties Section */}
      <section className="py-24 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-baseline mb-16 gap-4">
          <div>
            <span className="text-xs font-bold tracking-[0.4em] text-gold uppercase block mb-3">CURATED SELECTIONS</span>
            <h2 className="font-serif text-3xl md:text-5xl font-light tracking-tight text-white">Featured Properties</h2>
          </div>
          <Link to="/listings" className="text-xs font-bold text-gold tracking-widest hover:text-white transition-colors flex items-center gap-1">
            VIEW ALL RESIDENCES <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 w-full bg-dark-card border border-dark-border rounded animate-pulse" />
            ))}
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {properties.slice(0, 3).map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </motion.div>
        )}
      </section>

      {/* 4. Luxury Value Propositions */}
      <section className="py-24 bg-dark-lighter px-6 md:px-12 border-t border-dark-border">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="space-y-4">
            <div className="p-3 bg-gold/5 border border-gold/20 rounded-full w-fit">
              <Award className="h-6 w-6 text-gold" />
            </div>
            <h3 className="font-serif text-xl text-white">Unrivaled Quality</h3>
            <p className="text-xs text-gray-500 leading-relaxed font-sans">
              Every listing is rigorously inspected for architectural merit, structural soundness, and aesthetic compliance.
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-3 bg-gold/5 border border-gold/20 rounded-full w-fit">
              <Compass className="h-6 w-6 text-gold" />
            </div>
            <h3 className="font-serif text-xl text-white">Personal Concierge</h3>
            <p className="text-xs text-gray-500 leading-relaxed font-sans">
              Access support brokers and view schedulers to arrange highly secure, private viewings.
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-3 bg-gold/5 border border-gold/20 rounded-full w-fit">
              <ShieldCheck className="h-6 w-6 text-gold" />
            </div>
            <h3 className="font-serif text-xl text-white">Bespoke Privacy</h3>
            <p className="text-xs text-gray-500 leading-relaxed font-sans">
              All transactions and client details are treated with the highest degree of confidential luxury.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Testimonials Section */}
      <section className="py-24 px-6 md:px-12 max-w-5xl mx-auto text-center">
        <span className="text-xs font-bold tracking-[0.4em] text-gold uppercase block mb-3">CLIENT VOICES</span>
        <h2 className="font-serif text-3xl md:text-5xl font-light tracking-tight text-white mb-16">Trusted By Distinguised Clients</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 text-left">
          <div className="glass-panel border border-dark-border p-8 rounded-lg space-y-6">
            <div className="flex text-gold">
              {[1, 2, 3, 4, 5].map((s) => <Star key={s} className="h-4.5 w-4.5 fill-current" />)}
            </div>
            <p className="font-serif text-sm italic text-gray-300 leading-relaxed">
              "Working with Prime Estate to acquire our private penthouse in New York was a masterclass in luxury service. The confidentiality and detail-oriented approach were outstanding."
            </p>
            <div>
              <p className="text-xs font-bold text-white tracking-widest font-sans uppercase">Alistair Vance</p>
              <span className="text-[10px] text-gray-500 font-sans uppercase">Hedge Fund Director</span>
            </div>
          </div>

          <div className="glass-panel border border-dark-border p-8 rounded-lg space-y-6">
            <div className="flex text-gold">
              {[1, 2, 3, 4, 5].map((s) => <Star key={s} className="h-4.5 w-4.5 fill-current" />)}
            </div>
            <p className="font-serif text-sm italic text-gray-300 leading-relaxed">
              "Their owner dashboard made selling our Beverly Hills villa entirely frictionless. The instant client enquiry notifications and integrated chat allowed us to track everything seamlessly."
            </p>
            <div>
              <p className="text-xs font-bold text-white tracking-widest font-sans uppercase">Elena Rostova</p>
              <span className="text-[10px] text-gray-500 font-sans uppercase">Architectural Designer</span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Call To Action Section */}
      <section className="py-24 px-6 md:px-12 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-gold/10 via-dark to-dark border-t border-dark-border">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="font-serif text-3xl md:text-6xl font-light tracking-tight leading-tight text-white">
            Begin Your Journey <br />
            <span className="font-bold italic text-gold">To Refined Living</span>
          </h2>
          <p className="text-gray-400 text-xs md:text-sm font-sans tracking-wide max-w-md mx-auto leading-relaxed">
            Create an exclusive client account today to save custom listings, contact property managers, and receive real-time viewing notifications.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              to="/register"
              className="font-sans font-bold text-xs tracking-widest text-dark bg-gold hover:bg-gold-light py-4 px-8 rounded transition-all"
            >
              CREATE AN ACCOUNT
            </Link>
            <Link
              to="/listings"
              className="font-sans font-bold text-xs tracking-widest text-white border border-dark-border hover:border-gold py-4 px-8 rounded transition-all"
            >
              EXPLORE LISTINGS
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Landing;
