'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function ResellerInvitePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [vendorCode, setVendorCode] = useState(searchParams?.get('vendorCode') || '');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    if (!vendorCode) {
      setError('Vendor Code is required.');
      setIsLoading(false);
      return;
    }

    try {
      // 1. Register user
      const registerRes = await api.post('/auth/register', {
        fullName: name,
        email,
        password,
        role: 'reseller'
      });
      
      const { accessToken } = registerRes.data.data;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('accessToken', accessToken);
      }
      
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;

      // 2. Join client network
      await api.post(`/reseller/join/${vendorCode}`);
      
      router.push('/dashboard/reseller');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to join partner program. Please check your Vendor Code.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-container-low flex flex-col pt-12 items-center p-6 selection:bg-primary selection:text-white">
      <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity mb-8">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-md">
          <span className="material-symbols-outlined text-white text-xl">storefront</span>
        </div>
        <span className="text-xl font-black tight-tracking text-on-surface">Vendly Partner Program</span>
      </Link>

      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}
        className="w-full max-w-[400px] bg-white p-8 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-outline-variant/20">
        <div className="text-center mb-8">
          <div className="inline-flex bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-4">Invitation</div>
          <h2 className="text-2xl font-black tight-tracking mb-2 text-on-surface">Become a Reseller</h2>
          <p className="text-sm text-secondary font-medium max-w-[280px] mx-auto">
            You've been invited to sell products for <span className="text-primary font-bold">a Vendor</span>. Set your own prices and earn big margins.
          </p>
          {error && <p className="text-error text-sm font-bold mt-4">{error}</p>}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none text-on-surface">Vendor Code <span className="text-error">*</span></label>
            <input type="text" required value={vendorCode} onChange={(e) => setVendorCode(e.target.value)} className="flex h-10 w-full rounded-md border border-outline-variant/30 bg-transparent px-3 py-2 text-sm placeholder:text-outline/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all uppercase" placeholder="Enter Vendor Code" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none text-on-surface">Your Name</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="flex h-10 w-full rounded-md border border-outline-variant/30 bg-transparent px-3 py-2 text-sm placeholder:text-outline/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" placeholder="Alex Walker" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none text-on-surface">Email address</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="flex h-10 w-full rounded-md border border-outline-variant/30 bg-transparent px-3 py-2 text-sm placeholder:text-outline/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" placeholder="alex@example.com" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none text-on-surface">Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="flex h-10 w-full rounded-md border border-outline-variant/30 bg-transparent px-3 py-2 text-sm placeholder:text-outline/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" placeholder="••••••••" />
          </div>
          <button disabled={isLoading} type="submit" className="inline-flex w-full items-center justify-center rounded-md bg-on-surface text-white h-10 px-4 py-2 text-sm font-bold hover:bg-on-surface/90 transition-colors shadow-sm disabled:opacity-50 mt-2">
            {isLoading ? <span className="material-symbols-outlined animate-spin text-lg">autorenew</span> : 'Accept Invite & Sign Up'}
          </button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-outline-variant/20" /></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-secondary font-semibold tracking-widest text-[10px]">Or continue with</span></div>
        </div>

        <button type="button" className="inline-flex w-full items-center justify-center rounded-md border border-outline-variant/30 bg-white h-10 px-4 py-2 text-sm font-semibold text-on-surface hover:bg-surface-container-lowest transition-colors shadow-sm gap-2">
          <img className="w-4 h-4" alt="Google" src="https://www.svgrepo.com/show/475656/google-color.svg" />
          Google
        </button>
        
        <p className="mt-6 px-4 text-center text-[10px] sm:text-xs text-secondary leading-relaxed font-medium">
          By joining, you agree to the platform&apos;s <a href="#" className="underline underline-offset-4 hover:text-primary">Reseller Terms</a>.
        </p>
      </motion.div>
    </div>
  );
}
