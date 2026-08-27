'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Eye, EyeOff, Sun, Moon, ShieldCheck, Cpu, Lock, 
  Settings, Mail, User, Sparkles, Database, AlertCircle, 
  ArrowUpRight, ArrowDownRight, KeyRound 
} from 'lucide-react';
import { supabase, getSupabaseConfig, saveSupabaseConfig, isMockMode } from '@/lib/supabase';
import ParticlesBackground from '@/components/ParticlesBackground';

// Static Stock Ticker data
const tickerStocks = [
  { symbol: 'AAPL', price: 181.18, change: 2.4, isUp: true },
  { symbol: 'TSLA', price: 179.24, change: 1.8, isUp: true },
  { symbol: 'NVDA', price: 924.15, change: 3.2, isUp: true },
  { symbol: 'BTC', price: 67420, change: 4.5, isUp: true },
  { symbol: 'ETH', price: 3512.50, change: 2.7, isUp: true },
  { symbol: 'VOO', price: 468.25, change: 0.8, isUp: true },
  { symbol: 'SPY', price: 510.40, change: -0.4, isUp: false },
  { symbol: 'GOLD', price: 2180.20, change: -0.1, isUp: false },
];

const ariaMessages = [
  "Hello! I am Aria, your AI wealth advisor. I analyze asset allocations, calibrate risk profiles, and rebalance index weights.",
  "Tax Loss Harvesting monitors cost-basis lots in down-markets, harvesting losses to offset gains while preserving index tracking.",
  "Equities drift occurs when high-growth elements exceed targets. Rebalancing sells excess shares and locks in gains to mitigate drawdown risk."
];

export default function LoginPage() {
  const router = useRouter();

  // Theme State
  const [isDark, setIsDark] = useState(true);

  // Connection & Auth States
  const [dbConfig, setDbConfig] = useState({ url: '', key: '', isConfigured: false });
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  
  // Input fields
  const [dbUrlInput, setDbUrlInput] = useState('');
  const [dbKeyInput, setDbKeyInput] = useState('');
  
  const [fullNameInput, setFullNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  
  // Loading & Error States
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [dbError, setDbError] = useState(false);
  
  // Forgot Password Modal
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [resetEmailInput, setResetEmailInput] = useState('');
  const [resetSent, setResetSent] = useState(false);

  // Aria messages cycle
  const [ariaIndex, setAriaIndex] = useState(0);

  // Load configuration and theme on Mount to prevent Hydration errors
  useEffect(() => {
    // Theme setup
    const savedTheme = localStorage.getItem('theme') || 'dark';
    const isDarkTheme = savedTheme === 'dark';
    setIsDark(isDarkTheme);
    if (isDarkTheme) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Supabase config check
    const config = getSupabaseConfig();
    setDbConfig(config);
    if (config.isConfigured) {
      setDbUrlInput(config.url);
      setDbKeyInput(config.key);
      
      // Auto-populate email if Remember Me was selected
      const savedEmail = localStorage.getItem('rememberedEmail');
      if (savedEmail) {
        setEmailInput(savedEmail);
        setRememberMe(true);
      }

      // Check current session
      if (supabase) {
        supabase.auth.getSession().then((res: any) => {
          const session = res?.data?.session;
          if (session) {
            router.push('/dashboard');
          }
        });
      }
    }

    // Aria text rotator loop
    const ariaInterval = setInterval(() => {
      setAriaIndex((prev) => (prev + 1) % ariaMessages.length);
    }, 6500);

    return () => clearInterval(ariaInterval);
  }, [router]);

  // Toggle Theme Handler
  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  // Supabase connection setup handler
  const handleDbSetup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dbUrlInput || !dbKeyInput) {
      setErrorMessage("Please specify both the Supabase URL and Anon Key.");
      return;
    }
    saveSupabaseConfig(dbUrlInput, dbKeyInput);
  };

  // Traditional Login/Register Submit
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    setLoading(true);
    setErrorMessage('');

    try {
      if (isRegister) {
        const { data, error } = await supabase.auth.signUp({
          email: emailInput,
          password: passwordInput,
          options: {
            data: {
              full_name: fullNameInput
            }
          }
        });
        if (error) throw error;

        if (data.user && data.session) {
          if (rememberMe) {
            localStorage.setItem('rememberedEmail', emailInput);
          } else {
            localStorage.removeItem('rememberedEmail');
          }
          router.push('/dashboard');
        } else {
          alert("Registration request sent! If email validation is enabled, check your mailbox. Otherwise, log in now.");
          setIsRegister(false);
          setPasswordInput('');
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: emailInput,
          password: passwordInput,
        });
        if (error) throw error;

        if (data.session) {
          if (rememberMe) {
            localStorage.setItem('rememberedEmail', emailInput);
          } else {
            localStorage.removeItem('rememberedEmail');
          }
          router.push('/dashboard');
        }
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  // OAuth Providers Login
  const handleOAuthSignIn = async (provider: 'google' | 'github') => {
    if (!supabase) return;
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: window.location.origin + '/dashboard',
        }
      });
      if (error) throw error;
    } catch (err: any) {
      console.error(err);
      setErrorMessage(`OAuth login via ${provider} failed: ${err.message}`);
      setLoading(false);
    }
  };

  // Forgot password request
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmailInput, {
        redirectTo: window.location.origin + '/dashboard?action=reset_password',
      });
      if (error) throw error;
      setResetSent(true);
    } catch (err: any) {
      console.error(err);
      alert(`Reset error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Reset Supabase connection keys in UI
  const handleResetConnection = () => {
    localStorage.removeItem('supabaseUrl');
    localStorage.removeItem('supabaseKey');
    window.location.reload();
  };

  return (
    <div className="relative min-h-screen w-screen flex flex-col justify-between select-none overflow-x-hidden bg-theme-bg text-theme-fg transition-colors duration-300">
      
      {/* 1. Scrolling Stock Ticker */}
      <div className="w-full h-11 border-b border-theme-border glass-panel z-40 fixed top-0 left-0 flex items-center overflow-hidden">
        <div className="flex whitespace-nowrap animate-ticker py-2">
          {Array.from({ length: 3 }).map((_, repeatIndex) => (
            <React.Fragment key={repeatIndex}>
              {tickerStocks.map((stock) => (
                <div key={`${repeatIndex}-${stock.symbol}`} className="inline-flex items-center mx-6 gap-2 text-xs font-semibold">
                  <span className="text-theme-fg opacity-75">{stock.symbol}</span>
                  <span className="font-heading text-theme-fg font-bold">${stock.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  <span className={`inline-flex items-center text-[10px] font-bold ${stock.isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {stock.isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {stock.change}%
                  </span>
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Interactive Particles Background */}
      <ParticlesBackground />

      {/* Floating Theme Switch & Settings inside navbar/header */}
      <div className="fixed top-14 right-6 flex items-center gap-4 z-40">
        {dbConfig.isConfigured && (
          <button 
            onClick={handleResetConnection}
            title="Database Connection Options"
            className="w-9 h-9 rounded-lg border border-theme-border glass-panel flex items-center justify-center cursor-pointer text-theme-fg opacity-75 hover:opacity-100 transition-opacity"
          >
            <Settings className="w-4 h-4" />
          </button>
        )}
        <button 
          onClick={toggleTheme}
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="w-9 h-9 rounded-lg border border-theme-border glass-panel flex items-center justify-center cursor-pointer text-theme-fg hover:scale-105 transition-transform"
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-950" />}
        </button>
      </div>

      {/* Main Core Area */}
      <div className="flex-grow flex items-center justify-center px-6 pt-24 pb-12 z-10 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Hero Section & Floating Aria Advisor */}
        <div className="lg:col-span-7 flex flex-col justify-center items-start text-left gap-6 select-none lg:pr-6">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/10 border border-violet-500/20 text-violet-400"
          >
            <Sparkles className="w-3 h-3" />
            Next Generation Wealth Ecosystem
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl font-black font-heading leading-tight tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-theme-fg via-theme-fg to-violet-500"
          >
            Manage Wealth With <br />
            Systematic AI Intelligence.
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base text-theme-fg/70 max-w-lg leading-relaxed"
          >
            Optimize index distributions, stress-test volatile markets, and execute automated tax lot harvest models on a professional, secure platform.
          </motion.p>

          {/* Floating Aria Avatar Widget */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="w-full max-w-lg mt-6 relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 to-cyan-500/10 rounded-2xl blur-xl" />
            
            <div className="relative glass-panel rounded-2xl p-6 flex flex-col sm:flex-row gap-5 items-center sm:items-start border border-theme-border">
              {/* Pulsing Avatar Sphere */}
              <div className="w-14 h-14 rounded-full flex-shrink-0 bg-gradient-to-tr from-violet-600 to-cyan-500 flex items-center justify-center text-white text-xl font-bold animate-float-aria relative cursor-pointer">
                A
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-[3px] border-[#0A0E1A] rounded-full" />
              </div>

              {/* Chat bubble body */}
              <div className="flex-grow flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold tracking-wide text-theme-fg font-heading">ARIA // Wealth Intelligence</h4>
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-500 font-bold uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active
                  </div>
                </div>

                <div className="min-h-[64px]">
                  <AnimatePresence mode="wait">
                    <motion.p 
                      key={ariaIndex}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      transition={{ duration: 0.4 }}
                      className="text-xs text-theme-fg/75 leading-relaxed font-medium"
                    >
                      &ldquo;{ariaMessages[ariaIndex]}&rdquo;
                    </motion.p>
                  </AnimatePresence>
                </div>
                
                {/* Micro typing dots */}
                <div className="flex gap-1.5 mt-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-theme-fg/20 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-theme-fg/20 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-theme-fg/20 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Card Form Login Column */}
        <div className="lg:col-span-5 w-full flex justify-center z-10">
          <div className="relative w-full max-w-md">
            
            {/* Login Card Animated Gradient Background Frame */}
            <div className="absolute -inset-[1px] bg-gradient-to-r from-violet-500 via-cyan-500 to-indigo-500 rounded-3xl blur-sm opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
            
            <div className="relative w-full bg-theme-card border border-theme-border rounded-3xl px-8 py-10 shadow-2xl glass-panel flex flex-col gap-6">
              
              {!dbConfig.isConfigured ? (
                /* --- DATABASE SETUP SCREEN --- */
                <div className="flex flex-col gap-5">
                  <div className="text-center flex flex-col gap-2">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-violet-600 to-cyan-500 flex items-center justify-center text-white mx-auto shadow-lg shadow-violet-500/20">
                      <Database className="w-5 h-5" />
                    </div>
                    <h2 className="text-2xl font-black font-heading tracking-tight mt-2 text-theme-fg">Database Setup</h2>
                    <p className="text-xs text-theme-fg/60">Connect your Supabase project to synchronize wealth accounts.</p>
                  </div>

                  <form onSubmit={handleDbSetup} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-theme-fg/65 uppercase tracking-wider">Supabase URL</label>
                      <input 
                        type="url"
                        value={dbUrlInput}
                        onChange={(e) => setDbUrlInput(e.target.value)}
                        placeholder="https://your-project.supabase.co"
                        required
                        className="w-full bg-theme-input border border-theme-border focus:border-violet-500 rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors text-theme-fg font-medium"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-theme-fg/65 uppercase tracking-wider">Anon Public Key</label>
                      <input 
                        type="password"
                        value={dbKeyInput}
                        onChange={(e) => setDbKeyInput(e.target.value)}
                        placeholder="eyJhbGciOiJIUzI1NiIsInR5..."
                        required
                        className="w-full bg-theme-input border border-theme-border focus:border-violet-500 rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors text-theme-fg font-medium"
                      />
                    </div>

                    <button 
                      type="submit"
                      className="w-full py-3.5 bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white font-bold text-sm rounded-xl cursor-pointer hover:shadow-lg hover:shadow-violet-500/10 transition duration-300 flex items-center justify-center gap-2"
                    >
                      <Database className="w-4 h-4" /> Link Database
                    </button>
                    
                    <button 
                      type="button"
                      onClick={() => saveSupabaseConfig('https://mock.supabase.co', 'mock-anon-key')}
                      className="w-full py-3.5 bg-theme-input hover:bg-violet-600/10 text-violet-400 hover:text-violet-300 border border-theme-border hover:border-violet-500/20 font-bold text-sm rounded-xl cursor-pointer transition duration-300 flex items-center justify-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" /> Launch Demo Mode (No Setup)
                    </button>
                  </form>

                  <div className="text-center text-[10px] text-theme-fg/50 px-2 leading-relaxed">
                    By submitting, your keys are stored locally in your browser cache (`localStorage`) and never shared outside your system.
                  </div>
                </div>
              ) : (
                /* --- AUTH LOGIN/REGISTER SCREEN --- */
                <div className="flex flex-col gap-5">
                  <div className="text-center flex flex-col gap-2">
                    <h2 className="text-2xl font-black font-heading tracking-tight text-theme-fg">
                      {isRegister ? "Create Account" : "Access Platform"}
                    </h2>
                    <p className="text-xs text-theme-fg/60">
                      {isRegister ? "Join Aura Wealth to start optimizing indices." : "Provide credentials to authorize your dashboard session."}
                    </p>
                  </div>

                  {isMockMode && (
                    <div className="flex gap-2.5 items-start p-3.5 bg-violet-500/10 border border-violet-500/20 text-violet-400 rounded-xl text-xs leading-normal">
                      <Sparkles className="w-4.5 h-4.5 flex-shrink-0 mt-0.5" />
                      <div className="text-left">
                        <span className="font-bold block">Demo Mode Active</span>
                        <span className="opacity-80">No live database is connected. Any credentials will authorize immediately and save details locally in your browser.</span>
                      </div>
                    </div>
                  )}

                  {/* Auth Tabs */}
                  <div className="grid grid-cols-2 bg-theme-input border border-theme-border p-1 rounded-xl">
                    <button 
                      onClick={() => { setIsRegister(false); setErrorMessage(''); }}
                      className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${!isRegister ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md' : 'text-theme-fg/60 hover:text-theme-fg'}`}
                    >
                      Sign In
                    </button>
                    <button 
                      onClick={() => { setIsRegister(true); setErrorMessage(''); }}
                      className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${isRegister ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md' : 'text-theme-fg/60 hover:text-theme-fg'}`}
                    >
                      Sign Up
                    </button>
                  </div>

                  {/* Provider Login Buttons */}
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => handleOAuthSignIn('google')}
                      disabled={loading}
                      className="py-2.5 bg-white border border-gray-200/90 rounded-xl cursor-pointer hover:bg-gray-50 flex items-center justify-center gap-2 transition duration-300 shadow-sm disabled:opacity-50"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path fill="#EA4335" d="M12 5.04c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 1.84 14.9 1 12 1 7.35 1 3.39 3.65 1.5 7.5l3.86 3C6.27 7.74 8.9 5.04 12 5.04z" />
                        <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.57l3.73 2.89c2.18-2 3.7-4.97 3.7-8.61z" />
                        <path fill="#FBBC05" d="M5.36 10.5a7.16 7.16 0 0 1 0-4.32L1.5 3.18C.54 5.12 0 7.29 0 9.5s.54 4.38 1.5 6.32l3.86-3.32z" />
                        <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.73-2.89c-1.04.7-2.38 1.12-4.23 1.12-3.1 0-5.73-2.7-6.64-5.46l-3.86 3C3.39 20.35 7.35 23 12 23z" />
                      </svg>
                      <span className="text-xs font-bold text-gray-700">Google</span>
                    </button>
                    
                    <button 
                      onClick={() => handleOAuthSignIn('github')}
                      disabled={loading}
                      className="py-2.5 bg-neutral-900 border border-neutral-800 rounded-xl cursor-pointer hover:bg-neutral-800 flex items-center justify-center gap-2 transition duration-300 shadow-sm disabled:opacity-50"
                    >
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0012 2z" />
                      </svg>
                      <span className="text-xs font-bold text-white">GitHub</span>
                    </button>
                  </div>

                  {/* Separator Line */}
                  <div className="flex items-center gap-3 my-1">
                    <div className="flex-grow h-[1px] bg-theme-border" />
                    <span className="text-[10px] text-theme-fg/40 font-bold uppercase tracking-wider">or email access</span>
                    <div className="flex-grow h-[1px] bg-theme-border" />
                  </div>

                  {/* Form */}
                  <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4">
                    {isRegister && (
                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-bold text-theme-fg/60 uppercase tracking-wider">Full Name</label>
                        <div className="relative flex items-center">
                          <User className="absolute left-3 w-4 h-4 text-theme-fg/40" />
                          <input 
                            type="text"
                            value={fullNameInput}
                            onChange={(e) => setFullNameInput(e.target.value)}
                            placeholder="Alex Vance"
                            required
                            className="w-full bg-theme-input border border-theme-border focus:border-violet-500 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none transition-colors text-theme-fg font-medium"
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] font-bold text-theme-fg/60 uppercase tracking-wider">Email Address</label>
                      <div className="relative flex items-center">
                        <Mail className="absolute left-3 w-4 h-4 text-theme-fg/40" />
                        <input 
                          type="email"
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          placeholder="name@domain.com"
                          required
                          className="w-full bg-theme-input border border-theme-border focus:border-violet-500 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none transition-colors text-theme-fg font-medium"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between items-center">
                        <label className="text-[9px] font-bold text-theme-fg/60 uppercase tracking-wider">Password</label>
                        {!isRegister && (
                          <button 
                            type="button"
                            onClick={() => { setForgotModalOpen(true); setResetSent(false); }}
                            className="text-[10px] text-violet-400 hover:text-violet-300 font-semibold cursor-pointer transition-colors"
                          >
                            Forgot Password?
                          </button>
                        )}
                      </div>
                      <div className="relative flex items-center">
                        <Lock className="absolute left-3 w-4 h-4 text-theme-fg/40" />
                        <input 
                          type={showPassword ? "text" : "password"}
                          value={passwordInput}
                          onChange={(e) => setPasswordInput(e.target.value)}
                          placeholder="••••••••"
                          required
                          className="w-full bg-theme-input border border-theme-border focus:border-violet-500 rounded-xl pl-10 pr-10 py-2.5 text-sm focus:outline-none transition-colors text-theme-fg font-medium"
                        />
                        <button 
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 text-theme-fg/45 hover:text-theme-fg/80 transition-colors cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Remember me option */}
                    <div className="flex items-center gap-2 mt-1">
                      <label className="relative flex items-center cursor-pointer">
                        <input 
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-4 h-4 rounded border border-theme-border bg-theme-input peer-checked:bg-gradient-to-r peer-checked:from-violet-600 peer-checked:to-cyan-500 flex items-center justify-center transition-colors">
                          <svg className="w-2.5 h-2.5 text-white scale-0 peer-checked:scale-100 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </div>
                      </label>
                      <span className="text-xs text-theme-fg/70 font-medium">Remember my connection preference</span>
                    </div>

                    {/* Error Alerts */}
                    {errorMessage && (
                      <div className="flex gap-2.5 items-start p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs leading-normal animate-shake">
                        <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>{errorMessage}</span>
                      </div>
                    )}

                    <button 
                      type="submit"
                      disabled={loading}
                      className="w-full mt-3 py-3.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-sm rounded-xl cursor-pointer hover:shadow-lg hover:shadow-violet-500/10 transition duration-300 flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4" />
                          {isRegister ? "Create Account" : "Authorize Session"}
                        </>
                      )}
                    </button>
                  </form>
                </div>
              )}

              {/* Badges footer */}
              <div className="flex justify-between items-center border-t border-theme-border pt-5 text-[10px] text-theme-fg/50 font-bold uppercase tracking-wider">
                <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Bank Security</span>
                <span className="flex items-center gap-1"><Cpu className="w-3.5 h-3.5 text-violet-400" /> AI Powered</span>
                <span className="flex items-center gap-1"><KeyRound className="w-3.5 h-3.5 text-cyan-400" /> Encrypted</span>
              </div>

            </div>
          </div>
        </div>

      </div>

      {/* 2. Forgot Password Modal */}
      <AnimatePresence>
        {forgotModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setForgotModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-sm bg-theme-card border border-theme-border rounded-2xl p-7 shadow-2xl glass-panel flex flex-col gap-5 text-center overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-violet-600 to-cyan-500" />

              {!resetSent ? (
                <>
                  <div className="flex flex-col gap-2 mt-2">
                    <h3 className="text-lg font-black font-heading text-theme-fg">Reset Auth Password</h3>
                    <p className="text-xs text-theme-fg/60">Provide your account email to receive a secure recovery redirection link.</p>
                  </div>

                  <form onSubmit={handleForgotPassword} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5 text-left">
                      <label className="text-[9px] font-bold text-theme-fg/60 uppercase tracking-wider">Registered Email</label>
                      <input 
                        type="email"
                        value={resetEmailInput}
                        onChange={(e) => setResetEmailInput(e.target.value)}
                        placeholder="alex@example.com"
                        required
                        className="w-full bg-theme-input border border-theme-border focus:border-violet-500 rounded-xl px-4 py-2.5 text-sm focus:outline-none transition-colors text-theme-fg font-medium"
                      />
                    </div>

                    <button 
                      type="submit"
                      disabled={loading}
                      className="w-full py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold text-xs rounded-xl cursor-pointer hover:shadow-lg transition duration-300 flex items-center justify-center gap-2"
                    >
                      {loading ? 'Sending Request...' : 'Send Recovery Redirection'}
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex flex-col gap-4 py-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <h3 className="text-md font-bold text-theme-fg font-heading">Recovery Dispatch Issued</h3>
                    <p className="text-xs text-theme-fg/70 leading-relaxed">
                      We have dispatched a secure authentication key update URL to <strong>{resetEmailInput}</strong>. Open the message to calibrate a new password.
                    </p>
                  </div>
                  <button 
                    onClick={() => setForgotModalOpen(false)}
                    className="w-full py-2.5 bg-theme-input border border-theme-border hover:bg-theme-input/80 text-theme-fg font-bold text-xs rounded-xl cursor-pointer transition"
                  >
                    Done
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Footer */}
      <footer suppressHydrationWarning className="w-full border-t border-theme-border/50 py-5 text-center text-[10px] font-semibold text-theme-fg/40 uppercase tracking-wider z-10 glass-panel">
        &copy; {new Date().getFullYear()} Aura Wealth Technologies LLC. All rights reserved. Registered SEC Advisor.
      </footer>

    </div>
  );
}
