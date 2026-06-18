import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Landmark, Instagram, Facebook, Twitter } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-dark border-t border-dark-border py-16 px-6 md:px-12 font-sans">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
        {/* Brand details */}
        <div className="space-y-4">
          <Link to="/" className="flex items-center gap-2">
            <Landmark className="h-6 w-6 text-gold" />
            <span className="font-serif text-xl font-light tracking-[0.2em] text-white">
              PRIME <span className="font-bold text-gold">ESTATE</span>
            </span>
          </Link>
          <p className="text-xs text-gray-500 leading-relaxed max-w-xs">
            Curators of high-end private residences, penthouses, and bespoke architectural marvels across premier locations.
          </p>
          <div className="flex gap-4 pt-2">
            <a href="#" className="p-2 border border-dark-border rounded-full hover:border-gold hover:text-gold text-gray-400 transition-colors">
              <Instagram className="h-4 w-4" />
            </a>
            <a href="#" className="p-2 border border-dark-border rounded-full hover:border-gold hover:text-gold text-gray-400 transition-colors">
              <Facebook className="h-4 w-4" />
            </a>
            <a href="#" className="p-2 border border-dark-border rounded-full hover:border-gold hover:text-gold text-gray-400 transition-colors">
              <Twitter className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Navigation */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold tracking-widest text-white uppercase border-b border-dark-border pb-2">DISCOVER</h4>
          <ul className="space-y-2 text-xs text-gray-400">
            <li><Link to="/listings?type=villa" className="hover:text-gold transition-colors">Luxury Villas</Link></li>
            <li><Link to="/listings?type=penthouse" className="hover:text-gold transition-colors">Private Penthouses</Link></li>
            <li><Link to="/listings?type=apartment" className="hover:text-gold transition-colors">Premium Apartments</Link></li>
            <li><Link to="/listings" className="hover:text-gold transition-colors">All Residences</Link></li>
          </ul>
        </div>

        {/* Company */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold tracking-widest text-white uppercase border-b border-dark-border pb-2">COMPANY</h4>
          <ul className="space-y-2 text-xs text-gray-400">
            <li><Link to="/about" className="hover:text-gold transition-colors">Our Story</Link></li>
            <li><Link to="/about#team" className="hover:text-gold transition-colors">Private Concierge</Link></li>
            <li><Link to="/about#why-us" className="hover:text-gold transition-colors">Why Choose Us</Link></li>
            <li><span className="text-gray-500 cursor-not-allowed">Terms of Service</span></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold tracking-widest text-white uppercase border-b border-dark-border pb-2">CONTACT</h4>
          <ul className="space-y-3.5 text-xs text-gray-400">
            <li className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-gold flex-shrink-0" />
              <span>120 Luxury Blvd, Beverly Hills, CA 90210</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-gold flex-shrink-0" />
              <span>+1 (310) 555-0190</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-gold flex-shrink-0" />
              <span>concierge@primeestate.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-dark-border mt-12 pt-8 text-center text-xs text-gray-600 font-sans tracking-wide">
        &copy; 2026 PRIME ESTATE LUXURY PROPERTIES. ALL RIGHTS RESERVED.
      </div>
    </footer>
  );
};

export default Footer;
