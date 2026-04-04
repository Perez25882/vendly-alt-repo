import React, { useState } from 'react';
import { Routes, Route, useLocation, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import OwnerDashboard from './views/OwnerDashboard';
import ClientDashboard from './views/ClientDashboard';
import ResellerDashboard from './views/ResellerDashboard';
import Storefront from './views/Storefront';
import Onboarding from './views/Onboarding';
import Customizer from './views/Customizer';
import LandingPage from './views/LandingPage';
import PricingPage from './views/PricingPage';
import Auth from './views/Auth';
import ResellerInvite from './views/ResellerInvite';
import StorefrontHeader from './components/StorefrontHeader';
import StorefrontFooter from './components/StorefrontFooter';

// Layout wrapper for dashboard views
const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const getTitle = () => {
    if (location.pathname.includes('owner')) return 'Admin Console';
    if (location.pathname.includes('client')) return 'Business Dashboard';
    if (location.pathname.includes('reseller')) return 'Reseller Portal';
    return 'Dashboard';
  };

  const getUserRole = () => {
    if (location.pathname.includes('owner')) return 'PLATFORM OWNER';
    if (location.pathname.includes('client')) return 'BUSINESS OWNER';
    if (location.pathname.includes('reseller')) return 'RESELLER';
    return 'USER';
  };
  
  // Since Sidebar requires currentView string prop
  const getCurrentView = () => {
    if (location.pathname.includes('owner')) return 'admin';
    if (location.pathname.includes('client')) return 'client';
    if (location.pathname.includes('reseller')) return 'reseller';
    return 'admin';
  };

  return (
    <div className="min-h-screen flex flex-col bg-background overflow-x-hidden">
      <Sidebar 
        currentView={getCurrentView() as any} 
        onViewChange={(view) => {
          setIsSidebarOpen(false);
          if (view === 'admin') navigate('/dashboard/owner');
          else if (view === 'client') navigate('/dashboard/client');
          else if (view === 'reseller') navigate('/dashboard/reseller');
        }} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <div className="lg:ml-64 flex-1 flex flex-col min-w-0">
        <TopBar 
          title={getTitle()} 
          userName={location.pathname.includes('owner') ? 'A. Vandelay' : (location.pathname.includes('client') ? 'Vendor Admin' : 'Kofi Mensah')}
          userRole={getUserRole()}
          onMenuClick={() => setIsSidebarOpen(true)}
        />
        <main className="flex-1 overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
        
        {/* Shared Dashboard Footer */}
        <footer className="mt-auto border-t border-outline-variant/20 bg-surface-container-low">
          <div className="max-w-[1600px] mx-auto px-6 lg:px-12 py-8 grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="col-span-1">
              <p className="text-sm font-bold uppercase tracking-widest text-on-surface mb-4">Vendly</p>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                The all-in-one multivendor platform for modern sellers. Empowering vendors to grow and thrive.
              </p>
              <p className="text-[9px] font-mono text-primary mt-4 font-bold uppercase tracking-widest">Version v2.4.1 [Stable]</p>
            </div>
            <div className="col-span-1">
              <p className="text-[11px] font-bold uppercase tracking-widest text-on-surface mb-4">Platform</p>
              <ul className="space-y-2">
                <li><Link className="text-[11px] text-on-surface-variant hover:text-primary transition-colors" to="#">Privacy Policy</Link></li>
                <li><Link className="text-[11px] text-on-surface-variant hover:text-primary transition-colors" to="#">Terms of Service</Link></li>
                <li><Link className="text-[11px] text-on-surface-variant hover:text-primary transition-colors" to="#">SLA Agreement</Link></li>
              </ul>
            </div>
            <div className="col-span-1">
              <p className="text-[11px] font-bold uppercase tracking-widest text-on-surface mb-4">Support</p>
              <ul className="space-y-2">
                <li><Link className="text-[11px] text-on-surface-variant hover:text-primary transition-colors" to="#">Documentation</Link></li>
                <li><Link className="text-[11px] text-on-surface-variant hover:text-primary transition-colors" to="#">Help Center</Link></li>
                <li><Link className="text-[11px] text-on-surface-variant hover:text-primary transition-colors" to="#">Contact Engineering</Link></li>
              </ul>
            </div>
            <div className="col-span-1 text-right">
              <p className="text-[11px] text-on-surface-variant mb-4">© {new Date().getFullYear()} Vendly. All rights reserved.</p>
              <div className="flex justify-end gap-4">
                <div className="w-8 h-8 flex items-center justify-center border border-outline-variant/40 hover:border-primary transition-colors text-on-surface-variant hover:text-primary cursor-pointer">
                  <span className="material-symbols-outlined text-lg">terminal</span>
                </div>
                <div className="w-8 h-8 flex items-center justify-center border border-outline-variant/40 hover:border-primary transition-colors text-on-surface-variant hover:text-primary cursor-pointer">
                  <span className="material-symbols-outlined text-lg">database</span>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

// Layout wrapper for fullscreen pages with transitions
const FullPageLayout: React.FC<{ children: React.ReactNode, hideStorefrontChrome?: boolean }> = ({ children, hideStorefrontChrome }) => {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {!hideStorefrontChrome && location.pathname.includes('storefront') && <StorefrontHeader onAdminClick={() => navigate('/auth/login')} />}
      <main className="flex-1 overflow-x-hidden relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
      {!hideStorefrontChrome && location.pathname.includes('storefront') && <StorefrontFooter />}
    </div>
  );
};

export default function App() {
  const navigate = useNavigate();
  
  return (
    <Routes>
      <Route path="/" element={
        <FullPageLayout hideStorefrontChrome>
          <LandingPage onNavigate={(v) => {
            if (v === 'admin') navigate('/auth/login?role=owner');
            else navigate(`/${v}`);
          }} />
        </FullPageLayout>
      } />
      <Route path="/pricing" element={<FullPageLayout hideStorefrontChrome><PricingPage /></FullPageLayout>} />
      <Route path="/auth/login" element={<FullPageLayout hideStorefrontChrome><Auth mode="login" /></FullPageLayout>} />
      <Route path="/auth/signup" element={<FullPageLayout hideStorefrontChrome><Auth mode="signup" /></FullPageLayout>} />
      <Route path="/:clientId/signup" element={<FullPageLayout hideStorefrontChrome><ResellerInvite /></FullPageLayout>} />
      
      {/* Setup views that had internal navigation props */}
      <Route path="/onboarding" element={<FullPageLayout hideStorefrontChrome><Onboarding onComplete={() => navigate('/dashboard/client')} /></FullPageLayout>} />
      <Route path="/customizer" element={<FullPageLayout hideStorefrontChrome><Customizer onComplete={() => navigate('/dashboard/owner')} /></FullPageLayout>} />
      
      <Route path="/storefront" element={<FullPageLayout><Storefront /></FullPageLayout>} />
      
      {/* Dashboard Routes */}
      <Route path="/dashboard/owner" element={
        <DashboardLayout>
          <OwnerDashboard />
        </DashboardLayout>
      } />
      <Route path="/dashboard/client" element={
        <DashboardLayout>
          <ClientDashboard />
        </DashboardLayout>
      } />
      <Route path="/dashboard/reseller" element={
        <DashboardLayout>
          <ResellerDashboard />
        </DashboardLayout>
      } />
      
      {/* Redirects or Fallbacks */}
      <Route path="*" element={
        <FullPageLayout hideStorefrontChrome>
          <LandingPage onNavigate={(v) => {
             if (v === 'admin') navigate('/auth/login?role=owner');
             else navigate(`/${v}`);
          }} />
        </FullPageLayout>
      } />
    </Routes>
  );
}
