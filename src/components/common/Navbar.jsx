import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import LiveClock from './LiveClock';
import UserManagerModal from '../admin/UserManagerModal';
import LoginModal from '../auth/LoginModal';
import P2PStatusModal from './P2PStatusModal';
import { 
  GraduationCap, 
  Users, 
  UserCheck, 
  BookOpen, 
  ShieldCheck, 
  ChevronDown, 
  RotateCcw, 
  Sparkles, 
  School, 
  ExternalLink, 
  Layers, 
  LayoutGrid, 
  Menu, 
  Bell, 
  Calendar,
  Clock,
  CheckCircle2, 
  AlertCircle, 
  Info, 
  X, 
  LogOut, 
  UserPlus, 
  KeyRound, 
  Lock,
  Cloud,
  CloudOff,
  Share2,
  Wifi,
  Smartphone,
  Download,
  Globe
} from 'lucide-react';

export default function Navbar() {
  const { 
    currentUser, 
    users, 
    switchUser, 
    activeClassroomId, 
    setActiveClassroomId,
    notification,
    clearNotification,
    notificationsList,
    periods,
    loginModalOpen,
    setLoginModalOpen,
    userManagerModalOpen,
    setUserManagerModalOpen,
    logout,
    isSuperAdmin,
    p2pPeersCount,
    setP2PModalOpen,
    installPwa,
    isPwaInstalled,
    goToLanding,
    selectedPortalLevel,
    currentPortalInfo,
    canAccessBothPortals,
    switchPortalScope
  } = useApp();

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  // Real-time ticking clock (ticks every second)
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDay = currentDateTime.toLocaleDateString('es-MX', { weekday: 'long' });
  const formattedDayCapitalized = formattedDay.charAt(0).toUpperCase() + formattedDay.slice(1);
  const formattedDate = currentDateTime.toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  const formattedTime12 = currentDateTime.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  const activePeriod = periods.find(p => p.status === 'Activo') || periods[0];

  const getRoleLabel = (role, title) => {
    if (role === 'rector' || title?.toLowerCase().includes('rector')) return 'Rector';
    if (role === 'superadmin') return 'Rector & Super Admin';
    if (role === 'director') return 'Director General';
    if (role === 'coordinator') return 'Coordinador Escolar';
    if (role === 'teacher') return 'Docente Titular';
    if (role === 'student') return 'Estudiante';
    return 'Directivo';
  };

  const userRoleLabel = getRoleLabel(currentUser?.role, currentUser?.title);
  const canManageUsers = isSuperAdmin || currentUser?.role === 'director' || currentUser?.role === 'rector';

  return (
    <>
      {/* Toast Notification Alert */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 max-w-md animate-in slide-in-from-top-2 duration-300">
          <div className={`p-4 rounded-2xl shadow-2xl border flex items-start gap-3 backdrop-blur-md ${
            notification.type === 'error' 
              ? 'bg-rose-950/90 text-rose-100 border-rose-800' 
              : notification.type === 'warning'
              ? 'bg-amber-950/90 text-amber-100 border-amber-800'
              : 'bg-emerald-950/90 text-emerald-100 border-emerald-800'
          }`}>
            <div className="p-1 rounded-xl bg-white/10 flex-shrink-0">
              {notification.type === 'error' ? (
                <AlertCircle className="w-5 h-5 text-rose-400" />
              ) : notification.type === 'warning' ? (
                <AlertCircle className="w-5 h-5 text-amber-400" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              )}
            </div>
            <div className="flex-1 min-w-0 pr-2">
              <h5 className="font-bold text-xs">{notification.title}</h5>
              <p className="text-[11px] text-white/80 mt-0.5 leading-snug">{notification.message}</p>
            </div>
            <button 
              onClick={clearNotification}
              className="text-white/60 hover:text-white p-1 rounded-lg hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Executive Clean White Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs w-full">
        <div className="w-full max-w-[1920px] mx-auto px-2.5 sm:px-6 md:px-8">
          <div className="flex items-center justify-between gap-2 h-14 sm:h-16 min-w-0">
            
            {/* Left Header Section: Prominent Mobile/Tablet Menu Button + Compact Brand / Desktop Real-Time Capsule */}
            <div className="flex items-center gap-2 sm:gap-3.5 min-w-0">
              <button
                type="button"
                onClick={() => {
                  const event = new CustomEvent('toggle-ipsur-sidebar');
                  window.dispatchEvent(event);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 lg:p-2 rounded-xl bg-gradient-to-r from-[#0A1128] to-ipsur-pink-600 lg:bg-none text-white lg:text-slate-600 lg:hover:text-slate-900 lg:hover:bg-slate-100 transition cursor-pointer flex-shrink-0 shadow-xs lg:shadow-none"
                title="Menú lateral: Haz clic para mostrar u ocultar la barra de opciones de navegación"
                aria-label="Abrir menú de navegación"
              >
                <Menu className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                <span className="lg:hidden text-[11px] sm:text-xs font-extrabold tracking-wide">Menú</span>
              </button>

              {/* Mobile Compact Campus Logo (< md) strictly bounded so it NEVER overflows */}
              <div className="flex md:hidden items-center gap-2 min-w-0">
                <img
                  src={selectedPortalLevel === 'universidad' ? '/logo-iups.png' : '/logo-ipsur.png'}
                  alt={selectedPortalLevel === 'universidad' ? 'IUPS' : 'IPSUR'}
                  className="h-7 max-w-[96px] w-auto object-contain flex-shrink-0"
                />
                <span className="text-[11px] font-black text-slate-800 truncate hidden sm:inline">
                  {selectedPortalLevel === 'universidad' ? 'IUPS Campus' : 'Prepa IPSUR'}
                </span>
              </div>

              {/* Real-Time Date & Time in IPSUR Gradient Capsule (Tablet md+ and Desktop) */}
              <div 
                className="hidden md:flex items-center gap-2 lg:gap-3 bg-gradient-to-r from-[#0A0D1B] via-[#1E1F5C] to-[#8A004B] text-white px-3 lg:px-4 py-1.5 lg:py-2 rounded-2xl shadow-md border border-white/15 select-none flex-shrink-0"
                title="Fecha y hora oficial de México sincronizadas en tiempo real en la plataforma escolar"
              >
                {/* Live pulsing dot in IPSUR Pink */}
                <span className="relative flex h-2 w-2 lg:h-2.5 lg:w-2.5 flex-shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-ipsur-pink-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 lg:h-2.5 lg:w-2.5 bg-ipsur-pink-500"></span>
                </span>

                {/* Real-Time Date (hidden on medium tablets to avoid crowding) */}
                <div className="hidden xl:flex items-center gap-1.5 text-xs lg:text-[13px] font-medium text-white/95">
                  <Calendar className="w-3.5 h-3.5 text-pink-300 flex-shrink-0" />
                  <span className="font-sans font-semibold tracking-wide capitalize">
                    {formattedDayCapitalized}, {formattedDate}
                  </span>
                </div>

                <span className="text-white/30 text-xs hidden xl:inline">•</span>

                {/* Real-Time Clock */}
                <div className="flex items-center gap-1.5 text-xs lg:text-[13px] font-mono font-black text-pink-200 tracking-wider">
                  <Clock className="w-3.5 h-3.5 text-pink-300 flex-shrink-0" />
                  <span>{formattedTime12}</span>
                </div>
              </div>

              {/* Dynamic Campus Level Badge & Switcher for Directivos (Rector, Director, Coordinador) */}
              {canAccessBothPortals ? (
                <div className="hidden lg:flex items-center p-1 rounded-2xl bg-slate-100 border border-slate-300 shadow-xs flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => switchPortalScope('prepa')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      selectedPortalLevel === 'prepa'
                        ? 'bg-gradient-to-r from-ipsur-navy-700 to-ipsur-pink-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                    }`}
                    title="Acceder a Prepa en Línea IPSUR"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Prepa IPSUR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchPortalScope('universidad')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      selectedPortalLevel === 'universidad'
                        ? 'bg-gradient-to-r from-slate-900 to-sky-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                    }`}
                    title="Acceder a Universidad en Línea"
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Universidad</span>
                  </button>
                </div>
              ) : (
                <div className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold shadow-xs select-none bg-slate-50 border-slate-200 flex-shrink-0">
                  {selectedPortalLevel === 'universidad' ? (
                    <>
                      <GraduationCap className="w-4 h-4 text-sky-600" />
                      <span className="text-sky-900 font-extrabold">{currentPortalInfo?.portalTitle || 'Universidad en Línea'}</span>
                    </>
                  ) : (
                    <>
                      <BookOpen className="w-4 h-4 text-ipsur-pink-600" />
                      <span className="text-pink-900 font-extrabold">{currentPortalInfo?.portalTitle || 'Prepa en Línea IPSUR'}</span>
                    </>
                  )}
                </div>
              )}

              {activeClassroomId && (
                <button
                  type="button"
                  onClick={() => setActiveClassroomId(null)}
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold text-white bg-gradient-to-r from-ipsur-navy-700 to-ipsur-pink-600 hover:from-ipsur-navy-800 hover:to-ipsur-pink-700 rounded-xl shadow-xs transition cursor-pointer flex-shrink-0"
                  title="Volver a la vista general de todas las salas de clases virtuales"
                >
                  <span>← Salas</span>
                </button>
              )}
            </div>

            {/* Right Header Section: Cloud Sync + Notifications + Divider + Profile Info */}
            <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
              
              {/* Return to Institutional Landing Page (Desktop/Tablet sm+; on phones it lives cleanly in the mobile drawer without duplicating) */}
              <button
                type="button"
                onClick={() => goToLanding()}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer border bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
                title="Ir a la Página Principal Informativa (Prepa y Universidad)"
              >
                <Globe className="w-3.5 h-3.5 text-ipsur-pink-600" />
                <span className="hidden md:inline">Página Principal</span>
                <span className="md:hidden">Web</span>
              </button>

              {/* PWA Mobile App Install Button (Desktop/Tablet sm+; on phones it lives inside the mobile drawer) */}
              {!isPwaInstalled && (
                <button
                  type="button"
                  onClick={installPwa}
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer border bg-gradient-to-r from-pink-500/10 to-indigo-500/10 text-ipsur-pink-700 border-pink-200/80 hover:bg-pink-100/50 hover:border-pink-300"
                  title="Instalar IPSUR EDUCORE como aplicación en tu celular (Android / iOS) o computadora"
                >
                  <Smartphone className="w-3.5 h-3.5 text-ipsur-pink-600" />
                  <span className="hidden lg:inline">Instalar App</span>
                  <span className="lg:hidden">App</span>
                </button>
              )}

              {/* Real-Time Cloud Sync Indicator */}
              <button
                type="button"
                onClick={() => setP2PModalOpen(true)}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer border bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                title="Sincronización en Tiempo Real Activa con Supabase"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <Cloud className="w-3.5 h-3.5 text-ipsur-pink-600" />
                <span>Sincronización en Vivo</span>
              </button>

              {/* Notifications Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    setNotificationsOpen(!notificationsOpen);
                  }}
                  className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
                  title="Notificaciones: Consulta avisos institucionales, convocatorias de exámenes y alertas urgentes"
                >
                  <Bell className="w-5 h-5" />
                  {(notificationsList || []).length > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-ipsur-pink-500 text-white text-[10px] font-black flex items-center justify-center shadow-xs">
                      {notificationsList.length}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown (Viewport-safe width on phones) */}
                {notificationsOpen && (
                  <div className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto top-16 sm:top-auto sm:mt-2 sm:w-96 rounded-2xl bg-white shadow-2xl border border-slate-200 py-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-4 pb-2 border-b border-slate-100 flex items-center justify-between">
                      <span className="font-display font-black text-xs text-slate-900 uppercase tracking-wider">
                        Notificaciones Institucionales
                      </span>
                      <span className="text-[10px] text-ipsur-pink-600 font-bold">
                        {(notificationsList || []).length} nuevas
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                      {(notificationsList || []).length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-400">
                          <Bell className="w-6 h-6 text-slate-300 mx-auto mb-1.5" />
                          No tienes notificaciones pendientes. Todo al día.
                        </div>
                      ) : (
                        notificationsList.map((n, i) => (
                          <div key={n.id || i} className="p-3 hover:bg-slate-50 transition flex items-start gap-3">
                            <span className={`w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0 ${n.color || 'bg-ipsur-pink-500'}`}></span>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-slate-800 leading-snug">{n.title}</p>
                              <p className="text-[11px] text-slate-500 mt-0.5">{n.description}</p>
                              <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="pt-2 px-4 border-t border-slate-100 text-center">
                      <button
                        onClick={() => setNotificationsOpen(false)}
                        className="text-xs font-bold text-blue-600 hover:underline"
                      >
                        Cerrar avisos
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Vertical Divider matching screenshot */}
              <div className="h-6 w-px bg-slate-300"></div>

              {/* User Profile */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotificationsOpen(false);
                    setProfileMenuOpen(!profileMenuOpen);
                  }}
                  className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-50 transition text-left cursor-pointer"
                  title="Tu perfil escolar: Datos personales, cambio de rol para pruebas y cierre seguro de sesión"
                >
                  <img
                    src={currentUser?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'}
                    alt={currentUser?.name || 'Usuario'}
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-slate-300 shadow-xs"
                  />
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-bold text-slate-900 leading-tight max-w-[130px] truncate">
                      {currentUser?.name || 'Luis Alberto Garibaldi'}
                    </p>
                    <p className="text-[11px] text-slate-500 font-medium leading-tight">
                      {userRoleLabel}
                    </p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
                </button>

                {/* Profile & Session Dropdown Menu */}
                {profileMenuOpen && (
                  <div className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto top-16 sm:top-auto sm:mt-2 sm:w-72 rounded-2xl bg-white shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-150 max-h-[80dvh] overflow-y-auto">
                    <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                      <p className="text-xs font-bold text-slate-900">{currentUser?.name}</p>
                      <p className="text-[11px] text-slate-500 font-mono truncate">{currentUser?.email}</p>
                      <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-900 border border-blue-200 mt-1.5">
                        {userRoleLabel}
                      </span>
                    </div>

                    <div className="p-2 space-y-1">
                      {canManageUsers && (
                        <button
                          onClick={() => {
                            setProfileMenuOpen(false);
                            setUserManagerModalOpen(true);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                        >
                          <Users className="w-4 h-4 text-blue-600" />
                          <span>Gestión de Usuarios y Roles</span>
                        </button>
                      )}

                      {canManageUsers && (
                        <button
                          onClick={() => {
                            setProfileMenuOpen(false);
                            setP2PModalOpen(true);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                        >
                          <Share2 className="w-4 h-4 text-ipsur-pink-600" />
                          <span>Red P2P entre Dispositivos</span>
                        </button>
                      )}

                      {/* Dual-Portal Switcher inside dropdown for Directivos */}
                      {canAccessBothPortals && (
                        <button
                          onClick={() => {
                            setProfileMenuOpen(false);
                            switchPortalScope(selectedPortalLevel === 'universidad' ? 'prepa' : 'universidad');
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50 rounded-xl transition cursor-pointer"
                        >
                          <Layers className="w-4 h-4 text-indigo-600" />
                          <span>
                            {selectedPortalLevel === 'universidad' ? 'Cambiar a Prepa en Línea IPSUR' : 'Cambiar a Universidad en Línea'}
                          </span>
                        </button>
                      )}

                      {/* Fast Role Switch for testing */}
                      <div className="pt-2 border-t border-slate-100">
                        <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                          Cambiar de Perfil
                        </p>
                        {users.map(u => (
                          <button
                            key={u.id}
                            onClick={() => {
                              switchUser(u.id);
                              setProfileMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-1.5 text-xs rounded-lg transition ${
                              u.id === currentUser?.id ? 'bg-blue-50 text-blue-900 font-bold' : 'text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <span className="truncate">{u.name}</span>
                            <span className="text-[10px] text-slate-400 uppercase font-mono">{u.role}</span>
                          </button>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-slate-100">
                        <button
                          onClick={() => {
                            setProfileMenuOpen(false);
                            logout();
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Cerrar Sesión</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

            </div>

          </div>
        </div>
      </header>

      {/* Global Modals */}
      <UserManagerModal
        isOpen={userManagerModalOpen}
        onClose={() => setUserManagerModalOpen(false)}
      />

      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
      />

      <P2PStatusModal />
    </>
  );
}
