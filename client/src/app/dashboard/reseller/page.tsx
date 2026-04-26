'use client';
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useResellerMetrics, useAvailableProducts } from '@/hooks/api/useDashboard';
import { Product } from '@/types';
import api from '@/lib/api';

const ResellerDashboard: React.FC = () => {
  const { data: metrics } = useResellerMetrics();
  // Using a placeholder client ID for now. In reality, it would be fetched from the reseller's profile.
  const { data: availableProducts = [], isLoading: isProductsLoading } = useAvailableProducts('PLACEHOLDER_CLIENT_ID');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [customPrice, setCustomPrice] = useState<number>(0);

  const openPriceModal = (product: Product) => {
    setSelectedProduct(product);
    setCustomPrice(product.basePrice + 50); // Default markup
  };

  const handleAddToStore = async () => {
    if (selectedProduct) {
      try {
        await api.post('/reseller/set-price', {
          productId: selectedProduct.id,
          price: customPrice
        });
        alert('Price set successfully!');
        setSelectedProduct(null);
      } catch (err) {
        console.error('Failed to set price', err);
      }
    }
  };

  const margin = selectedProduct ? customPrice - selectedProduct.basePrice : 0;

  const performance = useMemo(() => ({
    totalEarnings: metrics?.totalEarnings?.toFixed(2) || '0.00',
    released: metrics?.released?.toFixed(2) || '0.00',
    pending: metrics?.pending?.toFixed(2) || '0.00',
    totalOrders: metrics?.totalOrders || 0,
    conversionRate: metrics?.conversionRate || '0.0%',
    growth: '+0% vs last month'
  }), [metrics]);

  return (
    <div className="p-4 sm:p-8 space-y-8 sm:space-y-12 max-w-7xl mx-auto w-full">
      <section>
        <span className="blueprint-label text-primary">Independent Seller</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tight-tracking mt-2">Reseller Hub</h1>
        <p className="text-outline mt-2 text-sm">Manage your storefront, track your earnings, and grow your network.</p>
      </section>

      <section className="space-y-6">
        <h2 className="text-[10px] uppercase tracking-[0.2em] font-bold text-secondary">My Performance</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2 bg-white p-6 sm:p-8 rounded-xl border border-outline-variant/20 flex flex-col justify-between shadow-sm">
            <div>
              <span className="blueprint-label text-primary/60">Total Earnings</span>
              <div className="text-3xl sm:text-5xl font-black tight-tracking mt-4">GHS {performance.totalEarnings}</div>
              <p className="text-[10px] text-outline mt-2 uppercase font-bold tracking-widest">
                GHS {performance.released} Released · GHS {performance.pending} Pending
              </p>
            </div>
            <div className="mt-6 sm:mt-8 flex gap-4">
              <button className="flex-1 sm:flex-initial bg-primary text-white px-8 py-4 rounded text-sm font-bold uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20">
                Withdraw
                <span className="material-symbols-outlined text-sm">payments</span>
              </button>
            </div>
          </div>

          <div className="bg-surface-container-low p-6 rounded-xl border border-outline-variant/10 flex flex-col justify-between">
            <div>
              <span className="blueprint-label text-primary/60">Total Orders</span>
              <div className="text-3xl font-black mt-4">{performance.totalOrders}</div>
            </div>
            <div className="mt-6 flex items-center gap-2 text-primary">
              <span className="material-symbols-outlined text-sm">trending_up</span>
              <span className="text-[10px] font-bold uppercase tracking-widest">{performance.growth}</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-outline-variant/20 shadow-sm flex flex-col justify-between">
            <div>
              <span className="blueprint-label text-primary/60">Conversion Rate</span>
              <div className="text-3xl font-black mt-4">{performance.conversionRate}</div>
            </div>
            <div className="w-full bg-surface-container mt-6 h-1 rounded-full overflow-hidden">
              <div className="bg-primary h-full w-[42%]" />
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-[10px] uppercase tracking-[0.2em] font-bold text-secondary">My Storefront</h2>
          <button className="text-[10px] font-bold uppercase tracking-widest text-primary hover:underline flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">open_in_new</span>
            Preview Store
          </button>
        </div>

        <div className="bg-on-surface text-white p-6 sm:p-8 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl">storefront</span>
            </div>
            <div>
              <p className="font-mono text-sm sm:text-base font-bold">{metrics?.storefrontUrl || 'vendly.io/s/...'}</p>
            </div>
          </div>
          <button className="w-full sm:w-auto px-8 py-3 bg-white text-on-surface rounded font-bold uppercase tracking-widest hover:bg-primary hover:text-white transition-all text-xs">
            Copy Store Link
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex justify-between items-end border-b border-outline-variant/20 pb-4">
              <h3 className="text-xl font-black tight-tracking">Product Catalogue</h3>
              <span className="text-[10px] text-outline font-bold uppercase tracking-widest">Available from Clients</span>
            </div>
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-4 sm:gap-6">
              {isProductsLoading ? (
                <div className="col-span-full py-8 text-center text-primary"><span className="material-symbols-outlined animate-spin text-2xl">autorenew</span></div>
              ) : availableProducts.length === 0 ? (
                <div className="col-span-full py-8 text-center text-outline text-xs">No products available from this client.</div>
              ) : availableProducts.map((product: any) => (
                <div key={product.id} className="group bg-white rounded-xl border border-outline-variant/20 overflow-hidden shadow-sm hover:shadow-md transition-all">
                  <div className="aspect-square bg-surface-container-low overflow-hidden relative">
                    <img
                      alt={product.name}
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                      src={product.image}
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-bold text-on-surface">
                      Base: GHS {product.basePrice?.toFixed(2) || '0.00'}
                    </div>
                  </div>
                  <div className="p-6 space-y-4">
                    <h3 className="font-bold text-lg">{product.name}</h3>
                    <button
                      onClick={() => openPriceModal(product)}
                      className="w-full bg-surface-container text-on-surface py-3 blueprint-label hover:bg-primary hover:text-white transition-all"
                    >
                      Set Price & List
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            <section className="space-y-6">
              <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-secondary">My Clients</h3>
              <div className="bg-white rounded-xl border border-outline-variant/20 p-6 shadow-sm space-y-6">
                <div className="space-y-4">
                  {[
                    { name: 'Fashion Hub', sales: 124 },
                    { name: 'Electro Gadgets', sales: 32 },
                  ].map((client, i) => (
                    <div key={i} className="flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-surface-container rounded flex items-center justify-center text-[10px] font-black">
                          {client.name[0]}
                        </div>
                        <p className="text-sm font-bold group-hover:text-primary transition-colors cursor-pointer">{client.name}</p>
                      </div>
                      <span className="text-[10px] font-bold text-outline uppercase tracking-widest">{client.sales} Sold</span>
                    </div>
                  ))}
                </div>
                <button className="w-full py-4 border-2 border-dashed border-outline-variant/30 text-[10px] font-bold uppercase tracking-widest text-outline hover:border-primary hover:text-primary transition-all rounded-xl flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-sm">add_circle</span>
                  Join New Client
                </button>
              </div>
            </section>

            <section className="space-y-6">
              <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-secondary">Account Settings</h3>
              <div className="grid grid-cols-2 gap-4">
                <button className="p-6 bg-white border border-outline-variant/20 rounded-xl hover:border-primary transition-colors group">
                  <span className="material-symbols-outlined text-secondary group-hover:text-primary mb-4">person</span>
                  <p className="text-[10px] font-bold uppercase tracking-widest">Profile</p>
                </button>
                <button className="p-6 bg-white border border-outline-variant/20 rounded-xl hover:border-primary transition-colors group">
                  <span className="material-symbols-outlined text-secondary group-hover:text-primary mb-4">account_balance</span>
                  <p className="text-[10px] font-bold uppercase tracking-widest">Payouts</p>
                </button>
              </div>
            </section>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="absolute inset-0 bg-on-surface/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-3xl p-6 sm:p-12 max-w-xl w-full shadow-2xl border border-outline-variant/10 overflow-y-auto max-h-[90vh]"
            >
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-6 sm:top-8 right-6 sm:right-8 text-outline hover:text-on-surface transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>

              <div className="text-center mb-8 sm:mb-10">
                <h3 className="text-2xl sm:text-3xl font-black tight-tracking mb-2">Set Your Selling Price</h3>
                <p className="text-outline text-xs sm:text-sm">You earn the margin between your price and the base price.</p>
              </div>

              <div className="space-y-6 sm:space-y-8">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between p-4 sm:p-6 bg-surface-container-low rounded-2xl gap-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-widest font-bold text-secondary">Base Price</p>
                    <p className="text-lg sm:text-xl font-black">GHS {selectedProduct.basePrice.toFixed(2)}</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-[10px] uppercase tracking-widest font-bold text-secondary">Your Margin</p>
                    <p className="text-lg sm:text-xl font-black text-primary">GHS {margin.toFixed(2)}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-secondary">Your Selling Price (GHS)</label>
                  <div className="relative">
                    <input
                      type="number"
                      min={selectedProduct.basePrice}
                      value={customPrice}
                      onChange={(e) => setCustomPrice(Number(e.target.value))}
                      className="w-full p-4 sm:p-6 bg-white border-2 border-primary rounded-2xl text-xl sm:text-2xl font-black focus:ring-0 transition-all outline-none"
                    />
                    <span className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 text-primary font-bold">GHS</span>
                  </div>
                  <p className="text-[10px] text-outline italic">Must be greater than or equal to the base price.</p>
                </div>

                <button
                  onClick={handleAddToStore}
                  className="w-full py-4 sm:py-5 bg-primary text-white rounded-2xl font-bold uppercase tracking-widest hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 text-xs sm:text-sm"
                >
                  Add to My Storefront
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ResellerDashboard;

