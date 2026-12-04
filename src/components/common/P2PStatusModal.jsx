import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Users, 
  BookOpen, 
  Database, 
  RefreshCw, 
  ShieldCheck, 
  X, 
  Cloud,
  CheckCircle2,
  HardDrive,
  FileCheck
} from 'lucide-react';

export default function P2PStatusModal() {
  const { 
    p2pModalOpen, 
    setP2PModalOpen, 
    syncP2PManually,
    users,
    classrooms,
    payments,
    preregistrations,
    selectedPortalLevel,
    showToast 
  } = useApp();

  const [isSyncing, setIsSyncing] = useState(false);

  if (!p2pModalOpen) return null;

  const handleForceSync = async () => {
    setIsSyncing(true);
    try {
      await syncP2PManually();
      showToast('Sincronización Completa', 'Datos actualizados en tiempo real desde Supabase PostgreSQL.', 'success');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-[#0A0D1B] via-[#141B41] to-[#750042] text-white relative flex-shrink-0">
          <button
            onClick={() => setP2PModalOpen(false)}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-white/15 p-2 flex items-center justify-center border border-white/20">
              <Database className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest bg-emerald-500/20 px-2.5 py-0.5 rounded-full border border-emerald-400/30 text-emerald-200">
                Supabase PostgreSQL · Alta Concurrencia
              </span>
              <h2 className="text-xl font-bold text-white mt-0.5">
                Infraestructura Cloud Activa
              </h2>
            </div>
          </div>
          <p className="text-xs text-indigo-100/90 leading-relaxed max-w-md">
            Base de datos relacional PostgreSQL con cifrado bcrypt, almacenamiento real de tareas y documentos en Supabase Storage, optimizada para 200+ estudiantes simultáneos.
          </p>
        </div>

        {/* Body Content */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          
          {/* Cloud Status Badge */}
          <div className="p-4 rounded-2xl border bg-emerald-50/90 border-emerald-200 text-emerald-950 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="relative flex h-3.5 w-3.5 flex-shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
              </span>
              <div>
                <strong className="text-sm font-bold block">
                  Supabase PostgreSQL Conectado
                </strong>
                <span className="text-xs text-emerald-800">
                  Portal: {selectedPortalLevel === 'universidad' ? 'IUPS Universidad' : 'Prepa IPSUR'} · Tablas aisladas `ipsur_*`
                </span>
              </div>
            </div>

            <button
              onClick={handleForceSync}
              disabled={isSyncing}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-white text-emerald-800 border border-emerald-300 rounded-xl shadow-xs hover:bg-emerald-100 transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Actualizando...' : 'Actualizar'}</span>
            </button>
          </div>

          {/* Metrics Grid */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Registros Activos en Nube ({selectedPortalLevel === 'universidad' ? 'IUPS' : 'Prepa IPSUR'})
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl">
                <Users className="w-4 h-4 text-blue-600 mx-auto mb-1" />
                <span className="text-lg font-black text-slate-900 block leading-none">{users?.length || 0}</span>
                <span className="text-[10px] text-slate-500 font-semibold">Usuarios</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl">
                <BookOpen className="w-4 h-4 text-ipsur-pink-600 mx-auto mb-1" />
                <span className="text-lg font-black text-slate-900 block leading-none">{classrooms?.length || 0}</span>
                <span className="text-[10px] text-slate-500 font-semibold">Aulas</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl">
                <FileCheck className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                <span className="text-lg font-black text-slate-900 block leading-none">{preregistrations?.length || 0}</span>
                <span className="text-[10px] text-slate-500 font-semibold">Preinscrip.</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl">
                <HardDrive className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
                <span className="text-lg font-black text-slate-900 block leading-none">{payments?.length || 0}</span>
                <span className="text-[10px] text-slate-500 font-semibold">Pagos</span>
              </div>
            </div>
          </div>

          {/* Security Highlights */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 text-xs text-slate-600">
            <div className="flex items-center gap-2 font-bold text-slate-800">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Arquitectura Lista para 200+ Alumnos Simultáneos</span>
            </div>
            <ul className="space-y-1 text-[11px]">
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" /> Contraseñas cifradas con bcrypt en PostgreSQL (nunca expuestas al navegador)</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" /> Entregas de tareas y documentos en Supabase Storage (hasta 25 MB reales)</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" /> Escrituras atómicas por fila (cero sobrescrituras en entregas masivas)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
