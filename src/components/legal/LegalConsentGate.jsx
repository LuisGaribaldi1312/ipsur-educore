import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  LEGAL_DOCUMENTS, 
  LEGAL_INSTITUTIONS, 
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
  ArrowRight,
  Sparkles,
  Printer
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
    <div className="min-h-screen w-full bg-[#050814] text-white flex flex-col items-center justify-center p-3 sm:p-6 relative overflow-hidden select-none">
      
      {/* Institutional Ambient Background Glows */}
      <div className="absolute top-0 -left-32 w-96 h-96 bg-[#E6007E]/15 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-0 -right-32 w-96 h-96 bg-[#0284C7]/15 rounded-full blur-[130px] pointer-events-none" />

      {/* Main Legal Gate Container */}
      <div className="relative z-10 w-full max-w-5xl bg-white text-slate-800 rounded-3xl shadow-[0_30px_90px_rgba(0,0,0,0.75)] border border-white/20 overflow-hidden flex flex-col max-h-[94vh]">
        
        {/* Top Institutional Dark Header */}
        <div className="bg-gradient-to-r from-[#070D1B] via-[#121A3D] to-[#6E003D] text-white px-5 sm:px-8 py-5 border-b border-white/10 flex-shrink-0">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-12 sm:h-14 w-auto flex items-center justify-center flex-shrink-0">
                <img 
                  src={selectedPortalLevel === 'universidad' ? '/logo-iups-outline.png' : '/logo-ipsur-outline.png'} 
                  alt="Logo Institucional" 
                  className="h-full w-auto object-contain filter drop-shadow-md" 
                />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-200 text-[10px] font-black uppercase tracking-wider mb-1">
                  <FileCheck2 className="w-3 h-3 text-amber-300" />
                  <span>Aceptación Obligatoria · Primera Sesión ({LEGAL_VERSION})</span>
                </div>
                <h1 className="text-lg sm:text-2xl font-black tracking-tight font-display leading-tight">
                  Marco Legal, Privacidad y Condiciones de Servicio
                </h1>
              </div>
            </div>

            {/* Verified Authenticated User Identity Pill */}
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-2.5 flex items-center gap-3 self-start md:self-center">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center flex-shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div className="text-left">
                <span className="text-[10px] font-bold uppercase tracking-wider text-pink-200 block leading-none">
                  Cuenta Autenticada · {roleLabels[currentUser.role] || currentUser.role}
                </span>
                <span className="text-xs sm:text-sm font-black text-white block leading-tight mt-0.5">
                  {currentUser.name}
                </span>
                <span className="text-[10px] font-mono text-slate-300 block">
                  {currentUser.matricula || currentUser.email}
                </span>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-200/90 mt-3 leading-relaxed">
            Para proteger tus datos personales y formalizar las normas de uso de la plataforma académica <strong className="text-white">EDUCORE</strong>, es indispensable leer y aceptar por única ocasión los 3 documentos legales institucionales. Tu aceptación electrónica quedará ligada de forma permanente a tu cuenta de usuario.
          </p>
        </div>

        {/* Document Navigation Tabs */}
        <div className="bg-slate-100 border-b border-slate-200 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-2 flex-shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition flex items-center gap-2 cursor-pointer ${
                    isActive
                      ? 'bg-[#0A1128] text-white shadow-sm ring-2 ring-ipsur-pink-500/40'
                      : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-pink-400' : 'text-slate-500'}`} />
                  <span>{tab.label}</span>
                  {tab.checked && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          <span className="text-[11px] font-bold text-slate-500 hidden lg:inline">
            Vigencia: {LEGAL_EFFECTIVE_DATE} · Playa del Carmen, Q. Roo
          </span>
        </div>

        {/* Scrollable Legal Document Reader */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-5 space-y-4 bg-white select-text border-b border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-ipsur-pink-600 block">
                Documento Oficial · {doc.badge}
              </span>
              <h2 className="text-base sm:text-lg font-black text-[#0A1128] font-display">
                {doc.title}
              </h2>
            </div>
            <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
              {doc.version}
            </span>
          </div>

          <div className="space-y-4">
            {doc.sections.map((section, idx) => (
              <div key={idx} className="space-y-1.5">
                <h3 className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-2">
                  <span className="inline-flex items-center justify-center min-w-[24px] h-5 px-1 rounded bg-pink-50 text-ipsur-pink-700 border border-pink-200 text-[10px] font-mono font-black">
                    {section.number}
                  </span>
                  <span>{section.heading}</span>
                </h3>
                {(section.paragraphs || []).map((p, pIdx) => (
                  <p key={pIdx} className="text-xs text-slate-600 leading-relaxed text-justify pl-1">
                    {p}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-1 pl-4 pt-0.5">
                    {section.bullets.map((b, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2 text-xs text-slate-600 leading-relaxed">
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

        {/* Mandatory Explicit Consent Checkboxes & Action Bar */}
        <div className="bg-slate-50 px-5 sm:px-8 py-4 space-y-3.5 flex-shrink-0">
          
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-700">
              Confirmación de Lectura y Aceptación Expresa (Requerido por única vez):
            </span>
            <button
              type="button"
              onClick={handleToggleAll}
              className="text-[11px] font-bold text-ipsur-pink-600 hover:text-ipsur-pink-700 underline cursor-pointer"
            >
              {allChecked ? 'Desmarcar todo' : 'Marcar los 3 documentos'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {/* Checkbox 1: Privacy */}
            <label 
              className={`flex items-start gap-2.5 p-3 rounded-xl border-2 transition cursor-pointer ${
                checks.privacy 
                  ? 'bg-emerald-50/70 border-emerald-400' 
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
                He leído y acepto el <strong className="text-slate-900">Aviso de Privacidad Integral</strong> (LFPDPPP) y el tratamiento de mis datos escolares.
              </span>
            </label>

            {/* Checkbox 2: Terms of Use */}
            <label 
              className={`flex items-start gap-2.5 p-3 rounded-xl border-2 transition cursor-pointer ${
                checks.use 
                  ? 'bg-emerald-50/70 border-emerald-400' 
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
                He leído y acepto los <strong className="text-slate-900">Términos y Condiciones de Uso</strong>, reglas de conducta y confidencialidad de EDUCORE.
              </span>
            </label>

            {/* Checkbox 3: Terms of Service */}
            <label 
              className={`flex items-start gap-2.5 p-3 rounded-xl border-2 transition cursor-pointer ${
                checks.service 
                  ? 'bg-emerald-50/70 border-emerald-400' 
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
                He leído y acepto los <strong className="text-slate-900">Términos de Servicio Educativo</strong>, políticas de control escolar, pagos y jurisdicción.
              </span>
            </label>
          </div>

          {/* Electronic Signature Legal Binding Notice + Buttons */}
          <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <span>
                Al aceptar, se emitirá un <strong>folio electrónico único</strong> con fecha y hora ligado permanentemente a tu usuario ({currentUser.matricula || currentUser.email}).
              </span>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto flex-shrink-0">
              <button
                type="button"
                onClick={logout}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-300 hover:border-rose-300 font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Rechazar y Salir</span>
              </button>

              <button
                type="button"
                disabled={!allChecked || isSubmitting}
                onClick={handleConfirmAcceptance}
                className={`flex-1 sm:flex-none px-5 py-2.5 rounded-xl font-black text-xs transition flex items-center justify-center gap-2 shadow-md ${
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
  );
}
