import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  LEGAL_DOCUMENTS, 
  LEGAL_INSTITUTIONS, 
  LEGAL_VERSION, 
  LEGAL_EFFECTIVE_DATE 
} from '../../data/legalDocumentsData';
import { 
  ShieldCheck, 
  FileText, 
  Scale, 
  X, 
  Printer, 
  CheckCircle2, 
  MapPin, 
  Mail, 
  Lock,
  Calendar
} from 'lucide-react';

export default function LegalDocumentsModal() {
  const { legalModalState, setLegalModalState, closeLegalModal, currentUser } = useApp();

  const { isOpen, activeTab } = legalModalState || { isOpen: false, activeTab: 'privacy' };

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && isOpen) closeLegalModal();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, closeLegalModal]);

  if (!isOpen) return null;

  const doc = LEGAL_DOCUMENTS[activeTab] || LEGAL_DOCUMENTS.privacy;
  const userAcceptance = currentUser?.legalAcceptance;

  const tabs = [
    { id: 'privacy', label: 'Aviso de Privacidad', icon: ShieldCheck },
    { id: 'use', label: 'Términos y Condiciones de Uso', icon: Lock },
    { id: 'service', label: 'Términos de Servicio', icon: Scale }
  ];

  const handlePrint = () => {
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      window.print();
      return;
    }

    const sectionsHtml = doc.sections.map(sec => `
      <div style="margin-bottom: 18px;">
        <h3 style="font-size: 14px; font-weight: 800; color: #0A1128; margin: 0 0 6px 0; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">
          ${sec.number}. ${sec.heading}
        </h3>
        ${(sec.paragraphs || []).map(p => `<p style="font-size: 12px; line-height: 1.65; color: #334155; margin: 0 0 8px 0; text-align: justify;">${p}</p>`).join('')}
        ${sec.bullets ? `<ul style="margin: 6px 0 8px 20px; padding: 0;">${sec.bullets.map(b => `<li style="font-size: 12px; line-height: 1.6; color: #334155; margin-bottom: 4px;">${b}</li>`).join('')}</ul>` : ''}
      </div>
    `).join('');

    const acceptanceHtml = userAcceptance?.accepted ? `
      <div style="margin-top: 24px; padding: 14px; background: #ecfdf5; border: 1px solid #10b981; border-radius: 10px; font-size: 11px; color: #065f46;">
        <strong>CONSTANCIA DE ACEPTACIÓN ELECTRÓNICA REGISTRADA</strong><br/>
        Titular: ${currentUser.name} (${currentUser.matricula || currentUser.email}) · Rol: ${currentUser.role}<br/>
        Folio de Auditoría: <strong>${userAcceptance.folio}</strong> · Fecha y Hora: ${new Date(userAcceptance.acceptedAt).toLocaleString('es-MX')} · Versión: ${userAcceptance.version}
      </div>
    ` : '';

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>${doc.title} — IPSUR & IUPS</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; padding: 36px; color: #0f172a; max-width: 820px; margin: 0 auto; }
          @media print { body { padding: 16px; } }
        </style>
      </head>
      <body>
        <div style="display:flex; align-items:center; justify-content:space-between; border-bottom: 2px solid #0A1128; padding-bottom: 14px; margin-bottom: 20px;">
          <div>
            <div style="font-size: 11px; font-weight: 800; color: #E6007E; text-transform: uppercase; letter-spacing: 1px;">Marco Normativo Oficial</div>
            <h1 style="font-size: 20px; margin: 4px 0 2px 0; color: #0A1128;">${doc.title}</h1>
            <div style="font-size: 11px; color: #64748b;">${LEGAL_INSTITUTIONS.prepaName} & ${LEGAL_INSTITUTIONS.univName}</div>
          </div>
          <div style="text-align:right; font-size: 10px; color: #475569;">
            <strong>Versión:</strong> ${doc.version}<br/>
            <strong>Vigencia:</strong> ${doc.effectiveDate}<br/>
            <strong>Sede:</strong> Playa del Carmen, Q. Roo
          </div>
        </div>
        ${sectionsHtml}
        ${acceptanceHtml}
        <div style="margin-top: 28px; padding-top: 12px; border-top: 1px solid #cbd5e1; font-size: 10px; color: #64748b; text-align: center;">
          ${LEGAL_INSTITUTIONS.address} · Contacto Legal: ${LEGAL_INSTITUTIONS.email}
        </div>
      </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 300);
  };

  return (
    <div 
      className="fixed inset-0 z-[10000] flex items-center justify-center p-2 sm:p-6 bg-[#050814]/85 backdrop-blur-md animate-fadeIn select-none"
      onClick={closeLegalModal}
    >
      <div 
        className="relative w-full max-w-4xl max-h-[92dvh] bg-white rounded-2xl sm:rounded-3xl shadow-[0_30px_90px_rgba(0,0,0,0.65)] border border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Institutional Dark Header */}
        <div className="bg-gradient-to-r from-[#070D1B] via-[#101936] to-[#1E1F5C] text-white px-4 sm:px-7 py-3.5 sm:py-5 flex items-start justify-between gap-3 border-b border-slate-800 flex-shrink-0">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2">
                <img src="/logo-ipsur-outline.png" alt="IPSUR" className="h-6 sm:h-7 w-auto object-contain" />
                <div className="h-4 sm:h-5 w-[1px] bg-white/25" />
                <img src="/logo-iups-outline.png" alt="IUPS" className="h-5 sm:h-6 w-auto object-contain" />
              </div>
              <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-400/30">
                Marco Legal · {LEGAL_VERSION}
              </span>
            </div>
            <h2 className="text-base sm:text-xl font-black tracking-tight font-display leading-tight">
              {doc.title}
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-300 leading-snug max-w-2xl hidden sm:block">
              {doc.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition border border-white/15 cursor-pointer"
              title="Imprimir o guardar en PDF"
            >
              <Printer className="w-3.5 h-3.5 text-pink-300" />
              <span>Imprimir / PDF</span>
            </button>
            <button
              type="button"
              onClick={closeLegalModal}
              className="p-2 rounded-xl bg-white/10 hover:bg-rose-500/80 text-white transition cursor-pointer"
              aria-label="Cerrar ventana legal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Legal Tabs Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-3 sm:px-7 py-2 flex flex-wrap items-center gap-1.5 sm:gap-2 flex-shrink-0">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLegalModalState({ isOpen: true, activeTab: tab.id })}
                className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-extrabold transition flex items-center gap-1.5 sm:gap-2 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#0A1128] to-ipsur-pink-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Legal Text Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 py-4 sm:py-6 space-y-5 text-slate-700 select-text bg-white">
          
          {/* If Authenticated & Accepted, Show Official Electronic Consent Receipt */}
          {userAcceptance?.accepted && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="text-xs">
                  <span className="font-black text-emerald-900 block">
                    Constancia de Aceptación Electrónica Vigente
                  </span>
                  <span className="text-emerald-800 block mt-0.5">
                    Aceptado por <strong>{currentUser.name}</strong> ({currentUser.matricula || currentUser.email}) el{' '}
                    <strong>{new Date(userAcceptance.acceptedAt).toLocaleString('es-MX')}</strong>
                  </span>
                </div>
              </div>
              <span className="text-[11px] font-mono font-black text-emerald-800 bg-white px-3 py-1.5 rounded-xl border border-emerald-300 shadow-2xs self-start sm:self-center">
                Folio: {userAcceptance.folio}
              </span>
            </div>
          )}

          {/* Executive Summary Box */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed flex items-start gap-3">
            <FileText className="w-4 h-4 text-ipsur-pink-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900 block mb-0.5">Resumen del Documento ({doc.badge})</strong>
              {doc.summary}
            </div>
          </div>

          {/* Legal Clauses */}
          <div className="space-y-5">
            {doc.sections.map((section, idx) => (
              <section key={idx} className="space-y-2 pb-4 border-b border-slate-100 last:border-b-0">
                <h3 className="text-sm sm:text-base font-black text-[#0A1128] flex items-center gap-2 font-display">
                  <span className="inline-flex items-center justify-center min-w-[26px] h-6 px-1.5 rounded-lg bg-pink-50 text-ipsur-pink-700 border border-pink-200 text-[11px] font-mono font-black">
                    {section.number}
                  </span>
                  <span>{section.heading}</span>
                </h3>

                {(section.paragraphs || []).map((p, pIdx) => (
                  <p key={pIdx} className="text-xs sm:text-[13px] text-slate-600 leading-relaxed text-justify">
                    {p}
                  </p>
                ))}

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-1.5 pl-2 pt-1">
                    {section.bullets.map((bullet, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2 text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-ipsur-pink-500 mt-1.5 flex-shrink-0" />
                        <span className="text-justify">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {/* Legal Jurisdiction & Contact Footer Box */}
          <div className="p-4 rounded-2xl bg-[#0A1128] text-slate-300 text-[11px] space-y-1.5">
            <div className="flex items-center gap-2 text-white font-bold">
              <MapPin className="w-3.5 h-3.5 text-ipsur-pink-400 flex-shrink-0" />
              <span>Domicilio Legal: {LEGAL_INSTITUTIONS.address}</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-sky-400" />
                <span>Contacto ARCO / Legal: <strong className="text-white">{LEGAL_INSTITUTIONS.email}</strong></span>
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                <span>Última actualización: <strong className="text-white">{LEGAL_EFFECTIVE_DATE}</strong></span>
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Action Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-5 sm:px-7 py-3.5 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
          <span className="text-[11px] text-slate-500 font-medium">
            © 2026 IPSUR & IUPS · Plataforma EDUCORE · Documento oficial vigente
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrint}
              className="sm:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={closeLegalModal}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#0A1128] to-ipsur-pink-600 hover:from-[#141B41] hover:to-ipsur-pink-500 text-white font-bold text-xs shadow-sm transition cursor-pointer"
            >
              Entendido / Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
