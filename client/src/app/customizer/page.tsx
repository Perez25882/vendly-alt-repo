'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Storefront from '@/app/storefront/page';
import { cn } from '@/lib/utils';
import api from '@/lib/api';

export default function CustomizerPage() {
  const router = useRouter();
  const [settings, setSettings] = useState({
    primaryColor: '#476456', accentColor: '#5f7d6e', backgroundColor: '#ffffff', textColor: '#1a1c1a',
    headingFont: 'Inter', bodyFont: 'Inter',
    heroTitle: 'Premium Products, Delivered.', heroSubtitle: 'Established Excellence',
    heroImage: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=2000',
  });
  const [activeTab, setActiveTab] = useState<'appearance' | 'content' | 'layout'>('appearance');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/clients/me');
        const sf = res.data.data.storefront;
        if (sf) {
          setSettings({
            primaryColor: sf.brandColors?.primary || '#476456',
            accentColor: sf.brandColors?.accent || '#5f7d6e',
            backgroundColor: sf.brandColors?.background || '#ffffff',
            textColor: sf.brandColors?.text || '#1a1c1a',
            headingFont: sf.typography?.headingFont || 'Inter',
            bodyFont: sf.typography?.bodyFont || 'Inter',
            heroTitle: sf.heroSection?.title || 'Premium Products, Delivered.',
            heroSubtitle: sf.heroSection?.subtitle || 'Established Excellence',
            heroImage: sf.heroSection?.imageUrl || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=2000',
          });
        }
      } catch (err) {
        console.error('Failed to load settings', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const onComplete = async () => {
    setIsSaving(true);
    try {
      await api.patch('/clients/me/storefront', {
        brandColors: {
          primary: settings.primaryColor,
          accent: settings.accentColor,
          background: settings.backgroundColor,
          text: settings.textColor,
        },
        typography: {
          headingFont: settings.headingFont,
          bodyFont: settings.bodyFont,
        },
        heroSection: {
          title: settings.heroTitle,
          subtitle: settings.heroSubtitle,
          imageUrl: settings.heroImage,
        }
      });
      router.push('/dashboard/owner');
    } catch (err) {
      console.error('Failed to save settings', err);
      alert('Failed to save settings');
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="h-screen flex items-center justify-center font-black text-outline uppercase tracking-widest text-xs">Loading Studio...</div>;
  }

  return (
    <div className="h-screen flex flex-col lg:flex-row bg-[#FAFBFA] overflow-hidden">
      <header className="lg:hidden bg-white border-b border-outline-variant/10 px-6 py-4 flex items-center justify-between z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary flex items-center justify-center rounded-lg"><span className="material-symbols-outlined text-white text-xl">storefront</span></div>
          <span className="text-sm font-black tracking-tighter uppercase">Customizer</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-surface-container rounded-full transition-colors">
            <span className="material-symbols-outlined">{isSidebarOpen ? 'close' : 'settings'}</span>
          </button>
          <button disabled={isSaving} onClick={onComplete} className="bg-primary text-white px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] disabled:opacity-50">
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside initial={{ x: -400, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -400, opacity: 0 }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 w-full sm:w-[400px] lg:relative bg-white border-r border-outline-variant/10 flex flex-col shadow-2xl lg:shadow-none z-[60]">
            <header className="hidden lg:flex p-8 border-b border-outline-variant/10 items-center justify-between">
              <div>
                <h1 className="text-xl font-black tracking-tighter uppercase">Store Customizer</h1>
                <p className="text-[10px] text-on-surface-variant uppercase tracking-[0.3em] font-black opacity-40 mt-1">Design System v2.4</p>
              </div>
              <button onClick={onComplete} className="p-2 hover:bg-surface-container rounded-full transition-colors"><span className="material-symbols-outlined text-on-surface-variant">close</span></button>
            </header>

            <nav className="flex border-b border-outline-variant/10 bg-white sticky top-0 z-10">
              {(['appearance', 'content', 'layout'] as const).map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={cn("flex-1 py-5 text-[10px] font-black uppercase tracking-[0.2em] transition-all relative", activeTab === tab ? 'text-primary' : 'text-on-surface-variant opacity-40 hover:opacity-100')}>
                  {tab}
                  {activeTab === tab && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
                </button>
              ))}
            </nav>

            <div className="flex-1 overflow-y-auto p-8 space-y-12">
              {activeTab === 'appearance' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-12">
                  <section className="space-y-6">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-on-surface-variant opacity-40">Color Palette</h3>
                    <div className="grid grid-cols-1 gap-6">
                      {[{ label: 'Primary Brand Color', key: 'primaryColor' }, { label: 'Accent Utility Color', key: 'accentColor' }].map(c => (
                        <div key={c.key} className="space-y-3">
                          <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-[0.2em]">{c.label}</label>
                          <div className="flex items-center gap-4 p-3 bg-[#FAFBFA] border border-outline-variant/10 rounded-2xl">
                            <input type="color" value={(settings as any)[c.key]} onChange={(e) => setSettings({ ...settings, [c.key]: e.target.value })} className="w-10 h-10 rounded-xl cursor-pointer border-none bg-transparent" />
                            <span className="text-xs font-mono font-black uppercase tracking-widest">{(settings as any)[c.key]}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                  <section className="space-y-6">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-on-surface-variant opacity-40">Typography</h3>
                    {[{ label: 'Display Font', key: 'headingFont', opts: ['Inter','Space Grotesk','Playfair Display','JetBrains Mono'] }, { label: 'Interface Font', key: 'bodyFont', opts: ['Inter','Outfit','Roboto'] }].map(f => (
                      <div key={f.key} className="space-y-3">
                        <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-[0.2em]">{f.label}</label>
                        <select className="w-full p-4 bg-[#FAFBFA] border border-outline-variant/10 rounded-2xl text-xs font-black uppercase tracking-[0.1em]" value={(settings as any)[f.key]} onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })}>
                          {f.opts.map(o => <option key={o}>{o}</option>)}
                        </select>
                      </div>
                    ))}
                  </section>
                </motion.div>
              )}
              {activeTab === 'content' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
                  <section className="space-y-6">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-on-surface-variant opacity-40">Hero Section</h3>
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-[0.2em]">Main Headline</label>
                        <textarea rows={3} className="w-full p-4 bg-[#FAFBFA] border border-outline-variant/10 rounded-2xl text-sm font-bold leading-relaxed" value={settings.heroTitle} onChange={(e) => setSettings({ ...settings, heroTitle: e.target.value })} />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-[0.2em]">Sub-Headline</label>
                        <input type="text" className="w-full p-4 bg-[#FAFBFA] border border-outline-variant/10 rounded-2xl text-sm font-bold" value={settings.heroSubtitle} onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })} />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-[0.2em]">Hero Asset URL</label>
                        <input type="text" className="w-full p-4 bg-[#FAFBFA] border border-outline-variant/10 rounded-2xl text-xs font-mono" value={settings.heroImage} onChange={(e) => setSettings({ ...settings, heroImage: e.target.value })} />
                      </div>
                    </div>
                  </section>
                </motion.div>
              )}
            </div>

            <footer className="p-8 border-t border-outline-variant/10 bg-white">
              <button disabled={isSaving} onClick={onComplete} className="w-full py-5 bg-on-surface text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[11px] hover:bg-primary transition-all shadow-2xl shadow-black/10 disabled:opacity-50">
                {isSaving ? 'Deploying...' : 'Deploy Changes'}
              </button>
            </footer>
          </motion.aside>
        )}
      </AnimatePresence>

      <main className="flex-1 relative p-4 md:p-12 flex items-center justify-center overflow-hidden">
        <div className="w-full h-full max-w-[1400px] bg-white shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] rounded-[2rem] md:rounded-[3rem] overflow-hidden border border-outline-variant/10 relative flex flex-col">
          <div className="h-12 bg-[#FAFBFA] border-b border-outline-variant/10 flex items-center px-6 gap-4 shrink-0">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-error/20" />
              <div className="w-3 h-3 rounded-full bg-secondary/20" />
              <div className="w-3 h-3 rounded-full bg-primary/20" />
            </div>
            <div className="flex-1 mx-4 md:mx-12 bg-white rounded-xl h-8 flex items-center px-4 border border-outline-variant/5">
              <span className="text-[10px] text-on-surface-variant font-mono opacity-40">https://{settings.heroSubtitle.toLowerCase().replace(/\s+/g, '-')}.vendly.io</span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto bg-white">
            <Storefront customSettings={settings} />
          </div>
        </div>
      </main>
    </div>
  );
}
