'use client';

import React, { useState } from 'react';
import LandingView from '@/components/LandingView';
import MainDashboard from '@/components/MainDashboard';
import { TreeDeciduous, User, ShieldCheck, Mail, Globe, ArrowRight } from 'lucide-react';

type ApplicationView = 'landing' | 'select_role' | 'dashboard';

export default function Home() {
  const [view, setView] = useState<ApplicationView>('landing');
  const [selectedRole, setSelectedRole] = useState<'reporter' | 'admin'>('reporter');

  // New registry form
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerCountry, setRegisterCountry] = useState('Kenya');

  const handleRegisterUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerName || !registerEmail) {
      alert("Please fill in your name and email to proceed anonymously!");
      return;
    }
    // Set role to reporter, enter platform
    setSelectedRole('reporter');
    setView('dashboard');
  };

  return (
    <div id="app-root">
      {view === 'landing' && (
        <LandingView 
          onEnterApp={() => {
            setSelectedRole('reporter');
            setView('select_role');
          }}
          onEnterAdmin={() => {
            setSelectedRole('admin');
            setView('select_role');
          }}
        />
      )}

      {view === 'select_role' && (
        <main className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-center items-center px-6 py-12 relative overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="max-w-md w-full space-y-8 bg-white border border-slate-200 p-8 rounded-2xl shadow-sm relative z-10 text-center">
            {/* Header logo */}
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shadow-md shadow-emerald-600/10">
                <TreeDeciduous className="w-6 h-6 text-white stroke-[2.5]" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Green Sphere Portal</h2>
              <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">One Planet, One Community, One Mission</p>
            </div>

            {/* Quick selectors triggers */}
            <div className="space-y-4 pt-4">
              <button 
                id="btn_login_muthoni"
                onClick={() => {
                  setSelectedRole('reporter');
                  setView('dashboard');
                }}
                className="w-full text-left p-4 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200 hover:border-emerald-500/30 transition-all flex items-center gap-4 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-emerald-700" />
                </div>
                <div className="flex-1 space-y-0.5">
                  <h4 className="font-bold text-sm text-slate-900">Lucy Muthoni (Reporter)</h4>
                  <p className="text-xs text-slate-500 font-mono">Masked: Anonymous Reporter #A2938</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-450" />
              </button>

              <button 
                id="btn_login_admin"
                onClick={() => {
                  setSelectedRole('admin');
                  setView('dashboard');
                }}
                className="w-full text-left p-4 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200 hover:border-amber-500/30 transition-all flex items-center gap-4 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-amber-700" />
                </div>
                <div className="flex-1 space-y-0.5">
                  <h4 className="font-bold text-sm text-slate-900">Ecology Board Administrator</h4>
                  <p className="text-xs text-slate-500 font-mono">Control Authority View Platform</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-450" />
              </button>
            </div>

            {/* Self-registration dynamic form */}
            <div className="border-t border-slate-200 pt-6 mt-6 text-left space-y-4">
              <h3 className="text-xs font-bold font-mono tracking-widest text-slate-400 uppercase">Self-register new watcher</h3>
              
              <form onSubmit={handleRegisterUser} className="space-y-3.5 text-xs">
                <div className="space-y-1">
                  <label className="text-slate-600 block font-semibold uppercase tracking-wider text-[10px]">Your Protected Full Name</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none"><User className="w-3.5 h-3.5 text-slate-400" /></span>
                    <input 
                      type="text" 
                      required
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                      placeholder="e.g. John Doe (Masked on Feed)" 
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl py-2 pl-9 pr-4 text-slate-800 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-600 block font-semibold uppercase tracking-wider text-[10px]">Secure Email Account</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none"><Mail className="w-3.5 h-3.5 text-slate-400" /></span>
                    <input 
                      type="email" 
                      required
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      placeholder="e.g. john@planet.org" 
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl py-2 pl-9 pr-4 text-slate-800 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-600 block font-semibold uppercase tracking-wider text-[10px]">Target Country</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none"><Globe className="w-3.5 h-3.5 text-slate-400" /></span>
                    <select 
                      value={registerCountry}
                      onChange={(e) => setRegisterCountry(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2.5 pl-9 pr-4 text-slate-800 outline-none font-semibold cursor-pointer"
                    >
                      <option value="Kenya">Kenya</option>
                      <option value="United States">United States</option>
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="Germany">Germany</option>
                    </select>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-600/10 transition-colors cursor-pointer"
                >
                  Create & Login Anonymously (+0 Pts)
                </button>
              </form>
            </div>

            <button 
              onClick={() => setView('landing')}
              className="text-xs text-slate-500 hover:text-slate-800 transition-colors pt-2 block mx-auto underline bg-transparent cursor-pointer"
            >
              Back to presentation
            </button>
          </div>
        </main>
      )}

      {view === 'dashboard' && (
        <MainDashboard 
          initialRole={selectedRole}
          onExit={() => setView('landing')}
        />
      )}
    </div>
  );
}
