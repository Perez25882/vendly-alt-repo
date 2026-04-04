import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Storefront from './Storefront';
import { View } from '../types';
import { cn } from '../lib/utils';

interface CustomizerProps {
  onComplete: (view: View) => void;
}

const Customizer: React.FC<CustomizerProps> = ({ onComplete }) => {
  const [settings, setSettings] = useState({
    primaryColor: '#476456',
    accentColor: '#5f7d6e',
    backgroundColor: '#ffffff',
    textColor: '#1a1c1a',
    headingFont: 'Inter',
    bodyFont: 'Inter',
    heroTitle: 'Premium Products, Delivered.',
    heroSubtitle: 'Established Excellence',
    heroImage: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=2000',
  });

  const [activeTab, setActiveTab] = useState<'appearance' | 'content' | 'layout'>('appearance');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="h-screen flex flex-col lg:flex-row bg-[#FAFBFA] overflow-hidden">
      {/* Mobile Header */}
      <header className="lg:hidden bg-white border-b border-outline-variant/10 px-6 py-4 flex items-center justify-between z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary flex items-center justify-center rounded-lg">
            <span className="material-symbols-outlined text-white text-xl">storefront</span>
          </div>
          <span className="text-sm font-black tracking-tighter uppercase">Customizer</span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-surface-container rounded-full transition-colors"
          >
            <span className="material-symbols-outlined">{isSidebarOpen ? 'close' : 'settings'}</span>
          </button>
          <button 
            onClick={() => onComplete('admin')}
            className="bg-primary text-white px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em]"
          >
            Save
          </button>
        </div>
      </header>

      {/* Left Panel: Controls */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside 
            initial={{ x: -400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -400, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 w-full sm:w-[400px] lg:relative bg-white border-r border-outline-variant/10 flex flex-col shadow-2xl lg:shadow-none z-[60]"
          >
            <header className="hidden lg:flex p-8 border-b border-outline-variant/10 items-center justify-between">
              <div>
                <h1 className="text-xl font-black tracking-tighter uppercase">Store Customizer</h1>
                <p className="text-[10px] text-on-surface-variant uppercase tracking-[0.3em] font-black opacity-40 mt-1">Design System v2.4</p>
              </div>
              <button onClick={() => onComplete('admin')} className="p-2 hover:bg-surface-container rounded-full transition-colors">
                <span className="material-symbols-outlined text-on-surface-variant">close</span>
              </button>
            </header>

            <nav className="flex border-b border-outline-variant/10 bg-white sticky top-0 z-10">
              {(['appearance', 'content', 'layout'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "flex-1 py-5 text-[10px] font-black uppercase tracking-[0.2em] transition-all relative",
                    activeTab === tab ? 'text-primary' : 'text-on-surface-variant opacity-40 hover:opacity-100'
                  )}
                >
                  {tab}
                  {activeTab === tab && (
                    <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                  )}
                </button>
              ))}
            </nav>

            <div className="flex-1 overflow-y-auto p-8 space-y-12 custom-scrollbar">
              {activeTab === 'appearance' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-12"
                >
                  <section className="space-y-6">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-on-surface-variant opacity-40">Color Palette</h3>
                    <div className="grid grid-cols-1 gap-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-[0.2em]">Primary Brand Color</label>
                        <div className="flex items-center gap-4 p-3 bg-[#FAFBFA] border border-outline-variant/10 rounded-2xl">
                          <input 
                            type="color" 
                            value={settings.primaryColor}
                            onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                            className="w-10 h-10 rounded-xl cursor-pointer border-none bg-transparent"
                          />
                          <span className="text-xs font-mono font-black uppercase tracking-widest">{settings.primaryColor}</span>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-[0.2em]">Accent Utility Color</label>
                        <div className="flex items-center gap-4 p-3 bg-[#FAFBFA] border border-outline-variant/10 rounded-2xl">
                          <input 
                            type="color" 
                            value={settings.accentColor}
                            onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                            className="w-10 h-10 rounded-xl cursor-pointer border-none bg-transparent"
                          />
                          <span className="text-xs font-mono font-black uppercase tracking-widest">{settings.accentColor}</span>
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className="space-y-6">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-on-surface-variant opacity-40">Typography</h3>
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-[0.2em]">Display Font</label>
                        <select 
                          className="w-full p-4 bg-[#FAFBFA] border border-outline-variant/10 rounded-2xl text-xs font-black uppercase tracking-[0.1em]"
                          value={settings.headingFont}
                          onChange={(e) => setSettings({ ...settings, headingFont: e.target.value })}
                        >
                          <option>Inter</option>
                          <option>Space Grotesk</option>
                          <option>Playfair Display</option>
                          <option>JetBrains Mono</option>
                        </select>
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-[0.2em]">Interface Font</label>
                        <select 
                          className="w-full p-4 bg-[#FAFBFA] border border-outline-variant/10 rounded-2xl text-xs font-black uppercase tracking-[0.1em]"
                          value={settings.bodyFont}
                          onChange={(e) => setSettings({ ...settings, bodyFont: e.target.value })}
                        >
                          <option>Inter</option>
                          <option>Outfit</option>
                          <option>Roboto</option>
                        </select>
                      </div>
                    </div>
                  </section>
                </motion.div>
              )}

              {activeTab === 'content' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-10"
                >
                  <section className="space-y-6">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-on-surface-variant opacity-40">Hero Section</h3>
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-[0.2em]">Main Headline</label>
                        <textarea 
                          rows={3}
                          className="w-full p-4 bg-[#FAFBFA] border border-outline-variant/10 rounded-2xl text-sm font-bold leading-relaxed"
                          value={settings.heroTitle}
                          onChange={(e) => setSettings({ ...settings, heroTitle: e.target.value })}
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-[0.2em]">Sub-Headline</label>
                        <input 
                          type="text" 
                          className="w-full p-4 bg-[#FAFBFA] border border-outline-variant/10 rounded-2xl text-sm font-bold"
                          value={settings.heroSubtitle}
                          onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-[0.2em]">Hero Asset URL</label>
                        <input 
                          type="text" 
                          className="w-full p-4 bg-[#FAFBFA] border border-outline-variant/10 rounded-2xl text-xs font-mono"
                          value={settings.heroImage}
                          onChange={(e) => setSettings({ ...settings, heroImage: e.target.value })}
                        />
                      </div>
                    </div>
                  </section>
                </motion.div>
              )}
            </div>

            <footer className="p-8 border-t border-outline-variant/10 bg-white">
              <button 
                onClick={() => onComplete('admin')}
                className="w-full py-5 bg-on-surface text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[11px] hover:bg-primary transition-all shadow-2xl shadow-black/10"
              >
                Deploy Changes
              </button>
            </footer>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Right Panel: Live Preview */}
      <main className="flex-1 relative p-4 md:p-12 flex items-center justify-center overflow-hidden">
        <div className="w-full h-full max-w-[1400px] bg-white shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] rounded-[2rem] md:rounded-[3rem] overflow-hidden border border-outline-variant/10 relative flex flex-col">
          {/* Browser Chrome */}
          <div className="h-12 bg-[#FAFBFA] border-b border-outline-variant/10 flex items-center px-6 gap-4 shrink-0">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-error/20" />
              <div className="w-3 h-3 rounded-full bg-secondary/20" />
              <div className="w-3 h-3 rounded-full bg-primary/20" />
            </div>
            <div className="flex-1 mx-4 md:mx-12 bg-white rounded-xl h-8 flex items-center px-4 border border-outline-variant/5">
              <span className="text-[10px] text-on-surface-variant font-mono opacity-40">https://{settings.heroSubtitle.toLowerCase().replace(/\s+/g, '-')}.vendly.io</span>
            </div>
            <div className="hidden sm:flex gap-6">
              <span className="material-symbols-outlined text-on-surface-variant text-lg opacity-40">devices</span>
              <span className="material-symbols-outlined text-on-surface-variant text-lg opacity-40">open_in_new</span>
            </div>
          </div>

          {/* Actual Preview Content */}
          <div className="flex-1 overflow-y-auto custom-scrollbar bg-white">
            <div style={{ 
              '--primary': settings.primaryColor,
              '--on-surface': settings.textColor,
              '--font-sans': settings.bodyFont,
              '--font-display': settings.headingFont
            } as any}>
              <Storefront customSettings={settings} />
            </div>
          </div>
        </div>

        {/* Floating Device Toggle (Desktop Only) */}
        <div className="hidden lg:flex absolute bottom-20 right-20 bg-white/80 backdrop-blur-xl p-2 rounded-full shadow-2xl border border-outline-variant/10 gap-2">
          <button className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined">desktop_windows</span>
          </button>
          <button className="w-12 h-12 rounded-full hover:bg-surface-container text-on-surface-variant flex items-center justify-center transition-colors">
            <span className="material-symbols-outlined">tablet_mac</span>
          </button>
          <button className="w-12 h-12 rounded-full hover:bg-surface-container text-on-surface-variant flex items-center justify-center transition-colors">
            <span className="material-symbols-outlined">smartphone</span>
          </button>
        </div>
      </main>
    </div>
  );
};

export default Customizer;
