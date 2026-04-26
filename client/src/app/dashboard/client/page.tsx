'use client';
import React, { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { useClientMetrics, useClientResellers, useClientProducts } from '@/hooks/api/useDashboard';

const ClientDashboard: React.FC = () => {
  const { data: metrics, isLoading: isMetricsLoading } = useClientMetrics();
  const { data: resellers = [], isLoading: isResellersLoading } = useClientResellers();
  const { data: products = [], isLoading: isProductsLoading } = useClientProducts();
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteLink, setInviteLink] = useState('https://vendly.io/join/vendor-admin');
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const statCards = useMemo(() => [
    { label: 'Total Revenue', value: metrics?.totalRevenue ? `GHS ${metrics.totalRevenue.toFixed(2)}` : 'GHS 0.00', trend: '+15.2%', icon: 'payments' },
    { label: 'Payout Balance', value: metrics?.payoutBalance ? `GHS ${metrics.payoutBalance.toFixed(2)}` : 'GHS 0.00', trend: 'Available', icon: 'account_balance_wallet', action: 'Withdraw' },
    { label: 'Active Resellers', value: resellers?.length?.toString() || '0', trend: '+4', icon: 'groups' },
    { label: 'Total Orders', value: metrics?.totalOrders?.toString() || '0', trend: '+24%', icon: 'shopping_cart' },
  ], [metrics, resellers.length]);

  return (
    <div className="p-4 sm:p-8 max-w-[1600px] mx-auto w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-8 sm:mb-12">
        <div>
          <h2 className="text-3xl sm:text-4xl font-black text-on-surface tight-tracking mb-1">Business Overview</h2>
          <p className="text-secondary text-sm font-medium">Manage your products, resellers, and track your business growth.</p>
        </div>
        <button
          onClick={() => setShowInviteModal(true)}
          className="w-full sm:w-auto bg-primary text-white px-6 sm:px-8 py-4 rounded-sm font-bold uppercase tracking-widest hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-3"
        >
          <span className="material-symbols-outlined">person_add</span>
          Recruit Resellers
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8 sm:mb-12">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-white p-6 border border-outline-variant/20 rounded-xl shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-secondary">{stat.label}</p>
                <span className="material-symbols-outlined text-primary/40">{stat.icon}</span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-black text-on-surface tight-tracking">{stat.value}</span>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className={`text-[9px] font-bold uppercase tracking-widest text-primary`}>{stat.trend}</span>
              {stat.action && (
                <button className="text-[9px] font-bold text-white bg-on-surface px-3 py-1 rounded uppercase tracking-widest hover:bg-primary transition-colors">
                  {stat.action}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <section className="mb-8 sm:mb-12">
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <div className="flex items-baseline gap-6">
            <h3 className="text-[11px] sm:text-[12px] uppercase tracking-[0.2em] font-bold text-on-surface">Product Management</h3>
            <div className="flex gap-4">
              <button className="text-[9px] font-bold uppercase tracking-widest text-secondary hover:text-primary flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">upload_file</span>
                Bulk Upload
              </button>
            </div>
          </div>
          <button className="text-[10px] font-bold uppercase tracking-widest text-primary hover:underline flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">add</span>
            Add New
          </button>
        </div>
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {isProductsLoading ? (
            <div className="col-span-full py-12 flex justify-center"><span className="material-symbols-outlined animate-spin text-primary text-3xl">autorenew</span></div>
          ) : products.length === 0 ? (
            <div className="col-span-full py-12 text-center border-2 border-dashed border-outline-variant/30 rounded-xl bg-surface-container-low/30">
               <p className="text-on-surface-variant font-medium text-sm">No products found. Add your first product.</p>
            </div>
          ) : products.map((product: any, i: number) => (
            <div key={i} className="bg-white border border-outline-variant/20 rounded-xl overflow-hidden group shadow-sm hover:shadow-md transition-all">
              <div className="aspect-square bg-surface-container-low overflow-hidden relative">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm hover:text-primary transition-colors">
                    <span className="material-symbols-outlined text-sm">edit</span>
                  </button>
                  <button className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm hover:text-secondary transition-colors">
                    <span className="material-symbols-outlined text-sm">delete</span>
                  </button>
                </div>
                {product.lowStock && (
                  <div className="absolute bottom-0 left-0 right-0 bg-error/90 text-white text-[9px] font-bold uppercase tracking-widest py-1.5 text-center px-4">
                    Low Stock Alert: {product.stock} units
                  </div>
                )}
              </div>
              <div className="p-6">
                <h4 className="font-bold text-on-surface mb-1">{product.name}</h4>
                <div className="flex justify-between items-center">
                  <p className="text-sm font-black text-primary">GHS {product.price?.toFixed(2) || product.basePrice?.toFixed(2) || '0.00'}</p>
                  <p className={`text-[10px] font-bold uppercase tracking-widest ${product.lowStock ? 'text-error' : 'text-outline'}`}>
                    {product.stock} in stock
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-12 gap-6 sm:gap-8 mb-8 sm:mb-12">
        <div className="col-span-12 lg:col-span-8">
          <div className="bg-white border border-outline-variant/20 rounded-xl p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
              <h3 className="text-[11px] sm:text-[12px] uppercase tracking-[0.2em] font-bold text-on-surface">Sales Performance</h3>
              <div className="flex gap-2">
                <button className="px-3 py-1 text-[9px] font-bold uppercase tracking-widest bg-primary/10 text-primary rounded">Daily</button>
                <button className="px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-outline hover:bg-surface-container rounded transition-all">Weekly</button>
              </div>
            </div>
            <div className="h-[250px] sm:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics?.salesData || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E0E0E0" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fontWeight: 700, fill: '#666' }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fontWeight: 700, fill: '#666' }}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #E0E0E0', borderRadius: '8px', fontSize: '10px', fontWeight: 'bold' }}
                    cursor={{ fill: 'rgba(71, 100, 86, 0.05)' }}
                  />
                  <Bar dataKey="sales" fill="#476456" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          <div className="bg-white border border-outline-variant/20 rounded-xl p-6 sm:p-8 shadow-sm flex flex-col flex-1">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-[11px] sm:text-[12px] uppercase tracking-[0.2em] font-bold text-on-surface">Reseller Oversight</h3>
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-bold uppercase tracking-widest text-secondary">Manual Approval</span>
                <div className="w-8 h-4 bg-primary/20 rounded-full relative cursor-pointer">
                  <div className="absolute right-0.5 top-0.5 w-3 h-3 bg-primary rounded-full shadow-sm" />
                </div>
              </div>
            </div>
            <div className="p-4 bg-surface-container-low rounded-lg mb-6 flex items-center justify-between border border-outline-variant/10">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary">link</span>
                <span className="text-[11px] font-bold text-on-surface">Your Recruiter Link</span>
              </div>
              <button
                onClick={copyToClipboard}
                className="text-[9px] font-bold text-primary uppercase tracking-widest hover:underline"
              >
                Copy Link
              </button>
            </div>
            <div className="space-y-6 flex-1">
              <h4 className="text-[9px] uppercase tracking-[0.2em] font-bold text-outline">Top Resellers</h4>
              {isResellersLoading ? (
                <div className="py-8 flex justify-center"><span className="material-symbols-outlined animate-spin text-primary">autorenew</span></div>
              ) : resellers.length === 0 ? (
                <div className="py-6 text-center text-on-surface-variant font-medium text-xs">No resellers recruited yet.</div>
              ) : resellers.slice(0, 3).map((reseller: any, i: number) => (
                <div key={i} className="flex items-center justify-between group cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-surface-container rounded-full flex items-center justify-center font-bold text-primary">
                      {reseller.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors">{reseller.name}</p>
                      <p className="text-[10px] text-outline uppercase tracking-widest font-bold">GHS {reseller.earnings?.toFixed(2) || '0.00'} Earnings</p>
                    </div>
                  </div>
                  <button className="text-[14px] material-symbols-outlined text-outline hover:text-error transition-colors">person_remove</button>
                </div>
              ))}
            </div>
            <button className="mt-8 w-full py-4 border border-outline-variant/20 text-[10px] font-bold uppercase tracking-widest hover:bg-surface-container transition-all rounded-lg">
              Manage All Resellers
            </button>
          </div>

          <div className="bg-on-surface text-white p-8 rounded-xl space-y-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -mr-16 -mt-16" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-primary mb-2">Storefront Controls</p>
              <h3 className="text-lg font-black tight-tracking mb-4">Branding & Preview</h3>
            </div>
            <div className="flex flex-col gap-3">
              <button className="w-full flex items-center justify-between p-3 bg-white/5 hover:bg-white/10 transition-colors rounded-lg group">
                <span className="text-[11px] font-bold uppercase tracking-widest">Brand Settings</span>
                <span className="material-symbols-outlined text-sm opacity-60 group-hover:opacity-100">palette</span>
              </button>
              <button className="w-full flex items-center justify-between p-3 bg-white/5 hover:bg-white/10 transition-colors rounded-lg group">
                <span className="text-[11px] font-bold uppercase tracking-widest">Live Store Preview</span>
                <span className="material-symbols-outlined text-sm opacity-60 group-hover:opacity-100">open_in_new</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showInviteModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowInviteModal(false)}
              className="absolute inset-0 bg-on-surface/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-3xl p-6 sm:p-12 max-w-xl w-full shadow-2xl border border-outline-variant/10 overflow-y-auto max-h-[90vh]"
            >
              <button
                onClick={() => setShowInviteModal(false)}
                className="absolute top-6 sm:top-8 right-6 sm:right-8 text-outline hover:text-on-surface transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>

              <div className="text-center mb-8 sm:mb-10">
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="material-symbols-outlined text-3xl sm:text-4xl text-primary">person_add</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black tight-tracking mb-2">Recruit Your Army</h3>
                <p className="text-outline text-xs sm:text-sm">Share this link with potential resellers to join your network.</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-secondary">Your Unique Invite Link</label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      readOnly
                      value={inviteLink}
                      className="flex-1 p-4 bg-surface-container-low border border-outline-variant/20 rounded-xl font-mono text-[10px] sm:text-xs font-bold truncate"
                    />
                    <button
                      onClick={copyToClipboard}
                      className={`px-6 py-4 sm:py-0 rounded-xl font-bold uppercase tracking-widest transition-all ${copied ? 'bg-primary text-white' : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                        }`}
                    >
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button className="flex items-center justify-center gap-3 p-4 bg-[#25D366] text-white rounded-xl font-bold uppercase tracking-widest hover:opacity-90 transition-all text-xs">
                    <span className="material-symbols-outlined text-lg">share</span>
                    WhatsApp
                  </button>
                  <button className="flex items-center justify-center gap-3 p-4 bg-[#1DA1F2] text-white rounded-xl font-bold uppercase tracking-widest hover:opacity-90 transition-all text-xs">
                    <span className="material-symbols-outlined text-lg">alternate_email</span>
                    Twitter
                  </button>
                </div>
              </div>

              <div className="mt-8 sm:mt-12 p-4 sm:p-6 bg-surface-container-low rounded-2xl border border-outline-variant/10">
                <div className="flex gap-4">
                  <span className="material-symbols-outlined text-primary text-xl">info</span>
                  <p className="text-[10px] sm:text-[11px] text-outline leading-relaxed">
                    Resellers who join via this link will be automatically linked to your business. You can approve them manually in the Reseller Management tab.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ClientDashboard;

