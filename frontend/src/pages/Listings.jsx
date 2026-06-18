import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, ArrowUpDown, RefreshCw } from 'lucide-react';
import { fetchProperties } from '../store/slices/propertySlice.js';
import PropertyCard from '../components/PropertyCard.jsx';

const Listings = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { properties, pagination, loading } = useSelector((state) => state.properties);

  // Filter States initialized from URL search params
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [type, setType] = useState(searchParams.get('type') || 'all');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [bedrooms, setBedrooms] = useState(searchParams.get('bedrooms') || 'any');
  const [bathrooms, setBathrooms] = useState(searchParams.get('bathrooms') || 'any');
  const [minArea, setMinArea] = useState(searchParams.get('minArea') || '');
  const [maxArea, setMaxArea] = useState(searchParams.get('maxArea') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(parseInt(searchParams.get('page')) || 1);

  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Trigger dispatch when filters or page change
  const applyFilters = () => {
    const params = {};
    if (search) params.search = search;
    if (type && type !== 'all') params.type = type;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (bedrooms && bedrooms !== 'any') params.bedrooms = bedrooms;
    if (bathrooms && bathrooms !== 'any') params.bathrooms = bathrooms;
    if (minArea) params.minArea = minArea;
    if (maxArea) params.maxArea = maxArea;
    if (sort) params.sort = sort;
    params.page = page;
    params.limit = 6;

    // Update URL params
    setSearchParams(params);

    // Fetch properties
    dispatch(fetchProperties(params));
  };

  useEffect(() => {
    applyFilters();
  }, [page, sort, dispatch]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    applyFilters();
  };

  const handleResetFilters = () => {
    setSearch('');
    setType('all');
    setMinPrice('');
    setMaxPrice('');
    setBedrooms('any');
    setBathrooms('any');
    setMinArea('');
    setMaxArea('');
    setSort('newest');
    setPage(1);
    setSearchParams({});
    dispatch(fetchProperties({ limit: 6, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPage(newPage);
    }
  };

  return (
    <div className="bg-dark min-h-screen text-white font-sans pt-28 pb-20 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-10 space-y-2">
          <span className="text-xs font-bold tracking-[0.4em] text-gold uppercase block">PREMIER PORTFOLIO</span>
          <h1 className="font-serif text-3xl md:text-5xl font-light tracking-tight">Luxury Listings</h1>
        </div>

        {/* Search Bar & Filters Trigger */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
          <form onSubmit={handleSearchSubmit} className="w-full md:max-w-md relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by location, keyword, or title..."
              className="w-full bg-dark-lighter border border-dark-border rounded px-4 py-3 pl-11 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-gold"
            />
            <Search className="absolute left-4 top-3.5 h-4 w-4 text-gray-500" />
          </form>

          <div className="flex gap-3 w-full md:w-auto">
            {/* Sorting */}
            <div className="flex items-center gap-2 border border-dark-border bg-dark-lighter px-4 py-2.5 rounded text-xs text-gray-300 font-medium w-full md:w-auto">
              <ArrowUpDown className="h-4.5 w-4.5 text-gold" />
              <select
                value={sort}
                onChange={(e) => { setSort(e.target.value); setPage(1); }}
                className="bg-transparent border-none outline-none text-xs text-gray-300 cursor-pointer w-full md:w-auto uppercase"
              >
                <option value="newest">NEWEST LISTINGS</option>
                <option value="price_asc">PRICE: LOW TO HIGH</option>
                <option value="price_desc">PRICE: HIGH TO LOW</option>
                <option value="size_desc">SIZE: LARGEST FIRST</option>
              </select>
            </div>

            {/* Mobile Filters Toggle */}
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="md:hidden flex items-center justify-center gap-2 border border-dark-border bg-dark-lighter p-2.5 rounded text-xs text-gray-300 w-1/3"
            >
              <SlidersHorizontal className="h-4.5 w-4.5 text-gold" />
            </button>
          </div>
        </div>

        {/* Main content grid: sidebar filters + property listing grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
          
          {/* Sidebar Filters (Desktop) & Drawer (Mobile) */}
          <aside className={`md:block space-y-6 ${showMobileFilters ? 'block' : 'hidden md:block'} glass-panel border border-dark-border p-6 rounded`}>
            <div className="flex items-center justify-between border-b border-dark-border pb-3">
              <span className="font-bold text-xs tracking-wider text-white">FILTERS</span>
              <button
                onClick={handleResetFilters}
                className="text-gold font-bold text-[10px] tracking-wider flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <RefreshCw className="h-3 w-3" /> RESET
              </button>
            </div>

            {/* Property Type */}
            <div className="space-y-2">
              <label className="text-[10px] text-gray-400 font-bold tracking-wider uppercase block">PROPERTY TYPE</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-dark-lighter border border-dark-border rounded p-2.5 text-xs text-gray-300 focus:outline-none focus:border-gold cursor-pointer"
              >
                <option value="all">All Types</option>
                <option value="villa">Villa</option>
                <option value="apartment">Apartment</option>
                <option value="penthouse">Penthouse</option>
                <option value="townhouse">Townhouse</option>
                <option value="office">Office</option>
                <option value="land">Land</option>
              </select>
            </div>

            {/* Price Range */}
            <div className="space-y-2">
              <label className="text-[10px] text-gray-400 font-bold tracking-wider uppercase block">PRICE RANGE ($)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-1/2 bg-dark-lighter border border-dark-border rounded p-2.5 text-xs text-white focus:outline-none focus:border-gold"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-1/2 bg-dark-lighter border border-dark-border rounded p-2.5 text-xs text-white focus:outline-none focus:border-gold"
                />
              </div>
            </div>

            {/* Bedrooms */}
            <div className="space-y-2">
              <label className="text-[10px] text-gray-400 font-bold tracking-wider uppercase block">BEDROOMS</label>
              <div className="grid grid-cols-5 gap-1">
                {['any', '1', '2', '3', '4+'].map((b) => (
                  <button
                    key={b}
                    onClick={() => setBedrooms(b === '4+' ? '4' : b)}
                    className={`p-2 rounded text-[10px] border transition-all ${
                      (bedrooms === 'any' && b === 'any') || (bedrooms === b) || (bedrooms === '4' && b === '4+')
                        ? 'bg-gold border-gold text-dark font-bold'
                        : 'bg-dark-lighter border-dark-border text-gray-400 hover:border-gold/30'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            {/* Bathrooms */}
            <div className="space-y-2">
              <label className="text-[10px] text-gray-400 font-bold tracking-wider uppercase block">BATHROOMS</label>
              <div className="grid grid-cols-5 gap-1">
                {['any', '1', '2', '3', '4+'].map((b) => (
                  <button
                    key={b}
                    onClick={() => setBathrooms(b === '4+' ? '4' : b)}
                    className={`p-2 rounded text-[10px] border transition-all ${
                      (bathrooms === 'any' && b === 'any') || (bathrooms === b) || (bathrooms === '4' && b === '4+')
                        ? 'bg-gold border-gold text-dark font-bold'
                        : 'bg-dark-lighter border-dark-border text-gray-400 hover:border-gold/30'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            {/* Area Size */}
            <div className="space-y-2">
              <label className="text-[10px] text-gray-400 font-bold tracking-wider uppercase block">AREA SIZE (SQ FT)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min Sq Ft"
                  value={minArea}
                  onChange={(e) => setMinArea(e.target.value)}
                  className="w-1/2 bg-dark-lighter border border-dark-border rounded p-2.5 text-xs text-white focus:outline-none focus:border-gold"
                />
                <input
                  type="number"
                  placeholder="Max Sq Ft"
                  value={maxArea}
                  onChange={(e) => setMaxArea(e.target.value)}
                  className="w-1/2 bg-dark-lighter border border-dark-border rounded p-2.5 text-xs text-white focus:outline-none focus:border-gold"
                />
              </div>
            </div>

            <button
              onClick={() => { setPage(1); applyFilters(); setShowMobileFilters(false); }}
              className="w-full bg-gold text-dark hover:bg-gold-light text-xs font-sans font-bold tracking-widest py-3 rounded transition-all mt-4"
            >
              APPLY FILTERS
            </button>
          </aside>

          {/* Listings Grid */}
          <div className="col-span-1 md:col-span-3 space-y-12">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {[1, 2, 4, 5].map((n) => (
                  <div key={n} className="h-96 w-full bg-dark-card border border-dark-border rounded animate-pulse" />
                ))}
              </div>
            ) : properties.length === 0 ? (
              <div className="text-center py-24 border border-dark-border rounded bg-dark-lighter">
                <p className="text-gray-500 font-serif text-lg">No listings matched your criteria.</p>
                <button
                  onClick={handleResetFilters}
                  className="text-gold font-bold text-xs tracking-widest mt-4 uppercase border-b border-gold pb-0.5 hover:text-white hover:border-white transition-colors"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <motion.div
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: { staggerChildren: 0.1 }
                  }
                }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8"
              >
                {properties.map((property) => (
                  <PropertyCard key={property._id} property={property} />
                ))}
              </motion.div>
            )}

            {/* Pagination Controls */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 border-t border-dark-border pt-8">
                <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1}
                  className="px-4 py-2 bg-dark-lighter border border-dark-border rounded text-xs tracking-wider disabled:opacity-30 disabled:cursor-not-allowed hover:border-gold hover:text-gold transition-colors font-sans"
                >
                  PREV
                </button>
                <span className="text-xs text-gray-400 font-sans tracking-wide">
                  PAGE <span className="font-bold text-gold">{page}</span> OF {pagination.totalPages}
                </span>
                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === pagination.totalPages}
                  className="px-4 py-2 bg-dark-lighter border border-dark-border rounded text-xs tracking-wider disabled:opacity-30 disabled:cursor-not-allowed hover:border-gold hover:text-gold transition-colors font-sans"
                >
                  NEXT
                </button>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default Listings;
