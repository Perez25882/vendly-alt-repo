import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

const PricingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white font-sans text-on-surface selection:bg-primary selection:text-white flex flex-col">
      {/* Simple Header */}
      <nav className="w-full bg-white/80 backdrop-blur-md border-b border-outline-variant/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined text-white text-xl">storefront</span>
            </div>
            <span className="text-xl font-black tight-tracking">Vendly</span>
          </Link>
          <div className="flex gap-4">
            <Link to="/auth/login" className="px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] hover:text-primary transition-colors">Log In</Link>
            <Link to="/auth/signup" className="px-6 py-2 bg-on-surface text-white rounded-full text-xs font-bold uppercase tracking-[0.2em] hover:bg-primary transition-colors shadow-lg">Sign Up</Link>
          </div>
        </div>
      </nav>

      <main className="flex-1 flex flex-col pt-24 pb-32 px-6">
        <div className="text-center max-w-2xl mx-auto space-y-6 mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10"
          >
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary">Simple & Transparent Pricing</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-black tight-tracking"
          >
            Built to scale with your business.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-outline font-medium"
          >
            Choose the plan that fits your growth stage. Resellers always join and sell for free.
          </motion.p>
        </div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
          {/* Early Onboarder Tier */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="relative bg-white border border-outline-variant/20 rounded-[2rem] p-8 md:p-12 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300"
          >
            <div className="absolute top-0 right-8 transform -translate-y-1/2">
              <span className="bg-primary text-white text-[9px] font-black uppercase tracking-[0.2em] py-2 px-4 rounded-full shadow-lg shadow-primary/30">
                Founder Level
              </span>
            </div>
            <h3 className="text-2xl font-black mb-2">Early Onboarder</h3>
            <p className="text-sm text-outline font-medium mb-8">For our first wave of platform Clients.</p>
            <div className="flex items-end gap-2 mb-8 border-b border-outline-variant/10 pb-8">
              <span className="text-5xl font-black tight-tracking text-primary">TBD</span>
              <span className="text-xs text-outline font-bold uppercase tracking-widest mb-2">/year flat fee</span>
            </div>
            <ul className="space-y-4 mb-10">
              {[
                'Full platform access',
                'Zero per-transaction platform cut',
                'Unlimited products',
                'Unlimited resellers',
                'Priority onboarding support'
              ].map((feature, i) => (
                <li key={i} className="flex gap-4 items-center">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-primary text-sm">check</span>
                  </div>
                  <span className="text-sm font-medium">{feature}</span>
                </li>
              ))}
            </ul>
            <Link to="/auth/signup?role=client" className="block w-full py-4 text-center bg-primary text-white rounded-xl text-xs font-bold uppercase tracking-[0.2em] hover:bg-primary/90 transition-colors shadow-lg">
              Secure Early Access
            </Link>
          </motion.div>

          {/* Standard Tier */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-surface-container-low border border-outline-variant/10 rounded-[2rem] p-8 md:p-12"
          >
            <h3 className="text-2xl font-black mb-2">Standard Phase</h3>
            <p className="text-sm text-outline font-medium mb-8">Post Year-1 growth pricing.</p>
            <div className="flex items-end gap-2 mb-8 border-b border-outline-variant/10 pb-8">
              <span className="text-5xl font-black tight-tracking">TBD%</span>
              <span className="text-xs text-outline font-bold uppercase tracking-widest mb-2">/transaction</span>
            </div>
            <ul className="space-y-4 mb-10">
              {[
                'Volume-based scaling',
                'Auto-split payouts',
                'Standard support',
                'Marketplace distribution tools',
                'Deep analytics dashboard'
              ].map((feature, i) => (
                <li key={i} className="flex gap-4 items-center">
                  <div className="w-6 h-6 rounded-full bg-outline-variant/30 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-on-surface text-sm">check</span>
                  </div>
                  <span className="text-sm font-medium">{feature}</span>
                </li>
              ))}
            </ul>
            <Link to="/auth/signup?role=client" className="block w-full py-4 text-center border-2 border-outline-variant/30 text-on-surface rounded-xl text-xs font-bold uppercase tracking-[0.2em] hover:bg-surface-container transition-colors">
              Join Waitlist
            </Link>
          </motion.div>
        </div>
      </main>
      
      <footer className="border-t border-outline-variant/20 bg-surface-container-low py-8 text-center text-xs text-outline font-medium">
        &copy; {new Date().getFullYear()} Vendly. All rights reserved.
      </footer>
    </div>
  );
};

export default PricingPage;
