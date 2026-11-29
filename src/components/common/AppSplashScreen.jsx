import React, { useState, useEffect } from 'react';
import { ShieldCheck, Sparkles } from 'lucide-react';

export default function AppSplashScreen({ onFinish }) {
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    // Dynamic smooth loading timer (1.6s display, then 300ms fade transition)
    const timer = setTimeout(() => {
      setIsFadingOut(true);
      setTimeout(() => {
        if (onFinish) onFinish();
      }, 300);
    }, 1600);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div 
      className={`fixed inset-0 z-[100000] flex flex-col items-center justify-center bg-[#050814] text-white transition-opacity duration-300 select-none overflow-hidden ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Dynamic Ambient Background Glows in Official Brand Colors */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-[#0284C7]/20 rounded-full blur-[110px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-[#E6007E]/20 rounded-full blur-[110px] pointer-events-none animate-pulse" />
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{
        backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
        backgroundSize: '24px 24px'
      }} />

      {/* Central Content Card */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-lg w-full animate-splash-fade-in">
        
        {/* Unified Official Emblem Plaque */}
        <div className="relative mb-6 group">
          {/* Ambient Multi-Color Halo */}
          <div className="absolute -inset-2 rounded-3xl bg-gradient-to-r from-[#E6007E]/40 via-purple-500/30 to-[#0284C7]/40 blur-xl opacity-80 animate-pulse" />

          {/* Luxury White Institutional Badge Container */}
          <div className="relative bg-white rounded-3xl p-4 sm:p-5 shadow-[0_20px_60px_rgba(0,0,0,0.85)] border-2 border-white/90 flex flex-col items-center gap-3">
            
            {/* The Two Official Logos Side by Side */}
            <div className="flex items-center justify-center gap-3 sm:gap-5 px-2">
              <div className="h-12 sm:h-14 w-auto flex items-center justify-center">
                <img 
                  src="/logo-ipsur.jpg" 
                  alt="IPSUR Bachillerato Oficial" 
                  className="h-full w-auto object-contain filter drop-shadow-xs"
                />
              </div>

              {/* Vertical Gradient Brand Divider */}
              <div className="h-10 sm:h-12 w-[1.5px] bg-gradient-to-b from-[#E6007E] via-slate-300 to-[#0284C7]" />

              <div className="h-12 sm:h-14 w-auto flex items-center justify-center">
                <img 
                  src="/logo-iups.jpg" 
                  alt="IUPS Universidad Oficial" 
                  className="h-full w-auto object-contain filter drop-shadow-xs"
                />
              </div>
            </div>

            {/* Micro Strip: Prepa & Universidad */}
            <div className="w-full pt-2 border-t border-slate-100 flex items-center justify-between text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-slate-500 px-1">
              <span className="text-[#E6007E]">IPSUR · Preparatoria</span>
              <span className="text-slate-300">•</span>
              <span className="text-[#0284C7]">IUPS · Universidad</span>
            </div>
          </div>
        </div>

        {/* EDUCORE Signature Monogram */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-black uppercase tracking-[0.2em] text-pink-300 shadow-inner">
            <Sparkles className="w-3 h-3 text-pink-400" />
            <span>Sistema Escolar Digital</span>
          </div>

          <h1 className="font-display font-black text-3xl sm:text-4xl text-white tracking-[0.25em] leading-tight">
            EDU<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E6007E] via-pink-400 to-[#0284C7]">CORE</span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 font-medium tracking-wide">
            Campus Virtual & Plataforma Integral de Aprendizaje
          </p>

          <p className="text-xs text-pink-300/90 italic font-serif mt-1">
            "La educación es el camino"
          </p>
        </div>

        {/* Accreditation Seal */}
        <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-700/60 text-[10px] text-emerald-300 font-bold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Validez Oficial SEP · Quintana Roo</span>
        </div>

        {/* Bottom Loading Progress Bar */}
        <div className="mt-7 w-48 sm:w-56 h-1.5 bg-white/10 rounded-full overflow-hidden p-0.5">
          <div className="h-full bg-gradient-to-r from-[#E6007E] via-purple-500 to-[#0284C7] rounded-full animate-splash-progress" />
        </div>

        <p className="text-[11px] text-slate-400 font-mono mt-2.5 animate-pulse">
          Iniciando servicios académicos...
        </p>
      </div>

      {/* Animation Keyframes */}
      <style>{`
        @keyframes splashFadeIn {
          0% {
            opacity: 0;
            transform: scale(0.94) translateY(8px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        @keyframes splashProgress {
          0% { width: 0%; transform: translateX(-100%); }
          50% { width: 75%; transform: translateX(10%); }
          100% { width: 100%; transform: translateX(0); }
        }
        .animate-splash-fade-in {
          animation: splashFadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-splash-progress {
          animation: splashProgress 1.6s ease-in-out forwards;
        }
      `}</style>
    </div>
  );
}
