import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  LEGAL_DOCUMENTS, 
  LEGAL_VERSION, 
  LEGAL_EFFECTIVE_DATE 
} from '../../data/legalDocumentsData';
import { 
  ShieldCheck, 
  Lock, 
  Scale, 
  CheckCircle2, 
  LogOut, 
  FileCheck2, 
  AlertTriangle, 
  UserCheck, 
  ArrowRight
} from 'lucide-react';

export default function LegalConsentGate() {
  const { 
    currentUser, 
    selectedPortalLevel, 
    acceptLegalDocuments, 
    logout 
  } = useApp();

  const [activeTab, setActiveTab] = useState('privacy'); // 'privacy' | 'use' | 'service'
  const [checks, setChecks] = useState({
    privacy: false,
    use: false,
    service: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!currentUser) return null;

  const allChecked = checks.privacy && checks.use && checks.service;
  const doc = LEGAL_DOCUMENTS[activeTab] || LEGAL_DOCUMENTS.privacy;

  const roleLabels = {
    student: 'Estudiante',
    teacher: 'Docente / Catedrático',
    coordinator: 'Coordinación Académica',
    director: 'Dirección General',
    rector: 'Rectoría',
    superadmin: 'Rectoría / Super Administrador'
  };

  const tabs = [
    { id: 'privacy', label: '1. Aviso de Privacidad', icon: ShieldCheck, checked: checks.privacy },
    { id: 'use', label: '2. Términos de Uso', icon: Lock, checked: checks.use },
    { id: 'service', label: '3. Términos de Servicio', icon: Scale, checked: checks.service }
  ];

  const handleConfirmAcceptance = async () => {
    if (!allChecked || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await acceptLegalDocuments();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleAll = () => {
    const nextVal = !allChecked;
    setChecks({
      privacy: nextVal,
      use: nextVal,
      service: nextVal
    });
  };

  return (
    <div className="min-h-dvh w-full bg-[#050814] text-white overflow-y-auto overflow-x-hidden py-3 px-2.5 sm:py-6 sm:px-6 relative select-none">
      
      {/* Fixed Institutional Ambient Background Glows (never blocks scrolling) */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-0 -left-32 w-96 h-96 bg-[#E6007E]/15 rounded-full blur-[130px]" />
        <div className="absolute bottom-0 -right-32 w-96 h-96 bg-[#0284C7]/15 rounded-full blur-[130px]" />
      </div>

      {/* Centered Scroll-Safe Wrapper */}
      <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col justify-center min-h-[calc(100dvh-2rem)]">
        
        {/* Main Legal Gate Card (No height clipping - fully scrollable on all viewports) */}
        <div className="w-full bg-white text-slate-800 rounded-2xl sm:rounded-3xl shadow-[0_25px_80px_rgba(0,0,0,0.75)] border border-white/20 overflow-hidden flex flex-col">
          
          {/* Compact Institutional Dark Header */}
          <div className="bg-gradient-to-r from-[#070D1B] via-[#121A3D] to-[#6E003D] text-white px-4 sm:px-6 py-3.5 sm:py-4 border-b border-white/10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-9 sm:h-11 w-auto flex items-center justify-center flex-shrink-0">
                  <img 
                    src={selectedPortalLevel === 'universidad' ? '/logo-iups-outline.png' : '/logo-ipsur-outline.png'} 
                    alt="Logo Institucional" 
                    className="h-full w-auto object-contain filter drop-shadow-md" 
                  />
                </div>
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-200 text-[9px] sm:text-[10px] font-black uppercase tracking-wider mb-0.5">
                    <FileCheck2 className="w-3 h-3 text-amber-300 flex-shrink-0" />
                    <span>Primera Sesión · Firma Única ({LEGAL_VERSION})</span>
                  </div>
                  <h1 className="text-sm sm:text-lg font-black tracking-tight font-display leading-tight">
                    Marco Legal, Privacidad y Condiciones de Servicio
                  </h1>
                </div>
              </div>

              {/* Verified Authenticated User Pill */}
              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl px-3 py-2 flex items-center gap-2.5 self-start sm:self-center flex-shrink-0">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center flex-shrink-0">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div className="text-left min-w-0">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-pink-200 block leading-none">
                    {roleLabels[currentUser.role] || currentUser.role}
                  </span>
                  <span className="text-xs font-black text-white block leading-tight mt-0.5 truncate max-w-[180px]">
                    {currentUser.name}
                  </span>
                  <span className="text-[10px] font-mono text-slate-300 block truncate max-w-[180px]">
                    {currentUser.matricula || currentUser.email}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[11px] sm:text-xs text-slate-200/90 mt-2.5 leading-snug">
              Lee y acepta por única ocasión los 3 documentos legales de <strong className="text-white">EDUCORE</strong>. Tu aceptación electrónica quedará ligada de forma permanente a tu usuario.
            </p>
          </div>

          {/* Document Navigation Tabs */}
          <div className="bg-slate-100 border-b border-slate-200 px-3.5 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-extrabold transition flex items-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-[#0A1128] text-white shadow-sm ring-2 ring-ipsur-pink-500/40'
                        : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-pink-400' : 'text-slate-500'}`} />
                    <span>{tab.label}</span>
                    {tab.checked && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            <span className="text-[10px] font-bold text-slate-500 hidden lg:inline">
              Vigencia: {LEGAL_EFFECTIVE_DATE}
            </span>
          </div>

          {/* Independently Scrollable Legal Document Reader with Safe Bounded Height */}
          <div className="max-h-[34vh] sm:max-h-[38vh] min-h-[160px] overflow-y-auto px-4 sm:px-6 py-4 space-y-3.5 bg-white select-text border-b border-slate-200 overscroll-contain">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-ipsur-pink-600 block">
                  Documento Oficial · {doc.badge}
                </span>
                <h2 className="text-sm sm:text-base font-black text-[#0A1128] font-display">
                  {doc.title}
                </h2>
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-200">
                {doc.version}
              </span>
            </div>

            <div className="space-y-3.5">
              {doc.sections.map((section, idx) => (
                <div key={idx} className="space-y-1">
                  <h3 className="text-xs sm:text-[13px] font-black text-slate-900 flex items-center gap-2">
                    <span className="inline-flex items-center justify-center min-w-[22px] h-5 px-1 rounded bg-pink-50 text-ipsur-pink-700 border border-pink-200 text-[10px] font-mono font-black">
                      {section.number}
                    </span>
                    <span>{section.heading}</span>
                  </h3>
                  {(section.paragraphs || []).map((p, pIdx) => (
                    <p key={pIdx} className="text-[11px] sm:text-xs text-slate-600 leading-relaxed text-justify pl-1">
                      {p}
                    </p>
                  ))}
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="space-y-1 pl-3.5 pt-0.5">
                      {section.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2 text-[11px] sm:text-xs text-slate-600 leading-relaxed">
                          <span className="w-1.5 h-1.5 rounded-full bg-ipsur-pink-500 mt-1.5 flex-shrink-0" />
                          <span className="text-justify">{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Mandatory Explicit Consent Checkboxes & Action Bar (Always 100% Visible & Reachable) */}
          <div className="bg-slate-50 px-4 sm:px-6 py-3.5 sm:py-4 space-y-3">
            
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-slate-700">
                Confirmación de Lectura y Aceptación Expresa:
              </span>
              <button
                type="button"
                onClick={handleToggleAll}
                className="text-[11px] font-extrabold text-ipsur-pink-600 hover:text-ipsur-pink-700 bg-pink-50 hover:bg-pink-100 border border-pink-200 px-2.5 py-1 rounded-lg transition cursor-pointer"
              >
                {allChecked ? 'Desmarcar todo' : '✓ Marcar los 3 documentos'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {/* Checkbox 1: Privacy */}
              <label 
                className={`flex items-start gap-2.5 p-2.5 rounded-xl border-2 transition cursor-pointer ${
                  checks.privacy 
                    ? 'bg-emerald-50/80 border-emerald-400' 
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checks.privacy}
                  onChange={(e) => setChecks(prev => ({ ...prev, privacy: e.target.checked }))}
                  className="mt-0.5 w-4 h-4 accent-ipsur-pink-600 rounded cursor-pointer flex-shrink-0"
                />
                <span className="text-[11px] text-slate-700 leading-snug">
                  Acepto el <strong className="text-slate-900">Aviso de Privacidad Integral</strong> (LFPDPPP) y tratamiento de mis datos escolares.
                </span>
              </label>

              {/* Checkbox 2: Terms of Use */}
              <label 
                className={`flex items-start gap-2.5 p-2.5 rounded-xl border-2 transition cursor-pointer ${
                  checks.use 
                    ? 'bg-emerald-50/80 border-emerald-400' 
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checks.use}
                  onChange={(e) => setChecks(prev => ({ ...prev, use: e.target.checked }))}
                  className="mt-0.5 w-4 h-4 accent-ipsur-pink-600 rounded cursor-pointer flex-shrink-0"
                />
                <span className="text-[11px] text-slate-700 leading-snug">
                  Acepto los <strong className="text-slate-900">Términos y Condiciones de Uso</strong>, conducta y confidencialidad de EDUCORE.
                </span>
              </label>

              {/* Checkbox 3: Terms of Service */}
              <label 
                className={`flex items-start gap-2.5 p-2.5 rounded-xl border-2 transition cursor-pointer ${
                  checks.service 
                    ? 'bg-emerald-50/80 border-emerald-400' 
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checks.service}
                  onChange={(e) => setChecks(prev => ({ ...prev, service: e.target.checked }))}
                  className="mt-0.5 w-4 h-4 accent-ipsur-pink-600 rounded cursor-pointer flex-shrink-0"
                />
                <span className="text-[11px] text-slate-700 leading-snug">
                  Acepto los <strong className="text-slate-900">Términos de Servicio Educativo</strong>, control escolar, pagos y jurisdicción.
                </span>
              </label>
            </div>

            {/* Action Buttons Bar */}
            <div className="pt-2.5 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                <span>
                  Se emitirá un <strong>folio electrónico único</strong> ligado a tu cuenta ({currentUser.matricula || currentUser.email}).
                </span>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={logout}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-300 hover:border-rose-300 font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Rechazar y Salir</span>
                </button>

                <button
                  type="button"
                  disabled={!allChecked || isSubmitting}
                  onClick={handleConfirmAcceptance}
                  className={`px-5 py-2.5 rounded-xl font-black text-xs transition flex items-center justify-center gap-2 shadow-md ${
                    allChecked && !isSubmitting
                      ? 'bg-gradient-to-r from-[#0A1128] via-[#141B41] to-ipsur-pink-600 hover:from-[#141B41] hover:to-ipsur-pink-500 text-white cursor-pointer hover:shadow-lg'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                  }`}
                >
                  <FileCheck2 className="w-4 h-4" />
                  <span>{isSubmitting ? 'Registrando firma...' : 'Aceptar y Entrar al Campus'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
