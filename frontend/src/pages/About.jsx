import React from 'react';
import { Landmark, Compass, Award, ShieldCheck, Gem } from 'lucide-react';

const About = () => {
  return (
    <div className="bg-dark min-h-screen text-white font-sans overflow-x-hidden pt-20">
      
      {/* Hero Header */}
      <section className="py-20 px-6 md:px-12 bg-dark-lighter border-b border-dark-border text-center">
        <div className="max-w-4xl mx-auto space-y-4">
          <span className="text-xs font-bold tracking-[0.4em] text-gold uppercase block">OUR STORY</span>
          <h1 className="font-serif text-4xl md:text-6xl font-light tracking-tight text-white">
            Curators of <span className="font-bold italic text-gold">Exceptional Living</span>
          </h1>
          <p className="text-gray-400 font-light text-sm max-w-xl mx-auto leading-relaxed">
            Established in 2011, Prime Estate specializes in sourcing high-concept residential architecture and estates for discerning global citizens.
          </p>
        </div>
      </section>

      {/* Story Details */}
      <section className="py-24 px-6 md:px-12 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        <div className="space-y-6">
          <h2 className="font-serif text-3xl font-light text-white leading-tight">
            Archiving history through <br />
            <span className="font-bold italic text-gold">Bespoke Residences</span>
          </h2>
          <p className="text-xs text-gray-400 leading-relaxed font-sans">
            Prime Estate was founded with a singular ambition: to bridge the gap between architectural art and private acquisition. We believe a home is not just an asset, but a physical extension of one’s legacy.
          </p>
          <p className="text-xs text-gray-400 leading-relaxed font-sans">
            Over the past decade, we have quietly transacted some of the most notable modern estates, historical renovations, and private towers across America, Europe, and Asia, catering exclusively to individuals who value discretion, quality, and legacy.
          </p>
        </div>
        <div className="h-[450px] w-full rounded border border-dark-border overflow-hidden shadow-2xl relative">
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"
            alt="Luxury modern estate pool view"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-dark/20" />
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-24 bg-dark-lighter border-y border-dark-border px-6 md:px-12">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-4 p-8 glass-panel border border-dark-border rounded">
            <Gem className="h-7 w-7 text-gold" />
            <h3 className="font-serif text-xl text-white">Our Mission</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              To offer a highly personalized, client-centric acquisition experience that treats luxury real estate transactions as acts of curation, ensuring confidentiality and architectural excellence.
            </p>
          </div>
          <div className="space-y-4 p-8 glass-panel border border-dark-border rounded">
            <Compass className="h-7 w-7 text-gold" />
            <h3 className="font-serif text-xl text-white">Our Vision</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              To define the global standard for elite property acquisition, where cutting-edge real-time dashboards and personalized support meet the timeless heritage of private residence curation.
            </p>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section id="why-us" className="py-24 px-6 md:px-12 max-w-6xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <span className="text-xs font-bold tracking-[0.4em] text-gold uppercase block">BENEFITS</span>
          <h2 className="font-serif text-3xl md:text-5xl font-light text-white">Why Choose Prime Estate</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="border border-dark-border p-6 rounded space-y-3">
            <ShieldCheck className="h-6 w-6 text-gold" />
            <h4 className="font-serif text-base text-white">Strict Discretion</h4>
            <p className="text-[11px] text-gray-500 leading-relaxed">
              All discussions, transactions, and user profiles are protected under absolute confidentiality agreements.
            </p>
          </div>
          <div className="border border-dark-border p-6 rounded space-y-3">
            <Award className="h-6 w-6 text-gold" />
            <h4 className="font-serif text-base text-white">Exquisite Vetting</h4>
            <p className="text-[11px] text-gray-500 leading-relaxed">
              We reject 92% of submissions to list. Only properties matching strict architectural and aesthetic guidelines are approved.
            </p>
          </div>
          <div className="border border-dark-border p-6 rounded space-y-3">
            <Landmark className="h-6 w-6 text-gold" />
            <h4 className="font-serif text-base text-white">Global Portfolio</h4>
            <p className="text-[11px] text-gray-500 leading-relaxed">
              Direct access to off-market private islands, luxury city penthouses, and historical estates.
            </p>
          </div>
          <div className="border border-dark-border p-6 rounded space-y-3">
            <Gem className="h-6 w-6 text-gold" />
            <h4 className="font-serif text-base text-white">Private Concierge</h4>
            <p className="text-[11px] text-gray-500 leading-relaxed">
              Enjoy 24/7 direct chat support, automated visit scheduling, and local luxury transport details.
            </p>
          </div>
        </div>
      </section>

      {/* Team / Private Concierge */}
      <section id="team" className="py-24 bg-dark-lighter border-t border-dark-border px-6 md:px-12">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center space-y-4">
            <span className="text-xs font-bold tracking-[0.4em] text-gold uppercase block">THE CONCIERGE</span>
            <h2 className="font-serif text-3xl md:text-5xl font-light text-white">Our Private Brokers</h2>
            <p className="text-gray-400 font-light text-xs max-w-sm mx-auto leading-relaxed">
              Dedicated professionals combining years of high-end transaction experience with deep local market insights.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Member 1 */}
            <div className="glass-panel border border-dark-border overflow-hidden rounded group">
              <div className="h-80 w-full overflow-hidden relative">
                <img
                  src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80"
                  alt="Julian Vance - Founder & CEO"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6">
                <h4 className="font-serif text-lg text-white font-medium">Julian Vance</h4>
                <p className="text-[10px] text-gold tracking-widest uppercase font-bold mt-1">FOUNDER & PARTNER</p>
              </div>
            </div>

            {/* Member 2 */}
            <div className="glass-panel border border-dark-border overflow-hidden rounded group">
              <div className="h-80 w-full overflow-hidden relative">
                <img
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80"
                  alt="Victoria Sterling - Managing Director"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6">
                <h4 className="font-serif text-lg text-white font-medium">Victoria Sterling</h4>
                <p className="text-[10px] text-gold tracking-widest uppercase font-bold mt-1">MANAGING PARTNER</p>
              </div>
            </div>

            {/* Member 3 */}
            <div className="glass-panel border border-dark-border overflow-hidden rounded group">
              <div className="h-80 w-full overflow-hidden relative">
                <img
                  src="https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80"
                  alt="Marcus Finch - Senior Broker"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6">
                <h4 className="font-serif text-lg text-white font-medium">Marcus Finch</h4>
                <p className="text-[10px] text-gold tracking-widest uppercase font-bold mt-1">EXECUTIVE BROKER</p>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default About;
