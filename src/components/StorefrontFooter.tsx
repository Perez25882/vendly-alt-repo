import React from 'react';

const StorefrontFooter: React.FC = () => {
  return (
    <footer className="w-full border-t border-outline-variant/20 bg-surface-container-low">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 px-12 py-20 max-w-7xl mx-auto">
        {/* Brand Column */}
        <div className="flex flex-col gap-6">
          <span className="text-sm font-bold uppercase tracking-widest text-on-surface">Vendly</span>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            The all-in-one multivendor platform. Empowering vendors to sell more, grow faster, and earn bigger.
          </p>
          <div className="flex gap-4 mt-4">
            <span className="material-symbols-outlined text-on-surface-variant text-lg cursor-pointer hover:text-primary">public</span>
            <span className="material-symbols-outlined text-on-surface-variant text-lg cursor-pointer hover:text-primary">share</span>
          </div>
        </div>
        
        {/* Links Column 1 */}
        <div className="flex flex-col gap-4">
          <span className="blueprint-label text-on-surface mb-2">Shop</span>
          <a className="text-xs text-on-surface-variant hover:text-primary transition-colors" href="#">New Arrivals</a>
          <a className="text-xs text-on-surface-variant hover:text-primary transition-colors" href="#">Best Sellers</a>
          <a className="text-xs text-on-surface-variant hover:text-primary transition-colors" href="#">Limited Editions</a>
          <a className="text-xs text-on-surface-variant hover:text-primary transition-colors" href="#">Archive</a>
        </div>
        
        {/* Links Column 2 */}
        <div className="flex flex-col gap-4">
          <span className="blueprint-label text-on-surface mb-2">Information</span>
          <a className="text-xs text-on-surface-variant hover:text-primary transition-colors" href="#">About Us</a>
          <a className="text-xs text-on-surface-variant hover:text-primary transition-colors" href="#">Shipping & Returns</a>
          <a className="text-xs text-on-surface-variant hover:text-primary transition-colors" href="#">Contact</a>
          <a className="text-xs text-on-surface-variant hover:text-primary transition-colors" href="#">Privacy Policy</a>
        </div>
        
        {/* Newsletter Column */}
        <div className="flex flex-col gap-4">
          <span className="blueprint-label text-on-surface mb-2">Inner Circle</span>
          <p className="text-xs text-on-surface-variant leading-relaxed mb-2">
            Get exclusive deals and vendor updates delivered to your inbox.
          </p>
          <div className="relative group">
            <input 
              className="bg-transparent border-b border-outline-variant/40 focus:border-primary focus:ring-0 text-[10px] uppercase tracking-[0.1em] w-full py-2 placeholder:text-outline-variant/60" 
              placeholder="EMAIL ADDRESS" 
              type="email" 
            />
            <button className="absolute right-0 bottom-2 text-primary font-bold hover:translate-x-1 transition-transform">
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-12 py-8 border-t border-outline-variant/10 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-[10px] uppercase tracking-widest text-on-surface-variant">© 2024 Vendly. All rights reserved.</p>
        <div className="flex gap-8">
          <span className="text-[9px] uppercase tracking-[0.2em] text-on-surface-variant">Measured for Excellence</span>
        </div>
      </div>
    </footer>
  );
};

export default StorefrontFooter;
