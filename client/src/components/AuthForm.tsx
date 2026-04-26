'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, signupSchema, LoginInput, SignupInput } from '@/schemas/auth.schema';
import { useAuth } from '@/context/AuthContext';

const AuthForm: React.FC<{ mode: 'login' | 'signup' }> = ({ mode }) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialRole = searchParams.get('role') || 'client'; 
  const [selectedRole, setSelectedRole] = useState<'client' | 'reseller'>(initialRole as any);
  const { login, register: signupAction } = useAuth();

  const [isLoading, setIsLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupInput>({
    resolver: zodResolver(mode === 'login' ? loginSchema : signupSchema) as any,
    mode: 'onBlur',
  });

  const onSubmit = async (data: SignupInput) => {
    setIsLoading(true);
    setGlobalError('');
    try {
      if (mode === 'login') {
        await login({ email: data.email, password: data.password });
      } else {
        await signupAction({ ...data, role: selectedRole });
      }
    } catch (err: any) {
      setGlobalError(err.response?.data?.error?.message || 'Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-full overflow-hidden flex selection:bg-primary selection:text-white font-sans bg-white">
      <div className="flex-1 overflow-y-auto relative flex flex-col">
        <div className="flex-1 flex flex-col justify-center items-center py-12 px-6 sm:px-12 relative min-h-max">
          <Link href="/" className="absolute top-8 left-8 sm:top-12 sm:left-12 flex items-center gap-2 hover:opacity-80 transition-opacity z-10">
            <div className="w-6 h-6 bg-primary rounded flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-sm">storefront</span>
            </div>
            <span className="text-xl font-black tight-tracking text-on-surface">Vendly</span>
          </Link>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-[420px]"
          >
            <div className="text-center mb-8">
              <h2 className="text-2xl font-black tight-tracking mb-2 text-on-surface">
                {mode === 'login' ? 'Sign in to Vendly' : 'Create your account'}
              </h2>
              <p className="text-sm text-outline font-medium">
                {mode === 'login' 
                  ? 'Welcome back! Please enter your details.' 
                  : 'Start building your dream store today'}
              </p>
            </div>

            {globalError && (
              <div className="mb-4 p-3 bg-error-container text-error text-sm font-bold rounded-xl border border-error/30 text-center">
                {globalError}
              </div>
            )}

            {mode === 'signup' && (
              <div className="flex bg-surface-container-low p-1 rounded-xl mb-8">
                <button
                  type="button"
                  onClick={() => setSelectedRole('client')}
                  className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${
                    selectedRole === 'client' 
                      ? 'bg-white text-on-surface shadow-sm' 
                      : 'text-outline hover:text-on-surface'
                  }`}
                >
                  Business Owner
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('reseller')}
                  className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${
                    selectedRole === 'reseller' 
                      ? 'bg-white text-on-surface shadow-sm' 
                      : 'text-outline hover:text-on-surface'
                  }`}
                >
                  Reseller Partner
                </button>
              </div>
            )}

            <button 
              type="button" 
              className="flex w-full items-center justify-center rounded-xl border border-outline-variant/30 bg-white h-12 px-4 text-sm font-bold text-on-surface hover:bg-surface-container-lowest transition-colors shadow-sm gap-3 mb-6"
            >
              <img className="w-5 h-5" alt="Google" src="https://www.svgrepo.com/show/475656/google-color.svg" />
              Continue with Google
            </button>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-outline-variant/20" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-4 text-outline font-bold tracking-widest text-[9px]">Or email</span>
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {mode === 'signup' && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface ml-1">Full Name</label>
                    <input 
                      {...register('fullName' as any)}
                      type="text" 
                      className={`flex h-12 w-full rounded-xl border ${errors.fullName ? 'border-error ring-1 ring-error' : 'border-outline-variant/30'} bg-surface-container-lowest px-4 text-sm placeholder:text-outline/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all`} 
                      placeholder="John Doe" 
                    />
                    {errors.fullName && <p className="text-[10px] text-error font-bold ml-1">{errors.fullName.message}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface ml-1">Phone Number</label>
                    <input 
                      {...register('phoneNumber' as any)}
                      type="tel" 
                      className={`flex h-12 w-full rounded-xl border ${errors.phoneNumber ? 'border-error ring-1 ring-error' : 'border-outline-variant/30'} bg-surface-container-lowest px-4 text-sm placeholder:text-outline/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all`} 
                      placeholder="+233 24 123 4567" 
                    />
                    {errors.phoneNumber && <p className="text-[10px] text-error font-bold ml-1">{errors.phoneNumber.message}</p>}
                  </div>
                </>
              )}
              
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-on-surface ml-1">Email address</label>
                <input 
                  {...register('email')}
                  type="email" 
                  className={`flex h-12 w-full rounded-xl border ${errors.email ? 'border-error ring-1 ring-error' : 'border-outline-variant/30'} bg-surface-container-lowest px-4 text-sm placeholder:text-outline/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all`} 
                  placeholder="you@example.com" 
                />
                {errors.email && <p className="text-[10px] text-error font-bold ml-1">{errors.email.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-on-surface ml-1">Password</label>
                <div className="relative">
                  <input 
                    {...register('password')}
                    type="password" 
                    className={`flex h-12 w-full rounded-xl border ${errors.password ? 'border-error ring-1 ring-error' : 'border-outline-variant/30'} bg-surface-container-lowest px-4 text-sm placeholder:text-outline/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all`} 
                    placeholder="••••••••" 
                  />
                  <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-outline/50 text-sm cursor-pointer hover:text-on-surface">visibility_off</span>
                </div>
                {errors.password && <p className="text-[10px] text-error font-bold ml-1">{errors.password.message}</p>}
              </div>

              {mode === 'signup' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface ml-1">Confirm Password</label>
                  <div className="relative">
                    <input 
                      {...register('confirmPassword' as any)}
                      type="password" 
                      className={`flex h-12 w-full rounded-xl border ${errors.confirmPassword ? 'border-error ring-1 ring-error' : 'border-outline-variant/30'} bg-surface-container-lowest px-4 text-sm placeholder:text-outline/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all`} 
                      placeholder="••••••••" 
                    />
                    <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-outline/50 text-sm cursor-pointer hover:text-on-surface">visibility_off</span>
                  </div>
                  {errors.confirmPassword && <p className="text-[10px] text-error font-bold ml-1">{errors.confirmPassword.message}</p>}
                </div>
              )}

              {mode === 'login' && (
                <div className="flex justify-end pt-1">
                  <a href="#" className="text-[10px] font-bold text-primary hover:underline uppercase tracking-widest">Forgot password?</a>
                </div>
              )}

              <button 
                disabled={isLoading}
                type="submit" 
                className="w-full flex items-center justify-center rounded-xl bg-on-surface text-white h-12 px-4 text-sm font-bold hover:bg-on-surface/90 transition-colors shadow-lg disabled:opacity-50 mt-6"
              >
                {isLoading ? (
                  <span className="material-symbols-outlined animate-spin font-bold">autorenew</span>
                ) : (
                  mode === 'login' ? 'Sign In' : 'Create Account'
                )}
              </button>
            </form>

            <p className="mt-8 text-center text-xs font-medium text-outline">
              {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
              <Link 
                href={mode === 'login' ? '/auth/signup' : '/auth/login'} 
                className="font-bold text-primary hover:underline"
              >
                {mode === 'login' ? 'Sign up' : 'Log in'}
              </Link>
            </p>
          </motion.div>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 relative overflow-hidden flex-col items-center justify-center p-12 bg-cover bg-center h-full" style={{ background: 'linear-gradient(135deg, #103b2f 0%, #1e5a49 50%, #2c7a63 100%)' }}>
        <div className="absolute inset-0 bg-black/10" />

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="relative z-10 w-full flex flex-col items-center text-center justify-center"
        >
          <h2 className="text-4xl xl:text-5xl font-black tight-tracking text-white leading-[1.1]">
            Build your dream <br/>
            <span className="text-[#E5D283]">online store</span> today.
          </h2>
        </motion.div>
      </div>
    </div>
  );
};

export default AuthForm;
