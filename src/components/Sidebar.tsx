import React from 'react';
import { cn } from '@/src/lib/utils';
import { View } from '@/src/types';
import { Link, useLocation } from 'react-router-dom';

interface SidebarProps {
  currentView: View; // 'admin' | 'client' | 'reseller'
  onViewChange?: (view: View) => void; // Keep for interface compatibility if needed
  isOpen: boolean;
  onClose: () => void;
}

interface NavItemProps {
  id: string;
  label: string;
  icon: string;
  active: boolean;
  to: string;
  onClick?: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ label, icon, active, to, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    className={cn(
      "flex items-center w-full px-3 py-2 transition-all duration-100 group",
      active
        ? "text-primary font-bold border-r-2 border-primary bg-surface-container-low"
        : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low"
    )}
  >
    <span className="material-symbols-outlined mr-3 text-[20px]">{icon}</span>
    <span className="uppercase tracking-[0.1em] text-[11px] font-semibold">{label}</span>
  </Link>
);

const Sidebar: React.FC<SidebarProps> = ({ currentView, isOpen, onClose }) => {
  const location = useLocation();
  const isAdmin = currentView === 'admin';
  const isClient = currentView === 'client';
  const isReseller = currentView === 'reseller';

  // Base path based on role
  const basePath = isAdmin ? '/dashboard/owner' : (isClient ? '/dashboard/client' : '/dashboard/reseller');

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', to: basePath, role: isAdmin ? 'admin' : (isClient ? 'client' : 'reseller') },
    { id: 'onboarding', label: 'Store Setup', icon: 'assignment', to: '/onboarding', role: 'client' },
    { id: 'customizer', label: 'Appearance', icon: 'palette', to: '/customizer', role: 'client' },
    { id: 'vendors', label: 'Vendors', icon: 'store', to: `${basePath}/vendors`, role: 'admin' },
    { id: 'products', label: 'Products', icon: 'inventory_2', to: `${basePath}/products`, role: 'client' },
    { id: 'resellers', label: 'Resellers', icon: 'group', to: `${basePath}/resellers`, role: 'client' },
    { id: 'catalog', label: 'Product Catalog', icon: 'inventory_2', to: `${basePath}/catalog`, role: 'reseller' },
    { id: 'network', label: 'Reseller Network', icon: 'hub', to: `${basePath}/network`, role: 'admin' },
  ];

  const salesItems = [
    { id: 'orders', label: 'Orders', icon: 'shopping_cart', to: `${basePath}/orders` },
    { id: 'payouts', label: 'Payouts', icon: 'payments', to: `${basePath}/payouts` },
  ];

  const growthItems = [
    { id: 'referrals', label: 'Referrals', icon: 'share', to: `${basePath}/referrals` },
    { id: 'campaigns', label: 'Campaigns', icon: 'campaign', to: `${basePath}/campaigns` },
    { id: 'discounts', label: 'Discounts', icon: 'sell', to: `${basePath}/discounts` },
  ];

  const systemItems = [
    { id: 'audit', label: 'Audit Logs', icon: 'history_edu', to: `${basePath}/audit` },
    { id: 'settings', label: 'Settings', icon: 'settings', to: `${basePath}/settings` },
  ];

  const filteredMenuItems = menuItems.filter(item => !item.role || (item.role === 'admin' && isAdmin) || (item.role === 'client' && isClient) || (item.role === 'reseller' && isReseller));

  return (
    <>
      {/* Mobile Overlay */}
      <div
        className={cn(
          "fixed inset-0 bg-on-surface/40 backdrop-blur-sm z-[60] lg:hidden transition-opacity duration-300",
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      <aside className={cn(
        "flex flex-col h-full w-64 fixed left-0 top-0 bg-[#FAFBFA] border-r border-outline-variant/20 z-[70] transition-transform duration-300 lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="px-6 py-8 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tighter text-on-surface">Vendly</h1>
            <p className="text-[10px] uppercase tracking-[0.1em] font-semibold text-secondary mt-1">
              {isAdmin ? 'Platform Owner' : (isClient ? 'Business Owner' : 'Independent Seller')}
            </p>
          </div>
          <button onClick={onClose} className="lg:hidden text-outline hover:text-on-surface">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 space-y-1 custom-scrollbar">
          <p className="px-3 text-[9px] uppercase tracking-[0.2em] font-bold text-outline-variant mb-2">Main Menu</p>
          {filteredMenuItems.map((item) => (
            <NavItem
              key={item.id}
              id={item.id}
              label={item.label}
              icon={item.icon}
              active={
                (item.id === 'dashboard' && location.pathname === item.to) ||
                (location.pathname.includes(item.id))
              }
              to={item.to}
              onClick={onClose}
            />
          ))}

          <div className="h-4" />
          <p className="px-3 text-[9px] uppercase tracking-[0.2em] font-bold text-outline-variant mb-2">Sales & Finance</p>
          {salesItems.map((item) => (
            <NavItem
              key={item.id}
              id={item.id}
              label={item.label}
              icon={item.icon}
              active={location.pathname.includes(item.id)}
              to={item.to}
              onClick={onClose}
            />
          ))}

          {isAdmin && (
            <>
              <div className="h-4" />
              <p className="px-3 text-[9px] uppercase tracking-[0.2em] font-bold text-outline-variant mb-2">Growth & Marketing</p>
              {growthItems.map((item) => (
                <NavItem
                  key={item.id}
                  id={item.id}
                  label={item.label}
                  icon={item.icon}
                  active={location.pathname.includes(item.id)}
                  to={item.to}
                  onClick={onClose}
                />
              ))}

              <div className="h-4" />
              <p className="px-3 text-[9px] uppercase tracking-[0.2em] font-bold text-outline-variant mb-2">Systems</p>
              {systemItems.map((item) => (
                <NavItem
                  key={item.id}
                  id={item.id}
                  label={item.label}
                  icon={item.icon}
                  active={location.pathname.includes(item.id)}
                  to={item.to}
                  onClick={onClose}
                />
              ))}
            </>
          )}
        </nav>

        <div className="p-4 border-t border-outline-variant/20 bg-surface-container-low">
          <div className="flex items-center gap-3 mb-4">
            <img
              alt="User"
              className="w-10 h-10 rounded bg-white object-cover grayscale"
              src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
            />
            <div className="overflow-hidden">
              <p className="text-sm font-bold truncate">{isAdmin ? 'A. Vandelay' : (isClient ? 'Vendor Admin' : 'Kofi Mensah')}</p>
              <p className="text-[10px] blueprint-label text-primary opacity-70">{isAdmin ? 'Platform Owner' : (isClient ? 'Business Owner' : 'Reseller')}</p>
            </div>
          </div>
          <div className="space-y-1">
            {/* View Store valid for Client and Reseller */}
            {!isAdmin && (
              <Link
                to="/storefront"
                onClick={onClose}
                className="flex items-center w-full px-2 py-1 text-on-surface-variant text-xs hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-sm mr-2">storefront</span>
                <span>View Store</span>
              </Link>
            )}

            <Link
              to="/auth/login"
              onClick={onClose}
              className="flex items-center w-full px-2 py-1 text-error text-xs opacity-80 hover:opacity-100"
            >
              <span className="material-symbols-outlined text-sm mr-2">logout</span>
              <span>Logout</span>
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
