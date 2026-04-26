'use client';
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';

export default function StoreSetupPage() {
  const queryClient = useQueryClient();
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showPaystackModal, setShowPaystackModal] = useState(false);
  const [paystackConfigured, setPaystackConfigured] = useState(false);

  // Form states
  const [productName, setProductName] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');

  // Fetch products
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['vendorProducts'],
    queryFn: async () => {
      const { data } = await api.get('/product');
      return data.data;
    }
  });

  const addProductMutation = useMutation({
    mutationFn: async (newProduct: any) => {
      const { data } = await api.post('/product', newProduct);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendorProducts'] });
      setShowAddProduct(false);
      // Reset form
      setProductName(''); setBasePrice(''); setStock(''); setCategory(''); setDescription('');
    }
  });

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paystackConfigured) {
      alert("Please configure Paystack payouts before adding products to ensure you can receive funds.");
      setShowPaystackModal(true);
      return;
    }
    
    addProductMutation.mutate({
      name: productName,
      basePrice: Number(basePrice),
      stock: Number(stock),
      category,
      description,
      status: 'active'
    });
  };

  return (
    <div className="p-4 sm:p-8 max-w-[1600px] mx-auto w-full space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <span className="text-[10px] uppercase tracking-widest font-bold text-primary mb-2 block">Store Management</span>
          <h2 className="text-3xl sm:text-4xl font-black text-on-surface tight-tracking mb-1">Inventory & Setup</h2>
          <p className="text-secondary text-sm font-medium">Add products, set base prices, and configure payout gateways.</p>
        </div>
        
        <div className="flex gap-4">
          {!paystackConfigured && (
            <button
              onClick={() => setShowPaystackModal(true)}
              className="bg-[#092C4C] text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 hover:bg-[#092C4C]/90 shadow-md transition-all text-sm"
            >
              <span className="material-symbols-outlined text-[18px]">account_balance</span>
              Connect Paystack
            </button>
          )}
          <button
            onClick={() => setShowAddProduct(true)}
            className="bg-primary text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 hover:bg-primary/90 shadow-md shadow-primary/20 transition-all text-sm uppercase tracking-widest"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            New Product
          </button>
        </div>
      </div>

      {/* Paystack Banner if not configured */}
      {!paystackConfigured && (
        <div className="bg-orange-50 border border-orange-200 p-6 rounded-xl flex items-start gap-4">
          <span className="material-symbols-outlined text-orange-500">warning</span>
          <div>
            <h3 className="font-bold text-orange-800">Payout Gateway Required</h3>
            <p className="text-sm text-orange-700 mt-1">You need to connect your Paystack account before you can start selling products and receiving payments. Resellers also depend on this for automated split payments.</p>
          </div>
        </div>
      )}

      {/* Product Grid */}
      <div className="bg-white border border-outline-variant/20 rounded-xl p-6 shadow-sm min-h-[400px]">
        {isLoading ? (
          <div className="flex justify-center items-center h-full min-h-[300px]">
            <span className="material-symbols-outlined animate-spin text-primary text-4xl">autorenew</span>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center max-w-sm mx-auto">
            <div className="w-16 h-16 bg-surface-container rounded-full flex items-center justify-center text-secondary mb-4">
              <span className="material-symbols-outlined text-3xl">inventory_2</span>
            </div>
            <h3 className="font-bold text-lg mb-2">No Products Yet</h3>
            <p className="text-outline text-sm mb-6">Your store is currently empty. Add your first product to start generating sales and recruiting resellers.</p>
            <button
              onClick={() => setShowAddProduct(true)}
              className="px-6 py-3 border-2 border-dashed border-outline-variant hover:border-primary hover:text-primary transition-colors rounded-xl font-bold text-xs uppercase tracking-widest text-outline"
            >
              Upload Product
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low/50">
                <tr>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-secondary">Product</th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-secondary">Category</th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-secondary text-right">Base Price</th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-secondary text-right">Inventory</th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-secondary text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10 text-sm">
                {products.map((p: any) => (
                  <tr key={p.id} className="hover:bg-surface-container-low/30 transition-colors">
                    <td className="px-6 py-4 font-bold">{p.name}</td>
                    <td className="px-6 py-4 text-outline">{p.category}</td>
                    <td className="px-6 py-4 text-primary font-black text-right">GHS {p.basePrice?.toFixed(2)}</td>
                    <td className="px-6 py-4 text-right">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${p.stock < 5 ? 'bg-error/10 text-error' : 'bg-surface-container text-on-surface'}`}>
                        {p.stock} units
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-secondary hover:text-primary transition-colors"><span className="material-symbols-outlined text-[18px]">edit</span></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showAddProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-on-surface/40 backdrop-blur-sm" onClick={() => setShowAddProduct(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative bg-white rounded-2xl w-full max-w-xl p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-black tight-tracking">Add Product</h3>
                <button onClick={() => setShowAddProduct(false)} className="text-outline hover:text-on-surface"><span className="material-symbols-outlined">close</span></button>
              </div>
              <form onSubmit={handleAddProduct} className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-bold text-secondary mb-1 block">Product Name</label>
                  <input required value={productName} onChange={e => setProductName(e.target.value)} type="text" className="w-full p-4 bg-surface-container-low border border-outline-variant/20 rounded-xl focus:border-primary focus:ring-0 outline-none transition-all" placeholder="e.g. Premium Watch" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase tracking-widest font-bold text-secondary mb-1 block">Base Price (GHS)</label>
                    <input required value={basePrice} onChange={e => setBasePrice(e.target.value)} type="number" step="0.01" className="w-full p-4 bg-surface-container-low border border-outline-variant/20 rounded-xl focus:border-primary outline-none transition-all" placeholder="0.00" />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-widest font-bold text-secondary mb-1 block">Inventory Stock</label>
                    <input required value={stock} onChange={e => setStock(e.target.value)} type="number" className="w-full p-4 bg-surface-container-low border border-outline-variant/20 rounded-xl focus:border-primary outline-none transition-all" placeholder="100" />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-bold text-secondary mb-1 block">Category</label>
                  <input required value={category} onChange={e => setCategory(e.target.value)} type="text" className="w-full p-4 bg-surface-container-low border border-outline-variant/20 rounded-xl focus:border-primary outline-none transition-all" placeholder="e.g. Fashion, Tech, Digital" />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-bold text-secondary mb-1 block">Description</label>
                  <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full p-4 bg-surface-container-low border border-outline-variant/20 rounded-xl focus:border-primary outline-none transition-all resize-none" placeholder="Describe the product..." />
                </div>
                <button disabled={addProductMutation.isPending} type="submit" className="w-full py-4 mt-4 bg-primary text-white rounded-xl font-bold uppercase tracking-widest hover:bg-primary/90 transition-all text-xs disabled:opacity-50">
                  {addProductMutation.isPending ? 'Saving...' : 'Publish Product'}
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {showPaystackModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-on-surface/40 backdrop-blur-sm" onClick={() => setShowPaystackModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative bg-white rounded-2xl w-full max-w-md p-8 shadow-2xl border-t-4 border-[#092C4C]">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-black tight-tracking text-[#092C4C]">Paystack Integration</h3>
                  <p className="text-xs text-outline mt-1">Configure automated payouts and split payments</p>
                </div>
                <button onClick={() => setShowPaystackModal(false)} className="text-outline hover:text-on-surface"><span className="material-symbols-outlined">close</span></button>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 text-blue-800 text-xs rounded-lg mb-4">
                  By connecting your Paystack account, Vendly automatically handles checkout and routes the correct margins directly to your Resellers while depositing the base amount to you.
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-bold text-secondary mb-1 block">Paystack Secret Key</label>
                  <input type="password" placeholder="sk_live_xxxxxxxxx" className="w-full p-4 bg-surface-container-low border border-outline-variant/20 rounded-xl focus:border-[#092C4C] outline-none transition-all text-sm font-mono" />
                </div>
                <button 
                  onClick={() => {
                    setPaystackConfigured(true);
                    setShowPaystackModal(false);
                  }}
                  className="w-full py-4 mt-2 bg-[#092C4C] text-white rounded-xl font-bold uppercase tracking-widest hover:opacity-90 transition-all text-xs"
                >
                  Verify & Connect
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
