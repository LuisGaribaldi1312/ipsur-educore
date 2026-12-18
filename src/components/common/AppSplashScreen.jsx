import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck, Sparkles, ArrowRight, GraduationCap, BookOpen, CheckCircle2 } from 'lucide-react';

export default function AppSplashScreen({ onFinish }) {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeLogo, setActiveLogo] = useState(null); // 'ipsur' | 'iups' | null
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  // Fast-forward or finish splash transition
  const handleFinish = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      if (onFinish) onFinish();
    }, 280);
  };

  // Keyboard shortcut listener to enter immediately
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        handleFinish();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Smooth live loading progress (1.8 seconds)
  useEffect(() => {
    const startTime = Date.now();
    const duration = 1800;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const current = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(current);

      if (elapsed >= duration) {
        clearInterval(interval);
        handleFinish();
      }
    }, 25);

    return () => clearInterval(interval);
  }, []);

  // Subtle interactive 3D perspective tracking
  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const y = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setMousePos({ x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
    setActiveLogo(null);
  };

  // Dynamic status text based on progress
  const getStatusText = () => {
    if (activeLogo === 'ipsur') return 'Prepa en Línea IPSUR · Bachillerato Oficial SEP · RVOE 202664BA';
    if (activeLogo === 'iups') return 'IUPS Universidad · Pedagogía & 3 Ingenierías · Educación Superior';
    if (progress < 25) return 'Inicializando ecosistema institucional EDUCORE...';
    if (progress < 60) return 'Conectando con Prepa IPSUR & IUPS Universidad...';
    if (progress < 85) return 'Sincronizando aulas virtuales y expedientes...';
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
      {/* Dynamic Ambient Background Glows that follow mouse subtly */}
      <div 
        className="absolute top-1/4 -left-20 w-96 h-96 bg-[#0284C7]/20 rounded-full blur-[130px] pointer-events-none transition-transform duration-700 ease-out"
        style={{
          transform: `translate(${mousePos.x * 30}px, ${mousePos.y * 30}px)`
        }}
      />
      <div 
        className="absolute bottom-1/4 -right-20 w-96 h-96 bg-[#E6007E]/20 rounded-full blur-[130px] pointer-events-none transition-transform duration-700 ease-out"
        style={{
          transform: `translate(${-mousePos.x * 30}px, ${-mousePos.y * 30}px)`
        }}
      />
      
      {/* Subtle Geometric Canvas Texture */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none" 
        style={{
          backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }} 
      />

      {/* Main Interactive Stage Container */}
      <div 
        ref={containerRef}
        className="relative z-10 flex flex-col items-center text-center px-4 max-w-xl w-full transition-transform duration-200 ease-out animate-splash-fade-in"
        style={{
          transform: `perspective(1000px) rotateX(${-mousePos.y * 5}deg) rotateY(${mousePos.x * 5}deg)`
        }}
      >
        
        {/* Top Floating Badge: EDUCORE Tag */}
        <div className="mb-6 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.07] backdrop-blur-md border border-white/15 text-[11px] font-bold text-pink-200 shadow-lg shadow-black/40">
          <Sparkles className="w-3.5 h-3.5 text-[#E6007E] animate-pulse" />
          <span className="tracking-wide">Plataforma Educativa Oficial</span>
        </div>

        {/* LOGOS CONTAINER: 100% TRANSPARENT BACKGROUND (No solid white block) */}
        <div className="relative w-full max-w-lg mb-6 group">
          
          {/* Subtle Ambient Glow Pill behind the logos (No solid white card) */}
          <div className="relative rounded-3xl bg-white/[0.04] backdrop-blur-xl border border-white/10 p-5 sm:p-7 shadow-[0_20px_60px_rgba(0,0,0,0.6)] flex items-center justify-center gap-4 sm:gap-7 transition-all duration-300 hover:border-white/20">
            
            {/* LOGO 1: PREPA EN LÍNEA IPSUR (Transparent PNG con contorno blanco) */}
            <div 
              onMouseEnter={() => setActiveLogo('ipsur')}
              onMouseLeave={() => setActiveLogo(null)}
              className={`flex-1 flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300 cursor-pointer ${
                activeLogo === 'ipsur' 
                  ? 'scale-108 filter drop-shadow-[0_0_24px_rgba(230,0,126,0.65)]' 
                  : 'hover:scale-105 filter drop-shadow-[0_6px_16px_rgba(0,0,0,0.6)]'
              }`}
              title="Prepa en Línea IPSUR · Bachillerato Oficial SEP"
            >
              <div className="h-14 sm:h-20 md:h-24 max-w-[130px] sm:max-w-[200px] w-auto flex items-center justify-center">
                <img 
                  src="/logo-ipsur-outline.png" 
                  alt="IPSUR Bachillerato Oficial" 
                  className="h-full w-auto object-contain transition-transform duration-300"
                />
              </div>
              <span className={`text-[10px] font-black uppercase tracking-wider mt-2.5 transition-colors duration-200 ${
                activeLogo === 'ipsur' ? 'text-[#E6007E]' : 'text-slate-300'
              }`}>
                Bachillerato SEP
              </span>
            </div>

            {/* Elegant Vertical Luminous Gradient Divider */}
            <div className="h-14 sm:h-20 w-[1.5px] bg-gradient-to-b from-[#E6007E] via-white/30 to-[#0284C7] flex-shrink-0 opacity-80" />

            {/* LOGO 2: IUPS UNIVERSIDAD (Transparent PNG con contorno blanco) */}
            <div 
              onMouseEnter={() => setActiveLogo('iups')}
              onMouseLeave={() => setActiveLogo(null)}
              className={`flex-1 flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300 cursor-pointer ${
                activeLogo === 'iups' 
                  ? 'scale-108 filter drop-shadow-[0_0_24px_rgba(2,132,199,0.65)]' 
                  : 'hover:scale-105 filter drop-shadow-[0_6px_16px_rgba(0,0,0,0.6)]'
              }`}
              title="IUPS Instituto Universitario Peninsular del Sur · Educación Superior"
            >
              <div className="h-14 sm:h-20 md:h-24 max-w-[130px] sm:max-w-[200px] w-auto flex items-center justify-center">
                <img 
                  src="/logo-iups-outline.png" 
                  alt="IUPS Universidad Oficial" 
                  className="h-full w-auto object-contain transition-transform duration-300"
                />
              </div>
              <span className={`text-[10px] font-black uppercase tracking-wider mt-2.5 transition-colors duration-200 ${
                activeLogo === 'iups' ? 'text-[#0284C7]' : 'text-slate-300'
              }`}>
                Nivel Superior
              </span>
            </div>

          </div>
        </div>

        {/* EDUCORE Brand Combination & Typography */}
        <div className="space-y-1 mb-5">
          <h1 className="font-display font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-[0.25em] leading-tight">
            EDU<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E6007E] via-pink-400 to-[#0284C7]">CORE</span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 font-medium tracking-wide">
            Campus Virtual & Plataforma Integral de Aprendizaje
          </p>

          <p className="text-xs text-pink-300/90 italic font-serif">
            "La educación es el camino"
          </p>
        </div>

        {/* Interactive Dual Level Status Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-700/60 text-[10px] text-emerald-300 font-bold shadow-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Validez Oficial SEP · Acuerdo RVOE 202664BA</span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-950/70 border border-sky-700/60 text-[10px] text-sky-300 font-bold shadow-xs">
            <GraduationCap className="w-3.5 h-3.5 text-sky-400" />
            <span>Playa del Carmen, Q. Roo</span>
          </div>
        </div>

        {/* Progress Bar & Real-Time Loading Indicator */}
        <div className="w-full max-w-sm space-y-2">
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

        {/* Interactive Enter Shortcut Button */}
        <div className="mt-5">
          <button
            type="button"
            onClick={handleFinish}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-slate-200 hover:text-white text-xs font-bold transition-all shadow-md hover:scale-105 active:scale-95 cursor-pointer group"
            title="Haz clic para entrar sin esperar"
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
            transform: scale(0.93) translateY(10px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .animate-splash-fade-in {
          animation: splashFadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
}
