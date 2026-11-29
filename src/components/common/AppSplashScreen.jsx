import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck, Sparkles, ArrowRight, Laptop, BookOpen, GraduationCap, CheckCircle2 } from 'lucide-react';

export default function AppSplashScreen({ onFinish }) {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeHoverLogo, setActiveHoverLogo] = useState(null); // 'ipsur' | 'iups' | null
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const cardRef = useRef(null);

  // Fast-forward or finish the splash transition
  const handleFinish = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      if (onFinish) onFinish();
    }, 280);
  };

  // Listen to keyboard shortcut (Enter, Space, Escape) to enter immediately
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        handleFinish();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Smooth live loading progress progression
  useEffect(() => {
    const startTime = Date.now();
    const duration = 1800; // 1.8 seconds for rich visual loading

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const current = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(current);

      if (elapsed >= duration) {
        clearInterval(interval);
        handleFinish();
      }
    }, 30);

    return () => clearInterval(interval);
  }, []);

  // Mouse 3D tilt tracking for interactive tactile feel
  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const y = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setMouseOffset({ x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) });
  };

  const handleMouseLeave = () => {
    setMouseOffset({ x: 0, y: 0 });
    setActiveHoverLogo(null);
  };

  // Dynamic status messages based on loading progress percentage
  const getStatusText = () => {
    if (progress < 25) return 'Inicializando ecosistema institucional EDUCORE...';
    if (progress < 55) return 'Cargando campus virtual Prepa IPSUR & IUPS Universidad...';
    if (progress < 85) return 'Sincronizando aulas virtuales y acuerdos SEP RVOE...';
    return '¡Ecosistema preparado! Bienvenido a IPSUR & IUPS EDUCORE';
  };

  return (
    <div 
      className={`fixed inset-0 z-[100000] flex flex-col items-center justify-center bg-[#050814] text-white transition-opacity duration-300 select-none overflow-hidden ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Dynamic Ambient Background Mesh in Official Institutional Colors */}
      <div 
        className="absolute top-1/4 -left-20 w-96 h-96 bg-[#0284C7]/25 rounded-full blur-[120px] pointer-events-none transition-transform duration-700"
        style={{
          transform: `translate(${mouseOffset.x * 25}px, ${mouseOffset.y * 25}px)`
        }}
      />
      <div 
        className="absolute bottom-1/4 -right-20 w-96 h-96 bg-[#E6007E]/25 rounded-full blur-[120px] pointer-events-none transition-transform duration-700"
        style={{
          transform: `translate(${-mouseOffset.x * 25}px, ${-mouseOffset.y * 25}px)`
        }}
      />
      <div 
        className="absolute inset-0 opacity-[0.035] pointer-events-none" 
        style={{
          backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }} 
      />

      {/* Floating Interactive Glassmorphism Plaque */}
      <div 
        ref={cardRef}
        className="relative z-10 flex flex-col items-center text-center px-4 max-w-lg w-full transition-transform duration-200 ease-out animate-splash-fade-in"
        style={{
          transform: `perspective(1000px) rotateX(${-mouseOffset.y * 6}deg) rotateY(${mouseOffset.x * 6}deg) scale(${1 + Math.abs(mouseOffset.x) * 0.01})`
        }}
      >
        
        {/* Unified Official Emblem Plaque with Shimmer Reflection */}
        <div className="relative mb-5 w-full max-w-md group">
          {/* Ambient Multi-Color Halo */}
          <div className="absolute -inset-2 rounded-3xl bg-gradient-to-r from-[#E6007E]/45 via-purple-500/35 to-[#0284C7]/45 blur-xl opacity-90 animate-pulse" />

          {/* Luxury White Institutional Badge Container */}
          <div className="relative bg-white rounded-3xl p-4 sm:p-5 shadow-[0_25px_70px_rgba(0,0,0,0.85)] border-2 border-white/95 flex flex-col items-center gap-3 overflow-hidden">
            
            {/* Shimmer light reflection sweep */}
            <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />

            {/* The Two Official Logos Side by Side (Interactive Hover Feedback) */}
            <div className="flex items-center justify-center gap-3 sm:gap-5 px-2 w-full">
              
              {/* IPSUR Prepa Logo Tile */}
              <div 
                onMouseEnter={() => setActiveHoverLogo('ipsur')}
                onMouseLeave={() => setActiveHoverLogo(null)}
                className={`flex-1 flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300 cursor-pointer ${
                  activeHoverLogo === 'ipsur' ? 'bg-pink-50/80 scale-105 shadow-xs' : 'hover:bg-slate-50'
                }`}
                title="Instituto Peninsular del Sur · Bachillerato Oficial"
              >
                <div className="h-11 sm:h-13 w-auto flex items-center justify-center">
                  <img 
                    src="/logo-ipsur.jpg" 
                    alt="IPSUR Bachillerato Oficial" 
                    className="h-full w-auto object-contain filter drop-shadow-xs"
                  />
                </div>
              </div>

              {/* Vertical Gradient Brand Divider */}
              <div className="h-10 sm:h-12 w-[2px] bg-gradient-to-b from-[#E6007E] via-slate-300 to-[#0284C7] flex-shrink-0" />

              {/* IUPS Universidad Logo Tile */}
              <div 
                onMouseEnter={() => setActiveHoverLogo('iups')}
                onMouseLeave={() => setActiveHoverLogo(null)}
                className={`flex-1 flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300 cursor-pointer ${
                  activeHoverLogo === 'iups' ? 'bg-sky-50/80 scale-105 shadow-xs' : 'hover:bg-slate-50'
                }`}
                title="Instituto Universitario Peninsular del Sur · Nivel Superior"
              >
                <div className="h-11 sm:h-13 w-auto flex items-center justify-center">
                  <img 
                    src="/logo-iups.jpg" 
                    alt="IUPS Universidad Oficial" 
                    className="h-full w-auto object-contain filter drop-shadow-xs"
                  />
                </div>
              </div>
            </div>

            {/* Dynamic Micro-Label based on user focus */}
            <div className="w-full pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-500 px-1">
              <span className={`transition-colors duration-200 ${activeHoverLogo === 'ipsur' ? 'text-[#E6007E] scale-105 font-black' : 'text-[#E6007E]'}`}>
                IPSUR · Bachillerato
              </span>
              <span className="text-slate-300">•</span>
              <span className={`transition-colors duration-200 ${activeHoverLogo === 'iups' ? 'text-[#0284C7] scale-105 font-black' : 'text-[#0284C7]'}`}>
                IUPS · Universidad
              </span>
            </div>
          </div>
        </div>

        {/* EDUCORE Signature Monogram */}
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-black uppercase tracking-[0.2em] text-pink-300 shadow-inner">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            <span>Sistema Escolar Digital Unificado</span>
          </div>

          <h1 className="font-display font-black text-3xl sm:text-4xl text-white tracking-[0.25em] leading-tight">
            EDU<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E6007E] via-pink-400 to-[#0284C7]">CORE</span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 font-medium tracking-wide">
            Campus Virtual & Plataforma Integral de Aprendizaje
          </p>

          <p className="text-xs text-pink-300/90 italic font-serif">
            "La educación es el camino"
          </p>
        </div>

        {/* Interactive Interactive Status Pills */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-700/70 text-[10px] text-emerald-300 font-bold shadow-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Validez Oficial SEP · RVOE 202664BA</span>
          </span>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-950/70 border border-sky-700/70 text-[10px] text-sky-300 font-bold shadow-xs">
            <GraduationCap className="w-3.5 h-3.5 text-sky-400" />
            <span>Nivel Medio Superior & Superior</span>
          </span>
        </div>

        {/* Dynamic Interactive Progress Bar with Real-Time Percentage Counter */}
        <div className="mt-6 w-full max-w-xs space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-300">
            <span className="flex items-center gap-1.5 font-sans font-bold text-slate-400">
              <span className="w-2 h-2 rounded-full bg-[#E6007E] animate-ping" />
              <span>Cargando plataforma</span>
            </span>
            <span className="font-bold text-pink-300">{progress}%</span>
          </div>

          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden p-0.5 border border-white/15">
            <div 
              className="h-full bg-gradient-to-r from-[#E6007E] via-purple-500 to-[#0284C7] rounded-full transition-all duration-100 ease-out shadow-[0_0_12px_rgba(230,0,126,0.6)]" 
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="text-[11px] text-slate-400 font-sans mt-2 animate-pulse min-h-[18px]">
            {getStatusText()}
          </p>
        </div>

        {/* Interactive "Entrar de Inmediato" Shortcut Button */}
        <div className="mt-6 pt-2">
          <button
            type="button"
            onClick={handleFinish}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-slate-200 hover:text-white text-xs font-bold transition-all shadow-md hover:scale-105 active:scale-95 cursor-pointer group"
            title="Presiona para entrar sin esperar la animación"
          >
            <span>Entrar al Campus</span>
            <ArrowRight className="w-3.5 h-3.5 text-pink-400 group-hover:translate-x-1 transition-transform" />
            <span className="hidden sm:inline text-[10px] text-slate-400 font-mono ml-1 px-1.5 py-0.5 rounded bg-black/40 border border-white/10">
              [Enter / Espacio]
            </span>
          </button>
        </div>

      </div>

      {/* Animation Keyframes */}
      <style>{`
        @keyframes splashFadeIn {
          0% {
            opacity: 0;
            transform: scale(0.92) translateY(12px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        @keyframes shimmer {
          0% { transform: translateX(-150%); }
          50% { transform: translateX(150%); }
          100% { transform: translateX(150%); }
        }
        .animate-splash-fade-in {
          animation: splashFadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-shimmer {
          animation: shimmer 2.5s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
}
