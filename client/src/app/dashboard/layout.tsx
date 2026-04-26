'use client';

import React, { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const getTitle = () => {
    if (pathname.includes('owner')) return 'Admin Console';
    if (pathname.includes('client')) return 'Business Dashboard';
    if (pathname.includes('reseller')) return 'Reseller Portal';
    return 'Dashboard';
  };

  const getUserRole = () => {
    if (pathname.includes('owner')) return 'PLATFORM OWNER';
    if (pathname.includes('client')) return 'BUSINESS OWNER';
    if (pathname.includes('reseller')) return 'RESELLER';
    return 'USER';
  };
  
  const getCurrentView = () => {
    if (pathname.includes('owner')) return 'admin';
    if (pathname.includes('client')) return 'client';
    if (pathname.includes('reseller')) return 'reseller';
    return 'admin';
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col bg-background overflow-x-hidden">
        <Sidebar 
          currentView={getCurrentView() as any} 
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
        <div className="lg:ml-64 flex-1 flex flex-col min-w-0">
          <TopBar 
            title={getTitle()} 
            userName={pathname.includes('owner') ? 'A. Vandelay' : (pathname.includes('client') ? 'Vendor Admin' : 'Kofi Mensah')}
            userRole={getUserRole()}
            onMenuClick={() => setIsSidebarOpen(true)}
          />
          <main className="flex-1 overflow-x-hidden">
            {children}
          </main>
          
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
                  <li><Link className="text-[11px] text-on-surface-variant hover:text-primary transition-colors" href="#">Privacy Policy</Link></li>
                  <li><Link className="text-[11px] text-on-surface-variant hover:text-primary transition-colors" href="#">Terms of Service</Link></li>
                  <li><Link className="text-[11px] text-on-surface-variant hover:text-primary transition-colors" href="#">SLA Agreement</Link></li>
                </ul>
              </div>
              <div className="col-span-1">
                <p className="text-[11px] font-bold uppercase tracking-widest text-on-surface mb-4">Support</p>
                <ul className="space-y-2">
                  <li><Link className="text-[11px] text-on-surface-variant hover:text-primary transition-colors" href="#">Documentation</Link></li>
                  <li><Link className="text-[11px] text-on-surface-variant hover:text-primary transition-colors" href="#">Help Center</Link></li>
                  <li><Link className="text-[11px] text-on-surface-variant hover:text-primary transition-colors" href="#">Contact Engineering</Link></li>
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
    </ProtectedRoute>
  );
}
