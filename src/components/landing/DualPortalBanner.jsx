import React from 'react';
import { Lock, ShieldCheck, Layers } from 'lucide-react';

export default function DualPortalBanner() {
  return (
    <section className="py-6 sm:py-8 bg-slate-50 border-b border-slate-200 select-none">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
        <div className="max-w-5xl mx-auto p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#0A1128] text-white flex items-center justify-center flex-shrink-0 shadow-xs">
              <Layers className="w-5 h-5 text-pink-400" />
            </div>
            <div className="text-left">
              <span className="text-[10px] font-black uppercase tracking-wider text-ipsur-pink-600 block">
                Control Escolar Independiente · Prepa IPSUR & IUPS Universidad
              </span>
              <p className="text-xs sm:text-sm text-slate-600 leading-snug mt-0.5">
                Cada nivel opera en su propio portal separado: los alumnos de <strong className="text-slate-900">Prepa IPSUR</strong> y los de <strong className="text-slate-900">IUPS Universidad</strong> mantienen aulas, boletas y expedientes aislados.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl flex-shrink-0">
            <Lock className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
            <span>Acceso Seguro Separado</span>
          </div>
        </div>
      </div>
    </section>
  );
}
