import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { View } from '../types';
import { cn } from '../lib/utils';

interface OnboardingProps {
  onComplete: (view: View) => void;
}

const steps = [
  { id: 'business', label: 'Business', icon: 'storefront' },
  { id: 'store-name', label: 'Identity', icon: 'edit' },
  { id: 'theme', label: 'Aesthetic', icon: 'palette' },
  { id: 'launch', label: 'Launch', icon: 'rocket_launch' },
];

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    businessType: '',
    storeName: '',
    storeUrl: '',
    country: '',
  });

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete('customizer');
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStepContent = () => {
    switch (steps[currentStep].id) {
      case 'business':
        return (
          <div className="space-y-8">
            <div className="text-center lg:text-left mb-8">
              <h2 className="text-3xl md:text-4xl font-black tracking-tighter leading-tight">What is your <br/><span className="text-primary italic">domain?</span></h2>
              <p className="text-sm text-on-surface-variant mt-4 font-medium opacity-60">Select the category that best describes your business.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { id: 'physical', label: 'Physical Goods', desc: 'Apparel, tech, lifestyle items.', icon: 'package_2' },
                { id: 'digital', label: 'Digital Assets', desc: 'Software, courses, media.', icon: 'cloud_download' },
                { id: 'services', label: 'Professional Services', desc: 'Consulting, creative, tech.', icon: 'handshake' },
                { id: 'other', label: 'Custom Venture', desc: 'Unique business models.', icon: 'more_horiz' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => {
                    setFormData({ ...formData, businessType: opt.id });
                    nextStep();
                  }}
                  className={cn(
                    "flex flex-col p-6 md:p-8 border rounded-[2rem] transition-all text-left group relative overflow-hidden",
                    formData.businessType === opt.id 
                      ? 'border-primary bg-primary/5 ring-1 ring-primary' 
                      : 'border-outline-variant/20 hover:border-primary/50 bg-white'
                  )}
                >
                  <div className="w-12 h-12 rounded-2xl bg-surface-container flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-all">
                    <span className="material-symbols-outlined">{opt.icon}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-black text-on-surface tracking-tight mb-1">{opt.label}</h3>
                    <p className="text-[11px] text-on-surface-variant font-medium opacity-60 leading-relaxed">{opt.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        );
      case 'store-name':
        return (
          <div className="space-y-10">
            <div className="text-center lg:text-left mb-8">
              <h2 className="text-3xl md:text-4xl font-black tracking-tighter leading-tight">Define your <br/><span className="text-primary italic">identity.</span></h2>
              <p className="text-sm text-on-surface-variant mt-4 font-medium opacity-60">Your brand identity is how vendors and customers will recognize you.</p>
            </div>
            <div className="space-y-8 max-w-md mx-auto lg:mx-0">
              <div className="space-y-3">
                <label className="text-[10px] uppercase tracking-[0.3em] font-black text-on-surface-variant opacity-60">Store Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Vandelay Industries"
                  className="w-full p-5 bg-[#FAFBFA] border border-outline-variant/20 rounded-2xl focus:border-primary focus:ring-0 transition-all font-bold tracking-tight text-lg"
                  value={formData.storeName}
                  onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] uppercase tracking-[0.3em] font-black text-on-surface-variant opacity-60">Platform URL</label>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="vandelay"
                    className="w-full p-5 pr-36 bg-[#FAFBFA] border border-outline-variant/20 rounded-2xl focus:border-primary focus:ring-0 transition-all font-bold tracking-tight text-lg"
                  />
                  <span className="absolute right-5 top-1/2 -translate-y-1/2 text-[10px] font-black text-primary uppercase tracking-[0.2em]">.vendly.io</span>
                </div>
              </div>
              <button 
                onClick={nextStep}
                disabled={!formData.storeName}
                className="w-full py-5 bg-on-surface text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[11px] hover:bg-primary transition-all disabled:opacity-20 shadow-2xl shadow-black/10"
              >
                Establish Identity
              </button>
            </div>
          </div>
        );
      case 'theme':
        return (
          <div className="space-y-10">
            <div className="text-center lg:text-left mb-8">
              <h2 className="text-3xl md:text-4xl font-black tracking-tighter leading-tight">Select your <br/><span className="text-primary italic">aesthetic.</span></h2>
              <p className="text-sm text-on-surface-variant mt-4 font-medium opacity-60">Choose the visual language for your elite storefront.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                { id: 'architect', name: 'Architectural', img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=400' },
                { id: 'minimal', name: 'Minimalist', img: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&q=80&w=400' },
                { id: 'vibrant', name: 'Vibrant', img: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=400' },
                { id: 'classic', name: 'Classic', img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=400' },
              ].map((theme) => (
                <button
                  key={theme.id}
                  onClick={nextStep}
                  className="group relative aspect-[16/10] rounded-[2rem] overflow-hidden border-2 border-transparent hover:border-primary transition-all shadow-lg"
                >
                  <img src={theme.img} alt={theme.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-6">
                    <span className="text-white font-black uppercase tracking-[0.2em] text-[10px]">{theme.name}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        );
      default:
        return (
          <div className="text-center py-12 md:py-20">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-24 h-24 md:w-32 md:h-32 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-10"
            >
              <span className="material-symbols-outlined text-5xl md:text-6xl text-primary">verified</span>
            </motion.div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter leading-tight mb-6">READY FOR <br/><span className="text-primary italic">LAUNCH.</span></h2>
            <p className="text-on-surface-variant text-base md:text-lg max-w-md mx-auto font-medium opacity-60 leading-relaxed mb-12">
              Your store is ready. Proceed to the customizer to design your perfect storefront.
            </p>
            <button 
              onClick={nextStep}
              className="px-12 md:px-16 py-5 md:py-6 bg-on-surface text-white rounded-full font-black uppercase tracking-[0.2em] text-[11px] hover:bg-primary transition-all shadow-2xl shadow-black/10"
            >
              Enter Customizer
            </button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFBFA] flex flex-col selection:bg-primary selection:text-white overflow-hidden">
      {/* Header / Stepper */}
      <header className="bg-white/80 backdrop-blur-xl border-b border-outline-variant/10 px-4 md:px-12 py-6 md:py-8 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary flex items-center justify-center rounded-lg">
              <span className="material-symbols-outlined text-white text-xl">storefront</span>
            </div>
            <span className="text-lg font-black tracking-tighter uppercase hidden sm:block">Vendly</span>
          </div>

          <div className="flex-1 max-w-2xl flex items-center justify-center gap-2 md:gap-4">
            {steps.map((step, i) => (
              <React.Fragment key={step.id}>
                <div className="flex flex-col items-center gap-2">
                  <div className={cn(
                    "w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center text-[10px] font-black transition-all duration-500",
                    i <= currentStep ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-surface-container text-on-surface-variant opacity-40'
                  )}>
                    {i < currentStep ? <span className="material-symbols-outlined text-sm">check</span> : i + 1}
                  </div>
                  <span className={cn(
                    "text-[8px] md:text-[9px] uppercase tracking-[0.2em] font-black hidden md:block",
                    i <= currentStep ? 'text-primary' : 'text-on-surface-variant opacity-40'
                  )}>{step.label}</span>
                </div>
                {i < steps.length - 1 && (
                  <div className={cn(
                    "flex-1 h-[2px] max-w-[60px] transition-all duration-700",
                    i < currentStep ? 'bg-primary' : 'bg-surface-container opacity-40'
                  )} />
                )}
              </React.Fragment>
            ))}
          </div>

          <button 
            onClick={() => onComplete('admin')} 
            className="text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant hover:text-primary transition-colors"
          >
            Exit
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4 md:p-12 relative">
        {/* Background Elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-primary/[0.02] rounded-full blur-[120px] -z-10" />
        
        <div className="w-full max-w-4xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: "circOut" }}
              className="bg-white rounded-[3rem] p-8 md:p-16 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.05)] border border-outline-variant/10 relative overflow-hidden"
            >
              {/* Background Decoration */}
              <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
                <span className="material-symbols-outlined text-[240px]">{steps[currentStep].icon}</span>
              </div>

              <div className="relative z-10">
                {renderStepContent()}
              </div>

              {currentStep > 0 && currentStep < steps.length - 1 && (
                <button 
                  onClick={prevStep}
                  className="absolute left-8 md:left-16 top-8 md:top-16 text-on-surface-variant hover:text-primary transition-colors flex items-center gap-2 group"
                >
                  <span className="material-symbols-outlined text-sm group-hover:-translate-x-1 transition-transform">arrow_back</span>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">Back</span>
                </button>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Footer Status */}
      <div className="px-12 py-8 flex justify-between items-center opacity-20">
        <div className="flex gap-4">
          {[1,2,3].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-on-surface" />)}
        </div>
        <span className="text-[9px] font-black uppercase tracking-[0.3em]">System.Onboarding_v2.4</span>
      </div>
    </div>
  );
};

export default Onboarding;
