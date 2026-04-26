'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const products = [
  { id: '1', name: 'Minimalist Desk Lamp', category: 'Lighting', price: 245.00, image: 'https://images.unsplash.com/photo-1534073828943-f801091bb18c?auto=format&fit=crop&q=80&w=800' },
  { id: '2', name: 'Concrete Lounge Chair', category: 'Furniture', price: 1200.00, image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&q=80&w=800' },
  { id: '3', name: 'Precision Drafting Kit', category: 'Instruments', price: 185.00, image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800' },
  { id: '4', name: 'Modular Storage Unit', category: 'Storage', price: 890.00, image: 'https://images.unsplash.com/photo-1594488651083-29118f0459b6?auto=format&fit=crop&q=80&w=800' },
];

interface StorefrontProps {
  customSettings?: {
    primaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
    headingFont: string;
    bodyFont: string;
    heroTitle: string;
    heroSubtitle: string;
    heroImage: string;
  };
}

const Storefront: React.FC<StorefrontProps> = ({ customSettings }) => {
  const settings = customSettings || {
    primaryColor: '#476456',
    accentColor: '#5f7d6e',
    backgroundColor: '#ffffff',
    textColor: '#1a1c1a',
    headingFont: 'Inter',
    bodyFont: 'Inter',
    heroTitle: 'Premium Products, Delivered.',
    heroSubtitle: 'Established Excellence',
    heroImage: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=2000',
  };

  return (
    <div 
      className="bg-white text-on-surface font-sans selection:bg-primary selection:text-white overflow-x-hidden"
      style={{ 
        '--primary': settings.primaryColor,
        '--on-surface': settings.textColor,
        '--font-sans': settings.bodyFont,
        '--font-display': settings.headingFont
      } as any}
    >
      {/* Hero Section */}
      <section className="relative w-full h-[70vh] md:h-[85vh] flex items-center justify-center overflow-hidden">
        <motion.div 
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="absolute inset-0 z-0"
        >
          <img 
            alt="Store hero" 
            className="w-full h-full object-cover grayscale-[20%] contrast-[1.1]" 
            src={settings.heroImage} 
          />
          <div className="absolute inset-0 bg-black/20 mix-blend-multiply"></div>
        </motion.div>
        
        <div className="relative z-10 text-center px-6 max-w-5xl">
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-[10px] md:text-xs font-black uppercase tracking-[0.4em] text-white/80 mb-6"
          >
            {settings.heroSubtitle}
          </motion.p>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="text-white text-4xl md:text-6xl lg:text-8xl font-black tracking-tighter mb-10 leading-[0.95]" 
            style={{ fontFamily: settings.headingFont }}
          >
            {settings.heroTitle}
          </motion.h1>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <button 
              className="w-full sm:w-auto bg-white text-on-surface px-10 md:px-12 py-4 md:py-5 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-primary hover:text-white transition-all shadow-2xl"
              style={{ '--hover-bg': settings.primaryColor } as any}
            >
              Browse Collection
            </button>
          </motion.div>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="bg-[#FAFBFA] py-20 md:py-32 px-4 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 md:mb-24 gap-8">
            <div className="max-w-xl text-center md:text-left">
              <span className="text-primary text-[10px] font-black uppercase tracking-[0.4em] mb-4 block">Selection 01</span>
              <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-on-surface leading-tight">Curated Essentials</h2>
              <p className="mt-6 text-on-surface-variant leading-relaxed font-medium opacity-60">
                A curated collection of premium products for everyday living, chosen for quality, utility, and style.
              </p>
            </div>
            <a className="text-[10px] font-black uppercase tracking-[0.2em] text-on-surface border-b-2 border-primary hover:text-primary transition-colors pb-1" href="#">
              View Full Inventory
            </a>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 md:gap-x-8 gap-y-12 md:gap-y-16">
            {products.map((product, idx) => (
              <motion.div 
                key={product.id} 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="group cursor-pointer"
              >
                <div className="aspect-[3/4] bg-surface-container-lowest overflow-hidden mb-6 relative rounded-2xl md:rounded-3xl">
                  <img 
                    alt={product.name} 
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-1000" 
                    src={product.image} 
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                    <button className="bg-white text-on-surface px-8 py-3 text-[10px] font-black uppercase tracking-[0.2em] shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                      Quick Add
                    </button>
                  </div>
                </div>
                <div className="flex justify-between items-start px-2">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-primary mb-1">{product.category}</p>
                    <h3 className="text-sm font-black tracking-tight text-on-surface">{product.name}</h3>
                  </div>
                  <p className="text-sm font-black tracking-tighter text-on-surface">${product.price.toFixed(2)}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Brand Narrative Section */}
      <section className="py-20 md:py-40 px-4 md:px-12 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 md:gap-32 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative group"
          >
            <div className="aspect-square rounded-[3rem] overflow-hidden shadow-2xl">
              <img 
                alt="Interior detail" 
                className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-1000" 
                src="https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&q=80&w=1000" 
              />
            </div>
            <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-primary/10 rounded-full blur-[100px] -z-10" />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-primary text-[10px] font-black uppercase tracking-[0.4em] mb-6 block">Our Philosophy</span>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-on-surface mb-8 leading-[0.95]">
              Measured Beauty. <br/><span className="text-primary italic">Lasting Utility.</span>
            </h2>
            <p className="text-on-surface-variant text-base md:text-lg leading-relaxed mb-12 font-medium opacity-60">
              At Vendly, we believe in connecting great vendors with great customers. Our platform is built on trust, transparency, and growth — for every seller in our marketplace.
            </p>
            <div className="grid grid-cols-2 gap-8 md:gap-12 border-t border-outline-variant/20 pt-12">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-3">Integrity</p>
                <p className="text-xs text-on-surface-variant font-medium opacity-60 leading-relaxed">Every product is curated for quality, longevity, and customer satisfaction.</p>
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-3">Precision</p>
                <p className="text-xs text-on-surface-variant font-medium opacity-60 leading-relaxed">Vendors are vetted to ensure top-tier service and product quality.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Storefront;
