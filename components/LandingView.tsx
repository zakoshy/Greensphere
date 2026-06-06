'use client';

import React from 'react';
import { motion } from 'motion/react';
import Image from 'next/image';
import { ShieldCheck, MapPin, Award, EyeOff, TreeDeciduous, Users, Sparkles, ArrowRight } from 'lucide-react';

interface LandingViewProps {
  onEnterApp: () => void;
  onEnterAdmin: () => void;
}

export default function LandingView({ onEnterApp, onEnterAdmin }: LandingViewProps) {
  return (
    <div id="landing-root" className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-between overflow-hidden selection:bg-emerald-600 selection:text-white relative">
      {/* High-fidelity Crisp Eco Backdrop with low opacity & refined radial mask */}
      <div className="absolute inset-0 z-0 select-none pointer-events-none overflow-hidden">
        <Image 
          src="https://images.unsplash.com/photo-1473448912268-2022ce9509d8?q=80&w=1600"
          alt="Lush environmental canopy reflection"
          fill
          sizes="100vw"
          className="object-cover opacity-[0.14] saturate-[1.1] mix-blend-darken transition-opacity duration-1000"
          referrerPolicy="no-referrer"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50/10 via-slate-50/65 to-slate-50/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_40%_35%,transparent_15%,rgba(248,250,252,0.85)_85%)]" />
      </div>

      {/* Background ambient elegant glows (below content) */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="absolute bottom-10 right-1/4 w-[700px] h-[700px] bg-teal-500/5 rounded-full blur-3xl pointer-events-none z-0" />

      {/* Top Header */}
      <header className="max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-600/20">
            <TreeDeciduous className="w-5 h-5 text-white stroke-[2.5]" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">Green Sphere</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            id="btn_admin_portal"
            onClick={onEnterAdmin} 
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors bg-white hover:bg-slate-100 px-3.5 py-2 rounded-lg border border-slate-200 shadow-xs"
          >
            Admin Entrance
          </button>
          <button 
            id="btn_launch_platform"
            onClick={onEnterApp}
            className="text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-4.5 py-2.5 rounded-lg shadow-md shadow-emerald-600/10 hover:scale-[1.02] transition-all"
          >
            Launch Green Sphere
          </button>
        </div>
      </header>

      {/* Main Core Content */}
      <main className="max-w-7xl mx-auto w-full px-6 py-12 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10 flex-1">
        
        {/* Left copy */}
        <div className="lg:col-span-7 space-y-8 text-left">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI-Powered Satellite & Citizen Earth Inspection</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight text-slate-900"
          >
            Report Pollution & Waste <br />
            <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              100% Anonymously.
            </span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-slate-600 text-base md:text-lg max-w-xl leading-relaxed"
          >
            <span className="block font-semibold text-emerald-700 tracking-wide text-xs mb-2 uppercase">One Planet, One Community, One Mission</span>
            Green Sphere is a decentralized global monitor where citizens expose illegal refuse dumping, air soot pollution, deforestation, and water contaminants. Earn reward vouchers for cleaning up and mapping local offenses.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap gap-4 pt-2"
          >
            <button 
              id="landing_main_cta"
              onClick={onEnterApp}
              className="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold hover:opacity-95 shadow-lg shadow-emerald-600/20 flex items-center gap-2 group hover:scale-[1.02] transition-transform cursor-pointer"
            >
              Report Environmental Crime
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
            <button 
              id="landing_sec_cta"
              onClick={onEnterApp}
              className="px-6 py-3.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 font-semibold text-slate-700 hover:text-slate-900 transition-all shadow-xs"
            >
              Explore Pollution Map
            </button>
          </motion.div>

          {/* Quick Metrics */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200 max-w-lg"
          >
            <div>
              <p className="text-2xl md:text-3xl font-black text-emerald-600">1,842</p>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Reports Logged</p>
            </div>
            <div>
              <p className="text-2xl md:text-3xl font-black text-emerald-600">92%</p>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Resolution Rate</p>
            </div>
            <div>
              <p className="text-2xl md:text-3xl font-black text-emerald-600">Kes 1.5M</p>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Vouchers Redeemed</p>
            </div>
          </motion.div>
        </div>

        {/* Right Feature Cards */}
        <div className="lg:col-span-5 grid grid-cols-1 gap-4 relative">
          <div className="absolute inset-0 bg-emerald-500/5 rounded-full blur-3xl -z-10" />

          {/* Feature 1 */}
          <motion.div 
            whileHover={{ y: -4 }}
            className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex gap-4 transition-all hover:shadow-md"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
              <EyeOff className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-base text-slate-900">Absolute Privacy Guarantee</h3>
              <p className="text-xs text-slate-600 leading-normal">
                Your email, full name, and IP address are fully secure. The platform only assigns a public random identifier like <strong className="text-slate-900 font-mono">Anonymous Reporter #A2938</strong>.
              </p>
            </div>
          </motion.div>

          {/* Feature 2 */}
          <motion.div 
            whileHover={{ y: -4 }}
            className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex gap-4 transition-all hover:shadow-md"
          >
            <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-teal-600" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-base text-slate-900">Gemini AI Inspection Badge</h3>
              <p className="text-xs text-slate-600 leading-normal">
                Uploaded pictures undergo image analysis to identify chemical dumping, plastic waste clogging, deforestation levels, and assign dynamic severity scores autonomously.
              </p>
            </div>
          </motion.div>

          {/* Feature 3 */}
          <motion.div 
            whileHover={{ y: -4 }}
            className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex gap-4 transition-all hover:shadow-md"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6 text-amber-600" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-base text-slate-900">Gamified Global Points & Rewards</h3>
              <p className="text-xs text-slate-600 leading-normal">
                Likes, comments, shares, and confirmed ecological remedies generate points. Reach score checkpoints to output unique QR gift certificates for local green supermarkets!
              </p>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full text-center py-6 border-t border-slate-200 text-xs text-slate-500 relative z-10 bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Green Sphere Global Monitoring Network. Protecting the Biosphere anonymously.</p>
          <div className="flex gap-4 font-medium text-slate-600">
            <span className="hover:text-slate-900 cursor-pointer">Security Rules</span>
            <span className="hover:text-slate-900 cursor-pointer">Supabase Storage Policy</span>
            <span className="hover:text-slate-900 cursor-pointer">Admin Dashboard</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
