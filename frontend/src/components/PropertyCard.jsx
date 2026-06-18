import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { BedDouble, Bath, Maximize, Heart } from 'lucide-react';
import axios from 'axios';

const PropertyCard = ({ property, onWishlistToggle }) => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  
  // Track saved state locally for instant UI feedback
  const [isSaved, setIsSaved] = useState(
    user?.savedProperties?.includes(property._id) || false
  );
  const [loading, setLoading] = useState(false);

  const handleWishlistClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (user?.role !== 'customer') {
      return; // Only customers can save properties
    }

    try {
      setLoading(true);
      const res = await axios.post(`/api/properties/save/${property._id}`);
      setIsSaved(res.data.saved);
      if (onWishlistToggle) {
        onWishlistToggle(property._id, res.data.saved);
      }
    } catch (err) {
      console.error('Failed to save wishlist:', err);
    } finally {
      setLoading(false);
    }
  };

  const mainImage = property.images[0]?.url || 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80';

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0 }
      }}
      className="glass-panel hover-zoom rounded border border-dark-border group overflow-hidden flex flex-col relative"
    >
      {/* Property Image & Status Tags */}
      <div className="h-64 w-full overflow-hidden relative">
        <img
          src={mainImage}
          alt={property.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark/60 to-transparent" />
        
        {/* Type tag */}
        <span className="absolute top-4 left-4 bg-dark/80 text-gold border border-gold/30 text-[10px] tracking-widest font-sans font-bold px-3 py-1.5 rounded uppercase">
          {property.type}
        </span>

        {/* Wishlist Button */}
        {(!user || user.role === 'customer') && (
          <button
            onClick={handleWishlistClick}
            disabled={loading}
            className={`absolute top-4 right-4 p-2.5 rounded-full border transition-all ${
              isSaved
                ? 'bg-gold border-gold text-dark'
                : 'bg-dark/60 border-white/10 text-white hover:text-gold hover:border-gold/50'
            }`}
            aria-label="Save Property"
          >
            <Heart className={`h-4.5 w-4.5 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      {/* Property Details */}
      <div className="p-6 flex-grow flex flex-col justify-between">
        <div>
          {/* Price */}
          <span className="font-serif text-2xl text-gold font-light tracking-wide block mb-1">
            ${property.price.toLocaleString()}
          </span>

          {/* Title */}
          <h3 className="text-white font-sans font-semibold text-lg line-clamp-1 group-hover:text-gold transition-colors mb-1">
            {property.title}
          </h3>

          {/* Location */}
          <p className="text-gray-400 text-xs font-sans tracking-wide mb-4">
            {property.location}
          </p>
        </div>

        {/* Specs footer */}
        <div className="border-t border-dark-border pt-4 flex items-center justify-between text-gray-400 text-xs font-sans">
          <div className="flex items-center gap-1.5">
            <BedDouble className="h-4 w-4 text-gold/80" />
            <span>{property.bedrooms} Bed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="h-4 w-4 text-gold/80" />
            <span>{property.bathrooms} Bath</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Maximize className="h-4 w-4 text-gold/80" />
            <span>{property.areaSize.toLocaleString()} sq ft</span>
          </div>
        </div>

        {/* View Details button */}
        <Link
          to={`/properties/${property._id}`}
          className="mt-5 w-full text-center py-2.5 bg-dark-lighter border border-dark-border hover:border-gold hover:text-gold text-xs tracking-widest font-sans font-bold text-gray-300 rounded transition-all"
        >
          VIEW PROPERTY
        </Link>
      </div>
    </motion.div>
  );
};

export default PropertyCard;
