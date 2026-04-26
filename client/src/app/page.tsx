'use client';

import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

gsap.registerPlugin(ScrollTrigger);

export default function LandingPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const router = useRouter();

  const featuresRef = useRef<HTMLDivElement>(null);
  const howItWorksRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLElement>(null);

  const navigateTo = (view: string) => {
    if (view === 'login') router.push('/auth/login');
    else if (view === 'signup') router.push('/auth/signup');
    else if (view === 'storefront') router.push('/storefront');
    else router.push(`/${view}`);
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      // ── Features grid cards: slide up on scroll ──
      gsap.from('.feature-card', {
        scrollTrigger: {
          trigger: featuresRef.current,
          start: 'top 80%',
        },
        y: 60,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
      });

      // ── Section heading labels ──
      gsap.utils.toArray('.section-label').forEach((label: any) => {
        gsap.fromTo(label,
          { y: 30, opacity: 0 },
          {
            scrollTrigger: {
              trigger: label,
              start: 'top 85%',
            },
            y: 0,
            opacity: 1,
            duration: 0.6,
            ease: 'power2.out',
          }
        );
      });

      // ── How it works steps ──
      gsap.from('.step-item', {
        scrollTrigger: {
          trigger: howItWorksRef.current,
          start: 'top 80%',
        },
        x: -40,
        opacity: 0,
        duration: 0.6,
        stagger: 0.15,
        ease: 'power3.out',
      });

      // ── How it works image ──
      gsap.from('.hiw-image', {
        scrollTrigger: {
          trigger: howItWorksRef.current,
          start: 'top 80%',
        },
        x: 60,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
      });

      // ── Stats ticker ──
      gsap.from('.stat-item', {
        scrollTrigger: {
          trigger: statsRef.current,
          start: 'top 85%',
        },
        y: 40,
        opacity: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power2.out',
      });

      // ── CTA section ──
      gsap.from('.cta-content', {
        scrollTrigger: {
          trigger: ctaRef.current,
          start: 'top 80%',
        },
        y: 50,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
      });

      // ── Footer ──
      gsap.from('.footer-col', {
        scrollTrigger: {
          trigger: footerRef.current,
          start: 'top 90%',
        },
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power2.out',
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans overflow-x-hidden selection:bg-primary selection:text-white">
      {/* Background Grid Pattern */}
      <div className="fixed inset-0 z-0 opacity-[0.03] pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-outline-variant/10">
        <div className="flex items-center justify-between px-6 lg:px-8 py-4 max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-12">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
                <span className="material-symbols-outlined text-white text-xl">storefront</span>
              </div>
              <span className="text-xl font-black tight-tracking tracking-tighter">Vendly</span>
            </div>
            <div className="hidden lg:flex items-center gap-8">
              {['For Businesses', 'For Resellers', 'Pricing', 'Resources'].map((item) => (
                <Link key={item} href={item === 'Pricing' ? '/pricing' : item === 'For Resellers' ? '/auth/signup?role=reseller' : item === 'For Businesses' ? '/auth/signup?role=client' : '#'} className="text-[10px] font-bold text-outline hover:text-primary transition-colors uppercase tracking-[0.2em]">{item}</Link>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4 lg:gap-6">
            <button onClick={() => navigateTo('login')} className="hidden sm:block text-[10px] font-bold text-outline hover:text-primary transition-colors uppercase tracking-[0.2em]">Log in</button>
            <button
              onClick={() => navigateTo('signup')}
              className="bg-on-surface text-white px-4 lg:px-6 py-2.5 lg:py-3 rounded-[8px] text-[9px] lg:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-primary transition-all shadow-xl shadow-on-surface/10"
            >
              Get Started
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden text-on-surface p-1"
            >
              <span className="material-symbols-outlined">{isMobileMenuOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-white border-b border-outline-variant/10 overflow-hidden"
            >
              <div className="px-6 py-8 flex flex-col gap-6">
                {['For Businesses', 'For Resellers', 'Pricing', 'Resources'].map((item) => (
                  <Link key={item} href={item === 'Pricing' ? '/pricing' : item === 'For Resellers' ? '/auth/signup?role=reseller' : item === 'For Businesses' ? '/auth/signup?role=client' : '#'} className="text-xs font-bold text-outline uppercase tracking-[0.2em]">{item}</Link>
                ))}
                <div className="pt-6 border-t border-outline-variant/10 flex flex-col gap-4">
                  <button onClick={() => navigateTo('login')} className="text-left text-xs font-bold text-outline uppercase tracking-[0.2em]">Log in</button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* ── Hero Section ── */}
      <section className="relative z-10 flex flex-col lg:flex-row items-center justify-between px-6 lg:px-8 max-w-7xl mx-auto w-full pt-12 lg:pt-32 pb-24 lg:pb-48 gap-16">
        <div className="flex-1 space-y-8 lg:space-y-10 text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary">v2.4 Now Live — The Multivendor Revolution</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-8xl font-black tight-tracking leading-[0.95] text-on-surface"
          >
            Sell more. <br />
            <span className="text-primary italic font-serif font-normal">Together.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg lg:text-xl text-outline max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium"
          >
            The all-in-one multivendor platform built for modern resellers. Launch your storefront, grow your network, and scale your business — all from one place.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 sm:gap-6 pt-4"
          >
            <button
              onClick={() => navigateTo('signup')}
              className="w-full sm:w-auto bg-primary text-white px-8 lg:px-12 py-4 lg:py-6 rounded-full text-[10px] lg:text-xs font-bold uppercase tracking-[0.2em] hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-primary/30 flex items-center justify-center gap-3 group"
            >
              Launch Your Store
              <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </button>
            <button
              onClick={() => navigateTo('storefront')}
              className="w-full sm:w-auto border border-outline-variant/30 px-8 lg:px-12 py-4 lg:py-6 rounded-full text-[10px] lg:text-xs font-bold uppercase tracking-[0.2em] hover:bg-surface-container-low transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">visibility</span>
              Explore Demo
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap items-center justify-center lg:justify-start gap-10 pt-10"
          >
            <div className="flex -space-x-3">
              {[1, 2, 3, 4].map(i => (
                <img key={i} src={`https://i.pravatar.cc/100?img=${i + 10}`} className="w-10 h-10 rounded-full border-2 border-white grayscale" alt="User" />
              ))}
              <div className="w-10 h-10 rounded-full bg-surface-container border-2 border-white flex items-center justify-center text-[10px] font-bold">+2k</div>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-outline">Joined by 2,400+ active vendors</p>
          </motion.div>
        </div>

        {/* Right — Mockup */}
        <div className="flex-1 relative w-full max-w-2xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotateY: -10 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="relative z-10 perspective-1000"
          >
            <div className="bg-white rounded-3xl shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)] border border-outline-variant/10 overflow-hidden transform-gpu hover:rotate-y-2 transition-transform duration-700">
              {/* Browser Chrome */}
              <div className="h-12 bg-surface-container-low border-b border-outline-variant/10 flex items-center px-6 gap-3">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-error/20" />
                  <div className="w-3 h-3 rounded-full bg-secondary/20" />
                  <div className="w-3 h-3 rounded-full bg-primary/20" />
                </div>
                <div className="flex-1 mx-12 bg-white rounded-lg h-6 flex items-center px-4">
                  <div className="w-full h-1 bg-surface-container rounded-full opacity-30" />
                </div>
              </div>

              {/* Mockup Content */}
              <div className="aspect-[4/3] bg-white p-10 space-y-10">
                <div className="flex items-center justify-between">
                  <div className="w-32 h-6 bg-surface-container rounded-md" />
                  <div className="flex gap-6">
                    <div className="w-12 h-2 bg-surface-container rounded-full" />
                    <div className="w-12 h-2 bg-surface-container rounded-full" />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="w-2/3 h-12 bg-surface-container rounded-lg" />
                  <div className="w-1/2 h-4 bg-surface-container-low rounded-md" />
                </div>

                <div className="grid grid-cols-2 gap-8">
                  {[
                    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=600',
                    'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600'
                  ].map((img, i) => (
                    <div key={i} className="space-y-4 group cursor-pointer">
                      <div className="aspect-square bg-surface-container-low rounded-2xl overflow-hidden relative">
                        <img src={img} alt="Product" className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" />
                        <div className="absolute top-4 right-4 w-8 h-8 bg-white/90 backdrop-blur rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="material-symbols-outlined text-sm">add</span>
                        </div>
                      </div>
                      <div className="h-4 w-3/4 bg-surface-container rounded-md" />
                      <div className="h-3 w-1/4 bg-primary/20 rounded-full" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Floating Stats Card */}
          <motion.div
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-6 lg:-top-12 -right-4 lg:-right-12 z-20 bg-white p-4 lg:p-6 rounded-2xl shadow-2xl border border-outline-variant/10 flex flex-col gap-4 min-w-[160px] lg:min-w-[200px]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[8px] lg:text-[9px] font-black uppercase tracking-[0.2em] text-outline">Revenue Growth</span>
              <span className="text-primary text-[9px] lg:text-[10px] font-bold">+42%</span>
            </div>
            <div className="flex items-end gap-1 h-10 lg:h-12">
              {[30, 50, 40, 70, 60, 90, 80].map((h, i) => (
                <div key={i} className="flex-1 bg-primary/10 rounded-t-sm transition-all hover:bg-primary" style={{ height: `${h}%` }} />
              ))}
            </div>
          </motion.div>

          {/* Floating Order Notification */}
          <motion.div
            animate={{ y: [0, 15, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            className="absolute -bottom-6 lg:-bottom-12 -left-4 lg:-left-12 z-20 bg-on-surface p-4 lg:p-5 rounded-2xl shadow-2xl flex items-center gap-3 lg:gap-4 text-white min-w-[200px] lg:min-w-[240px]"
          >
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-white/10 rounded-xl flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-xl">payments</span>
            </div>
            <div>
              <p className="text-[8px] lg:text-[9px] font-bold uppercase tracking-[0.2em] text-white/50">Payout Processed</p>
              <p className="text-sm lg:text-base font-black">GHC 4,250.00</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Stats Bar ── */}
      <section ref={statsRef} className="bg-primary py-12 lg:py-16 px-6 lg:px-8 relative z-10 overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-white/10 relative z-10">
          {[
            { label: 'Active Vendors', value: '2,400+', icon: 'store' },
            { label: 'Monthly Orders', value: '18,000+', icon: 'shopping_cart' },
            { label: 'GMV Processed', value: 'GHC 4.2M', icon: 'payments' },
            { label: 'Countries', value: '12+', icon: 'public' },
          ].map((stat, i) => (
            <div key={i} className="stat-item flex flex-col items-center lg:items-start gap-2 px-4 lg:px-12 py-4 lg:py-0">
              <span className="material-symbols-outlined text-white/50 text-xl">{stat.icon}</span>
              <p className="text-3xl lg:text-4xl font-black text-white tight-tracking">{stat.value}</p>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/60">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features Grid ── */}
      <section ref={featuresRef} className="bg-surface-container-low py-20 lg:py-32 px-6 lg:px-8 relative z-10">
        <div className="max-w-7xl mx-auto space-y-16 lg:space-y-20">
          <div className="text-center space-y-4 section-label">
            <p className="text-primary text-[10px] font-black uppercase tracking-[0.3em]">The Platform</p>
            <h2 className="text-3xl lg:text-5xl font-black tight-tracking">Built for serious sellers.</h2>
            <p className="text-outline text-base lg:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
              Everything you need to run a profitable multivendor business — from storefront to payouts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
            {[
              { title: 'Vendor Storefronts', desc: 'Beautiful, high-conversion storefronts for every vendor on your platform.', icon: 'storefront' },
              { title: 'Unified Inventory', desc: 'Sync products across WhatsApp, Instagram, and Web instantly.', icon: 'sync_alt' },
              { title: 'Automated Payouts', desc: 'Receive earnings directly with our smart financial engine.', icon: 'account_balance_wallet' },
              { title: 'Deep Analytics', desc: 'Real-time insights into vendor performance and growth metrics.', icon: 'analytics' },
              { title: 'Global Logistics', desc: 'Integrated shipping solutions that scale with your network.', icon: 'local_shipping' },
              { title: 'Secure Transactions', desc: 'Enterprise-grade security for every transaction on the platform.', icon: 'verified_user' },
            ].map((f, i) => (
              <div
                key={i}
                className="feature-card p-10 bg-white rounded-3xl border border-outline-variant/10 hover:shadow-xl transition-all group hover:-translate-y-1 duration-300"
              >
                <div className="w-14 h-14 bg-surface-container rounded-2xl flex items-center justify-center mb-8 group-hover:bg-primary/10 transition-colors">
                  <span className="material-symbols-outlined text-primary text-3xl">{f.icon}</span>
                </div>
                <h3 className="text-xl font-black mb-4 tight-tracking">{f.title}</h3>
                <p className="text-sm text-outline leading-relaxed font-medium">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it Works ── */}
      <section ref={howItWorksRef} className="py-20 lg:py-32 px-6 lg:px-8 bg-white relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          <div className="space-y-10 lg:space-y-12">
            <div className="space-y-4 section-label">
              <p className="text-primary text-[10px] font-black uppercase tracking-[0.3em]">The Process</p>
              <h2 className="text-3xl lg:text-6xl font-black tight-tracking leading-tight">From idea to<br />income in 3 steps.</h2>
            </div>

            <div className="space-y-8 lg:space-y-10">
              {[
                { step: '01', title: 'Create Your Account', desc: 'Sign up as a vendor or platform owner and set up your profile in minutes.' },
                { step: '02', title: 'Customize Your Store', desc: 'Use our powerful customizer to design a stunning storefront that reflects your brand.' },
                { step: '03', title: 'Start Selling & Earning', desc: 'List products, reach customers, and receive automated payouts as orders roll in.' },
              ].map((s, i) => (
                <div key={i} className="step-item flex gap-6 lg:gap-8 group">
                  <span className="text-3xl lg:text-4xl font-black text-primary/20 group-hover:text-primary transition-colors duration-500 shrink-0">{s.step}</span>
                  <div className="space-y-2">
                    <h4 className="text-lg lg:text-xl font-black tight-tracking">{s.title}</h4>
                    <p className="text-sm text-outline leading-relaxed font-medium">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="hiw-image relative">
            <div className="aspect-square bg-surface-container rounded-[30px] lg:rounded-[40px] overflow-hidden rotate-3 shadow-2xl">
              <img src="/shop_bg.png" alt="Vendor selling online" className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-1000" />
            </div>
            <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-primary rounded-full blur-[120px] opacity-20 -z-10" />
          </div>
        </div>
      </section>

      {/* ── Testimonial Strip ── */}
      <section className="bg-surface-container-low py-16 lg:py-20 px-6 lg:px-8 relative z-10 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="section-label text-center mb-12 space-y-2">
            <p className="text-primary text-[10px] font-black uppercase tracking-[0.3em]">Vendor Stories</p>
            <h2 className="text-3xl lg:text-4xl font-black tight-tracking">Loved by vendors everywhere.</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Amara Osei', role: 'Fashion Vendor, Accra', quote: 'Vendly transformed my Instagram shop into a real business. Orders went up 3x within the first month.' },
              { name: 'Kweku Darko', role: 'Electronics Reseller', quote: 'The payout system is flawless. I get my money on time, every time. Best platform I\'ve used.' },
              { name: 'Esi Mensah', role: 'Beauty Brand Owner', quote: 'Managing multiple product lines used to be a nightmare. With Vendly, it\'s effortless.' },
            ].map((t, i) => (
              <div key={i} className="feature-card bg-white rounded-2xl p-8 border border-outline-variant/10 space-y-6">
                <p className="text-sm text-outline leading-relaxed font-medium">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <img src={`https://i.pravatar.cc/100?img=${i + 20}`} alt={t.name} className="w-10 h-10 rounded-full grayscale" />
                  <div>
                    <p className="text-sm font-black">{t.name}</p>
                    <p className="text-[10px] text-outline uppercase tracking-[0.1em] font-bold">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section ref={ctaRef} className="py-20 lg:py-32 px-6 lg:px-8 relative z-10">
        <div className="max-w-5xl mx-auto bg-on-surface rounded-[30px] lg:rounded-[40px] p-10 lg:p-24 text-center space-y-10 lg:space-y-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 lg:p-12 opacity-10 pointer-events-none">
            <span className="material-symbols-outlined text-[120px] lg:text-[200px] text-white">rocket_launch</span>
          </div>

          <div className="cta-content space-y-10">
            <h2 className="text-3xl lg:text-7xl font-black text-white tight-tracking leading-tight relative z-10">
              Ready to grow <br />your vendor network?
            </h2>
            <p className="text-white/60 text-base lg:text-lg max-w-xl mx-auto font-medium relative z-10">
              Join thousands of vendors already building their businesses on Vendly. No setup fees, no long-term contracts.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 lg:gap-6 relative z-10">
              <button
                onClick={() => navigateTo('signup')}
                className="bg-primary text-white px-10 lg:px-12 py-4 lg:py-6 rounded-full text-[10px] lg:text-xs font-bold uppercase tracking-[0.2em] hover:scale-105 transition-all shadow-2xl shadow-primary/40"
              >
                Get Started Free
              </button>
              <button className="bg-white/10 text-white border border-white/20 px-10 lg:px-12 py-4 lg:py-6 rounded-full text-[10px] lg:text-xs font-bold uppercase tracking-[0.2em] hover:bg-white/20 transition-all">
                Talk to Sales
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer ref={footerRef} className="bg-white border-t border-outline-variant/10 py-20 px-8 relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-16">
          <div className="footer-col col-span-1 space-y-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
                <span className="material-symbols-outlined text-white text-xl">storefront</span>
              </div>
              <span className="text-xl font-black tight-tracking">Vendly</span>
            </div>
            <p className="text-xs text-outline leading-relaxed font-medium">
              The multivendor platform for modern sellers. Empowering vendors to build, sell, and grow — all in one place.
            </p>
          </div>

          {[
            { title: 'Platform', links: ['Storefront', 'Inventory', 'Payouts', 'Analytics'] },
            { title: 'Company', links: ['About', 'Careers', 'Press', 'Contact'] },
            { title: 'Legal', links: ['Privacy', 'Terms', 'SLA', 'Security'] },
          ].map((col, i) => (
            <div key={i} className="footer-col space-y-6">
              <h5 className="text-[10px] font-black uppercase tracking-[0.3em] text-on-surface">{col.title}</h5>
              <ul className="space-y-4">
                {col.links.map((link, j) => (
                  <li key={j}><Link href="#" className="text-xs text-outline hover:text-primary transition-colors font-medium">{link}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-outline-variant/10 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-outline">© {new Date().getFullYear()} Vendly. All rights reserved.</p>
          <div className="flex gap-8">
            {['Twitter', 'LinkedIn', 'Instagram'].map(s => (
              <a key={s} href="#" className="text-[9px] font-bold uppercase tracking-[0.2em] text-outline hover:text-primary transition-colors">{s}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
