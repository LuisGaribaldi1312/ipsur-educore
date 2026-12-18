import React, { useState, useEffect, useRef } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/common/Navbar';
import LeftSidebarMenu from './components/common/LeftSidebarMenu';
import CoordinatorDashboard from './components/coordinator/CoordinatorDashboard';
import TeacherDashboard from './components/teacher/TeacherDashboard';
import StudentDashboard from './components/student/StudentDashboard';
import ClassroomDetail from './components/classroom/ClassroomDetail';
import LoginScreen from './components/auth/LoginScreen';
import MsnLoginToast from './components/common/MsnLoginToast';
import PwaInstallModal from './components/common/PwaInstallModal';
import AppSplashScreen from './components/common/AppSplashScreen';
import DoubleBackExitToast from './components/common/DoubleBackExitToast';
import ErrorBoundary from './components/common/ErrorBoundary';
import LandingPage from './components/landing/LandingPage';
import PortalSelectorScreen from './components/landing/PortalSelectorScreen';
import LegalDocumentsModal from './components/legal/LegalDocumentsModal';
import LegalConsentGate from './components/legal/LegalConsentGate';
import { INSTITUTIONAL_INFO } from './data/initialData';

function MainLayout() {
  const { 
    currentUser, 
    activeClassroomId, 
    setActiveClassroomId,
    institutionalInfo,
    openLegalModal 
  } = useApp();

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-slate-50 text-slate-800">
      {/* Top Navbar */}
      <Navbar />

      {/* Main Structural Body: Adhered Left Sidebar + Central Work Container */}
      <div className="flex-1 flex flex-row w-full max-w-[1920px] mx-auto min-h-0 relative">
        {/* Adhered Left Sidebar Menu */}
        <LeftSidebarMenu />

        {/* Main Central Container: Full responsive workspace */}
        <main className="flex-1 min-w-0 px-3.5 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-14 py-4 sm:py-6">
          <ErrorBoundary onReset={() => setActiveClassroomId(null)} onBack={() => setActiveClassroomId(null)}>
            {activeClassroomId ? (
              <ClassroomDetail
                classroomId={activeClassroomId}
                onBack={() => setActiveClassroomId(null)}
              />
            ) : (currentUser.role === 'coordinator' || currentUser.role === 'director' || currentUser.role === 'rector' || currentUser.role === 'superadmin') ? (
              <CoordinatorDashboard onSelectClassroom={id => setActiveClassroomId(id)} />
            ) : currentUser.role === 'teacher' ? (
              <TeacherDashboard onSelectClassroom={id => setActiveClassroomId(id)} />
            ) : (
              <StudentDashboard onSelectClassroom={id => setActiveClassroomId(id)} />
            )}
          </ErrorBoundary>
        </main>
      </div>

      {/* MSN Messenger Style Real-Time Login Notification Toast */}
      <MsnLoginToast />

      {/* Institutional Executive Footer Bar matching Screenshot */}
      <footer className="bg-[#070D1B] text-slate-400 text-[11px] py-3.5 px-4 sm:px-8 border-t border-slate-800 shadow-md">
        <div className="w-full max-w-[1920px] mx-auto flex flex-col md:flex-row items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white tracking-wide">
              {institutionalInfo.name} {institutionalInfo.version || 'v1.0.0'}
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">{institutionalInfo.schoolName}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-slate-400">
            <button
              type="button"
              onClick={() => openLegalModal('privacy')}
              className="hover:text-white underline-offset-4 hover:underline transition cursor-pointer"
            >
              Aviso de Privacidad
            </button>
            <span className="text-slate-600">·</span>
            <button
              type="button"
              onClick={() => openLegalModal('use')}
              className="hover:text-white underline-offset-4 hover:underline transition cursor-pointer"
            >
              Términos de Uso
            </button>
            <span className="text-slate-600">·</span>
            <button
              type="button"
              onClick={() => openLegalModal('service')}
              className="hover:text-white underline-offset-4 hover:underline transition cursor-pointer"
            >
              Términos de Servicio
            </button>
          </div>

          <div className="flex items-center gap-2 text-slate-400 font-semibold">
            {currentUser?.legalAcceptance?.folio && (
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-2 py-0.5 rounded-md">
                ✓ Folio Legal: {currentUser.legalAcceptance.folio}
              </span>
            )}
            <span>🔒 Conexión segura</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function AppContent() {
  const { 
    currentUserId, 
    currentUser, 
    activeClassroomId,
    setActiveClassroomId,
    pwaModalOpen, 
    setPwaModalOpen, 
    deferredPrompt, 
    isPwaInstalled,
    logout,
    currentView,
    setCurrentView,
    goToLanding,
    goToPortalSelector,
    hasAcceptedCurrentLegal
  } = useApp();

  // 1. Initial Application Boot Splash Screen (shows every time app is opened from mobile icon)
  const [showSplash, setShowSplash] = useState(true);

  // 2. Mobile Double-Back to Exit / Minimize Logic
  const [doubleBackToast, setDoubleBackToast] = useState(false);
  const lastBackPressRef = useRef(0);
  const backToastTimerRef = useRef(null);

  useEffect(() => {
    // Intercept back navigation
    const handlePopState = () => {
      // Step A: If inside a classroom detail view, close classroom first
      if (activeClassroomId) {
        setActiveClassroomId(null);
        window.history.pushState({ app: 'ipsur-home' }, '');
        return;
      }

      // Step B: If PWA install modal is open, close modal first
      if (pwaModalOpen) {
        setPwaModalOpen(false);
        window.history.pushState({ app: 'ipsur-home' }, '');
        return;
      }

      // Step C: If in portal-app without active user session, go back to portal-select
      if (currentView === 'portal-app' && (!currentUserId || !currentUser)) {
        setCurrentView('portal-select');
        return;
      }

      // Step D: If in portal-select, go back to landing page
      if (currentView === 'portal-select') {
        setCurrentView('landing');
        return;
      }

      // Step E: Root View while authenticated - Double press detection within 2.5 seconds
      if (currentUserId && currentUser) {
        const now = Date.now();
        if (now - lastBackPressRef.current < 2500) {
          // Second press: Exit session / logout
          if (backToastTimerRef.current) clearTimeout(backToastTimerRef.current);
          setDoubleBackToast(false);
          logout();
        } else {
          // First press: warn user and retain session
          lastBackPressRef.current = now;
          window.history.pushState({ app: 'ipsur-home' }, '');
          setDoubleBackToast(true);

          if (backToastTimerRef.current) clearTimeout(backToastTimerRef.current);
          backToastTimerRef.current = setTimeout(() => {
            setDoubleBackToast(false);
          }, 2500);
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (backToastTimerRef.current) clearTimeout(backToastTimerRef.current);
    };
  }, [
    currentUserId, 
    currentUser, 
    activeClassroomId, 
    pwaModalOpen, 
    setActiveClassroomId, 
    setPwaModalOpen, 
    logout,
    currentView,
    setCurrentView
  ]);

  // If still in boot splash loading sequence, exclusively render the animated splash screen
  if (showSplash) {
    return <AppSplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return (
    <>
      {/* 1. View: Página Principal Informativa (Default) */}
      {currentView === 'landing' && <LandingPage />}

      {/* 2. View: Selector de Portal Institucional (Prepa en Línea IPSUR vs Universidad en Línea) */}
      {currentView === 'portal-select' && <PortalSelectorScreen />}

      {/* 3. View: Campus Virtual EDUCORE (Login -> Primera Aceptación Legal -> Plataforma Autenticada) */}
      {currentView === 'portal-app' && (
        !currentUserId || !currentUser ? (
          <LoginScreen />
        ) : !hasAcceptedCurrentLegal(currentUser) ? (
          <LegalConsentGate />
        ) : (
          <MainLayout />
        )
      )}

      {/* Global Official Legal Documents Modal (Aviso de Privacidad, Términos de Uso, Términos de Servicio) */}
      <LegalDocumentsModal />

      {/* Mobile Double-Back Exit Warning Toast */}
      <DoubleBackExitToast visible={doubleBackToast} />

      {/* Global PWA Mobile App Installation Guide Modal */}
      <PwaInstallModal
        isOpen={pwaModalOpen}
        onClose={() => setPwaModalOpen(false)}
        deferredPrompt={deferredPrompt}
        isInstalled={isPwaInstalled}
      />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
