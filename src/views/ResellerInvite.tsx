import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const ResellerInvite: React.FC = () => {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();
  const { clients } = useApp();
  
  const [isLoading, setIsLoading] = useState(false);

  // Find the exact client by ID. Fallback to a placeholder if not found.
  const targetClient = clients.find(c => c.id === clientId) || { name: 'this Business' };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Here we would typically hit an API to associate the new reseller to the client ID.
    // For demo purposes, simply direct them to the reseller dashboard.
    setTimeout(() => {
      navigate('/dashboard/reseller');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-surface-container-low flex flex-col pt-12 items-center p-6 selection:bg-primary selection:text-white">
      <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity mb-8">
        <div className="w-8 h-8 focus:ring-2 focus:ring-offset-2 focus:ring-primary bg-primary rounded-lg flex items-center justify-center shadow-md">
          <span className="material-symbols-outlined text-white text-xl">storefront</span>
        </div>
        <span className="text-xl font-black tight-tracking text-on-surface">Vendly Partner Program</span>
      </Link>

      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-[400px] bg-white p-8 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-outline-variant/20"
      >
        <div className="text-center mb-8">
          <div className="inline-flex bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-4">
            Invitation
          </div>
          <h2 className="text-2xl font-black tight-tracking mb-2 text-on-surface">
            Become a Reseller
          </h2>
          <p className="text-sm text-outline font-medium max-w-[280px] mx-auto">
            You've been invited to sell products for <span className="text-primary font-bold">{targetClient.name}</span>. Set your own prices and earn big margins.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none text-on-surface">Your Name</label>
            <input 
              type="text" 
              required 
              className="flex h-10 w-full rounded-md border border-outline-variant/30 bg-transparent px-3 py-2 text-sm placeholder:text-outline/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" 
              placeholder="Alex Walker" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none text-on-surface">Email address</label>
            <input 
              type="email" 
              required 
              className="flex h-10 w-full rounded-md border border-outline-variant/30 bg-transparent px-3 py-2 text-sm placeholder:text-outline/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" 
              placeholder="alex@example.com" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none text-on-surface">Password</label>
            <input 
              type="password" 
              required 
              className="flex h-10 w-full rounded-md border border-outline-variant/30 bg-transparent px-3 py-2 text-sm placeholder:text-outline/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" 
              placeholder="••••••••" 
            />
          </div>

          <button 
            disabled={isLoading}
            type="submit" 
            className="inline-flex w-full items-center justify-center rounded-md bg-on-surface text-white h-10 px-4 py-2 text-sm font-bold hover:bg-on-surface/90 transition-colors shadow-sm disabled:opacity-50 mt-2"
          >
            {isLoading ? (
               <span className="material-symbols-outlined animate-spin text-lg">autorenew</span>
            ) : (
              'Accept Invite & Sign Up'
            )}
          </button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-outline-variant/20" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-outline font-semibold tracking-widest text-[10px]">Or continue with</span>
          </div>
        </div>

        <button 
          type="button" 
          className="inline-flex w-full items-center justify-center rounded-md border border-outline-variant/30 bg-white h-10 px-4 py-2 text-sm font-semibold text-on-surface hover:bg-surface-container-lowest transition-colors shadow-sm gap-2"
        >
          <img className="w-4 h-4" alt="Google" src="https://www.svgrepo.com/show/475656/google-color.svg" />
          Google
        </button>
        
        <p className="mt-6 px-4 text-center text-[10px] sm:text-xs text-outline/80 leading-relaxed font-medium">
          By joining, you agree to the platform's{' '}
          <a href="#" className="underline underline-offset-4 hover:text-primary">Reseller Terms</a>.
        </p>
      </motion.div>
    </div>
  );
};

export default ResellerInvite;
