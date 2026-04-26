import React from 'react';

const StorefrontHeader: React.FC<{ onAdminClick: () => void }> = ({ onAdminClick }) => {
  return (
    <div className="flex flex-col w-full sticky top-0 z-50">
      {/* Verification Banner */}
      <div className="bg-[#FFD700] text-black text-[10px] font-bold uppercase tracking-widest py-2 px-4 text-center">
        This store is currently undergoing verification. Please review all items before purchasing.
      </div>
      
      <header className="w-full bg-white/90 backdrop-blur-md border-b border-outline-variant/10">
        <nav className="max-w-7xl mx-auto flex justify-between items-center px-8 h-20 relative">
          {/* Left Navigation */}
          <div className="flex items-center gap-8">
            <div className="hidden md:flex gap-8">
              <a className="text-on-surface border-b border-primary pb-1 blueprint-label !text-[10px]" href="#">Shop</a>
              <a className="text-on-surface-variant hover:opacity-70 transition-opacity blueprint-label !text-[10px]" href="#">Categories</a>
              <a className="text-on-surface-variant hover:opacity-70 transition-opacity blueprint-label !text-[10px]" href="#">About</a>
            </div>
          </div>

          {/* Centered Logo */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <button onClick={onAdminClick} className="text-2xl font-black tracking-tighter text-on-surface">Vendly</button>
          </div>

          {/* Right Navigation */}
          <div className="flex items-center gap-6">
            <div className="relative hidden lg:block">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-lg">search</span>
              <input 
                className="bg-transparent border-b border-outline-variant/20 focus:border-primary focus:ring-0 text-[10px] uppercase tracking-[0.1em] pl-10 pr-4 py-2 w-48 transition-all" 
                placeholder="SEARCH" 
                type="text" 
              />
            </div>
            <button className="hover:opacity-70 transition-opacity flex items-center relative">
              <span className="material-symbols-outlined">shopping_bag</span>
              <span className="absolute -top-1 -right-1 bg-primary text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-bold">0</span>
            </button>
          </div>
        </nav>
      </header>
    </div>
  );
};

export default StorefrontHeader;
