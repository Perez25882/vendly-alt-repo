import React from 'react';

interface TopBarProps {
  title: string;
  userName: string;
  userRole: string;
  onMenuClick: () => void;
}

const TopBar: React.FC<TopBarProps> = ({ title, userName, userRole, onMenuClick }) => {
  return (
    <header className="flex justify-between items-center w-full px-4 lg:px-8 h-16 bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-outline-variant/20">
      <div className="flex items-center gap-4 lg:gap-6">
        <button 
          onClick={onMenuClick}
          className="lg:hidden text-on-surface-variant hover:text-primary transition-colors"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
        <span className="text-lg lg:text-xl font-black text-on-surface tracking-tight truncate max-w-[150px] sm:max-w-none">{title}</span>
        <div className="relative group hidden xl:block">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-outline-variant">
            <span className="material-symbols-outlined text-[20px]">search</span>
          </span>
          <input 
            className="bg-surface-container-low border-none focus:ring-1 focus:ring-primary text-[10px] uppercase tracking-widest pl-10 pr-4 py-2 w-64 rounded-none" 
            placeholder="SEARCH SYSTEM..." 
            type="text" 
          />
        </div>
      </div>
      
      <div className="flex items-center gap-2 lg:gap-4">
        <div className="hidden sm:flex items-center px-3 py-1 bg-primary/10 border border-primary/20 rounded-full">
          <span className="w-2 h-2 rounded-full bg-primary mr-2"></span>
          <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Operational</span>
        </div>
        
        <button className="text-on-surface-variant hover:text-primary transition-colors">
          <span className="material-symbols-outlined">notifications</span>
        </button>
        
        <div className="flex items-center gap-2 lg:gap-3 pl-2 lg:pl-4 border-l border-outline-variant/20">
          <div className="text-right hidden xs:block">
            <p className="text-[10px] lg:text-[11px] font-bold text-on-surface leading-none">{userName}</p>
            <p className="text-[8px] lg:text-[9px] text-on-surface-variant font-medium tracking-tighter uppercase">{userRole}</p>
          </div>
          <img 
            alt="User" 
            className="w-7 h-7 lg:w-8 lg:h-8 rounded-none object-cover grayscale" 
            src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" 
          />
        </div>
      </div>
    </header>
  );
};

export default TopBar;
