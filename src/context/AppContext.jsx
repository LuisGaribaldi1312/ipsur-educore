import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { 
  USERS, 
  PERIODS, 
  INSTITUTIONAL_INFO, 
  PORTAL_CONFIG,
  DEFAULT_ROLE_PERMISSIONS,
  ACADEMIC_STATS
} from '../data/initialData';
import { LEGAL_VERSION } from '../data/legalDocumentsData';
import { validateCriteria } from '../utils/calculations';
import { getDeadlineStatus } from '../utils/dateFormatter';
import { 
  initP2PMesh,
  broadcastMutation,
  mergeEntities,
  mergeClassrooms,
  getPeerId
} from '../services/p2pSync';
import { playMsnNotificationSound } from '../utils/soundEffects';
import {
  sbLogin,
  sbLogout,
  sbGetPortalData,
  sbAcceptLegal,
  sbCreateUser,
  sbUpdateUser,
  sbArchiveUser,
  sbToggleUserStatus,
  sbUpsertClassroom,
  sbArchiveClassroom,
  sbCreateClassroomActivity,
  sbAddClassroomMaterial,
  sbSubmitActivity,
  sbGradeSubmission,
  sbUpdateStudentAssessment,
  sbCreatePreregistration,
  sbUpdatePreregistration,
  sbLookupPreregistration,
  sbAddPayment,
  sbUpsertProcedure,
  subscribeToSupabaseLoginEvents
} from '../services/supabaseService';

const AppContext = createContext();

const SESSION_TOKEN_KEY = 'ipsur_supabase_session_token_v1';
const SESSION_USER_KEY = 'ipsur_supabase_session_user_v1';
const STORAGE_KEY_LEGAL_ACCEPTANCES = 'ipsur_educore_legal_acceptances_v1';

// Normalize classroom record coming from PostgreSQL into UI shape
function hydrateClassroom(c) {
  const isUniv = c.level === 'universidad';
  const rawCriteria = c.criteria || (c.evaluationCriteria && !Array.isArray(c.evaluationCriteria) ? c.evaluationCriteria : null);
  const criteria = rawCriteria || { activities: 0, examProject: 0, attendance: 0, participation: 0 };
  return {
    ...c,
    modality: c.modality || (isUniv ? 'Universidad en Línea' : 'Prepa en Línea'),
    color: c.color || (isUniv ? 'from-sky-700 via-blue-800 to-slate-900' : 'from-blue-700 via-indigo-800 to-ipsur-navy-700'),
    bannerGradient: c.bannerGradient || (isUniv ? 'bg-gradient-to-r from-slate-900 via-blue-950 to-sky-900' : 'bg-gradient-to-r from-ipsur-navy-800 to-indigo-900'),
    criteria,
    enrolledStudentIds: Array.isArray(c.enrolledStudentIds) ? c.enrolledStudentIds : [],
    activities: Array.isArray(c.activities) ? c.activities : [],
    materials: (Array.isArray(c.materials) ? c.materials : []).map(m => ({
      ...m,
      fileUrl: m.fileUrl || m.url || '',
      url: m.url || m.fileUrl || '',
      author: m.author || m.uploadedBy || 'Docente'
    })),
    submissions: Array.isArray(c.submissions) ? c.submissions : [],
    studentAssessments: c.studentAssessments || {}
  };
}

// Normalize preregistration record coming from PostgreSQL into UI shape
function hydratePreregistration(p) {
  const docsArray = Array.isArray(p.documents) ? p.documents : (Array.isArray(p.uploadedDocs) ? p.uploadedDocs : []);
  const created = p.createdAt ? new Date(p.createdAt) : new Date();
  return {
    ...p,
    status: p.status === 'pendiente' ? 'Pendiente' : (p.status || 'Pendiente'),
    date: p.date || created.toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' }),
    time: p.time || created.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
    formData: p.formData || {},
    uploadedDocs: docsArray,
    documents: docsArray,
    hasUploadedDocs: docsArray.length > 0
  };
}

export function AppProvider({ children }) {
  // Supabase session token (cleared automatically when browser tab closes)
  const [sessionToken, setSessionToken] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_TOKEN_KEY) || null;
    } catch {
      return null;
    }
  });

  // Current authenticated user snapshot (sanitized: NEVER contains password!)
  const [authUser, setAuthUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [currentUserId, setCurrentUserId] = useState(() => authUser?.id || null);

  // Selected Educational Level: 'prepa' | 'universidad'
  const [selectedPortalLevel, setSelectedPortalLevel] = useState(() => {
    try {
      const saved = localStorage.getItem('ipsur_selected_portal_level');
      return saved === 'universidad' ? 'universidad' : 'prepa';
    } catch {
      return 'prepa';
    }
  });

  // View Router State: 'landing' | 'portal-select' | 'portal-app'
  const [currentView, setCurrentView] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const portalParam = params.get('portal');
      if (portalParam === 'prepa' || portalParam === 'universidad') return 'portal-app';
      if (params.get('view') === 'selector') return 'portal-select';
      try {
        if (sessionStorage.getItem(SESSION_TOKEN_KEY)) return 'portal-app';
      } catch {}
    }
    return 'landing';
  });

  // Portal-scoped & Role-scoped Cloud Data (Hydrated from Supabase PostgreSQL)
  const [users, setUsers] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [preregistrations, setPreregistrations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [procedures, setProcedures] = useState([]);
  const [activities, setActivities] = useState([]);
  const [notificationsList, setNotificationsList] = useState([]);
  const [isLoadingCloud, setIsLoadingCloud] = useState(false);

  const [activeClassroomId, setActiveClassroomId] = useState(null);
  const [notification, setNotification] = useState(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [userManagerModalOpen, setUserManagerModalOpen] = useState(false);
  const [p2pModalOpen, setP2PModalOpen] = useState(false);
  const [p2pPeersCount, setP2PPeersCount] = useState(1);
  const [p2pSelfId] = useState(() => getPeerId());
  const [preinscriptionsModalOpen, setPreinscriptionsModalOpen] = useState(false);
  const [selectedFolioForReview, setSelectedFolioForReview] = useState(null);

  // Legal Documents Viewer & First-Time User Acceptance Registry
  const [legalModalState, setLegalModalState] = useState({
    isOpen: false,
    activeTab: 'privacy'
  });

  const [legalAcceptances, setLegalAcceptances] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LEGAL_ACCEPTANCES);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LEGAL_ACCEPTANCES, JSON.stringify(legalAcceptances));
    } catch {}
  }, [legalAcceptances]);

  const openLegalModal = (tab = 'privacy') => setLegalModalState({ isOpen: true, activeTab: tab });
  const closeLegalModal = () => setLegalModalState(prev => ({ ...prev, isOpen: false }));

  // PWA Install Management
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isPwaInstalled, setIsPwaInstalled] = useState(false);
  const [pwaModalOpen, setPwaModalOpen] = useState(false);

  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (isStandalone) setIsPwaInstalled(true);

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const handleAppInstalled = () => {
      setIsPwaInstalled(true);
      setDeferredPrompt(null);
      setPwaModalOpen(false);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const installPwa = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setDeferredPrompt(null);
    } else {
      setPwaModalOpen(true);
    }
  };

  // Toast Notifications
  const toastTimerRef = useRef(null);
  const showToast = useCallback((title, message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    const toastId = Date.now();
    setNotification({ title, message, type, id: toastId });
    toastTimerRef.current = setTimeout(() => {
      setNotification(prev => (prev?.id === toastId ? null : prev));
      toastTimerRef.current = null;
    }, 3500);
  }, []);

  const clearNotification = () => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setNotification(null);
  };

  // Real-time Login Alert Toasts (MSN style)
  const [msnAlerts, setMsnAlerts] = useState([]);
  const handledLoginsRef = useRef(new Set());

  const handleIncomingLoginEvent = useCallback((loginEvent) => {
    if (!loginEvent || !loginEvent.id) return;
    if (handledLoginsRef.current.has(loginEvent.id)) return;
    handledLoginsRef.current.add(loginEvent.id);

    const isSelf = loginEvent.userId === currentUserId;
    if (isSelf) return;

    playMsnNotificationSound();
    setMsnAlerts(prev => [loginEvent, ...prev].slice(0, 4));
    setTimeout(() => {
      setMsnAlerts(prev => prev.filter(a => a.id !== loginEvent.id));
    }, 6500);
  }, [currentUserId]);

  const dismissMsnAlert = (alertId) => {
    setMsnAlerts(prev => prev.filter(a => a.id !== alertId));
  };

  // Persist session token & sanitized user to sessionStorage
  useEffect(() => {
    try {
      if (sessionToken && authUser) {
        sessionStorage.setItem(SESSION_TOKEN_KEY, sessionToken);
        sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(authUser));
      } else {
        sessionStorage.removeItem(SESSION_TOKEN_KEY);
        sessionStorage.removeItem(SESSION_USER_KEY);
      }
    } catch {}
  }, [sessionToken, authUser]);

  // Hydrate full portal data from Supabase PostgreSQL (role-scoped & portal-scoped)
  const refreshPortalData = useCallback(async (tokenOverride = null, levelOverride = null) => {
    const activeToken = tokenOverride || sessionToken;
    const activeLevel = levelOverride || selectedPortalLevel;
    if (!activeToken) return false;

    setIsLoadingCloud(true);
    try {
      const res = await sbGetPortalData(activeToken, activeLevel);
      if (!res?.success) {
        if (res?.message?.toLowerCase().includes('sesión') || res?.message?.toLowerCase().includes('expirada')) {
          setSessionToken(null);
          setAuthUser(null);
          setCurrentUserId(null);
        }
        return false;
      }

      if (res.user) {
        setAuthUser(res.user);
        setCurrentUserId(res.user.id);
        if (res.user.legalAcceptance?.accepted) {
          setLegalAcceptances(prev => ({ ...prev, [res.user.id]: res.user.legalAcceptance }));
        }
      }

      if (res.portalLevel && res.portalLevel !== activeLevel) {
        setSelectedPortalLevel(res.portalLevel);
      }

      setUsers(Array.isArray(res.users) ? res.users : []);
      setClassrooms((Array.isArray(res.classrooms) ? res.classrooms : []).map(hydrateClassroom));
      setPreregistrations((Array.isArray(res.preregistrations) ? res.preregistrations : []).map(hydratePreregistration));
      setPayments(Array.isArray(res.payments) ? res.payments : []);
      setProcedures(Array.isArray(res.procedures) ? res.procedures : []);
      setActivities(Array.isArray(res.activities) ? res.activities : []);
      setNotificationsList(Array.isArray(res.notifications) ? res.notifications : []);
      return true;
    } catch (err) {
      console.error('[IPSUR Supabase] Error refreshing portal data:', err);
      return false;
    } finally {
      setIsLoadingCloud(false);
    }
  }, [sessionToken, selectedPortalLevel]);

  // Auto-hydrate on startup if a valid session token is present
  useEffect(() => {
    if (sessionToken) {
      refreshPortalData(sessionToken, selectedPortalLevel);
    }
  }, [sessionToken, selectedPortalLevel, refreshPortalData]);

  // Subscribe to lightweight Supabase login events + same-device BroadcastChannel
  useEffect(() => {
    initP2PMesh({
      onMergeState: (payload) => {
        if (!payload) return;
        const { type, data } = payload;
        if (type === 'USER_CREATED' || type === 'USER_UPDATED') {
          setUsers(prev => mergeEntities(prev, [data]));
        } else if (type === 'USER_DELETED') {
          setUsers(prev => prev.filter(u => u.id !== data.id));
        } else if (type === 'CLASSROOM_CREATED' || type === 'CLASSROOM_UPDATED') {
          setClassrooms(prev => mergeClassrooms(prev, [data]));
        } else if (type === 'CLASSROOM_DELETED') {
          setClassrooms(prev => prev.filter(c => c.id !== data.id));
        }
      },
      onPeerCountChange: (count) => setP2PPeersCount(count)
    });

    const unsubLogins = subscribeToSupabaseLoginEvents(handleIncomingLoginEvent);
    return () => {
      if (typeof unsubLogins === 'function') unsubLogins();
    };
  }, [handleIncomingLoginEvent]);

  // Derived Current User with guaranteed persistent legal acceptance
  const foundInUsers = currentUserId ? users.find(u => u.id === currentUserId) : null;
  const baseCurrentUser = foundInUsers || authUser || null;
  const currentUser = baseCurrentUser
    ? {
        ...baseCurrentUser,
        legalAcceptance: baseCurrentUser.legalAcceptance || legalAcceptances[baseCurrentUser.id] || null
      }
    : null;

  const isSuperAdmin = Boolean(currentUser?.role === 'superadmin' || currentUser?.isSuperAdmin);

  const canAccessBothPortals = Boolean(
    isSuperAdmin ||
    currentUser?.isSuperAdmin ||
    currentUser?.role === 'superadmin' ||
    currentUser?.role === 'rector' ||
    currentUser?.role === 'director' ||
    currentUser?.role === 'coordinator' ||
    currentUser?.level === 'both'
  );

  const currentPortalInfo = PORTAL_CONFIG[selectedPortalLevel] || PORTAL_CONFIG.prepa;

  const hasAcceptedCurrentLegal = (userObj) => {
    if (!userObj) return false;
    const direct = userObj.legalAcceptance;
    const stored = legalAcceptances[userObj.id];
    const record = direct?.accepted ? direct : stored;
    return Boolean(record && record.accepted === true && record.version === LEGAL_VERSION);
  };

  // Navigation Helpers
  const goToLanding = () => {
    setCurrentView('landing');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', window.location.pathname);
    }
  };

  const goToPortalSelector = () => {
    setCurrentView('portal-select');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '?view=selector');
    }
  };

  const goToPortalApp = (level = null) => {
    const targetLevel = level === 'universidad' || level === 'prepa' ? level : selectedPortalLevel;
    setSelectedPortalLevel(targetLevel);
    try {
      localStorage.setItem('ipsur_selected_portal_level', targetLevel);
    } catch {}
    setActiveClassroomId(null);
    setCurrentView('portal-app');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', `?portal=${targetLevel}`);
    }
  };

  const switchPortalScope = async (newLevel) => {
    if (newLevel !== 'prepa' && newLevel !== 'universidad') return;
    setSelectedPortalLevel(newLevel);
    try {
      localStorage.setItem('ipsur_selected_portal_level', newLevel);
    } catch {}
    setActiveClassroomId(null);
    if (sessionToken) {
      await refreshPortalData(sessionToken, newLevel);
    }
    showToast(
      'Portal Activo',
      newLevel === 'universidad' 
        ? 'Has cambiado al Portal IUPS Universidad en Línea.' 
        : 'Has cambiado al Portal Prepa en Línea IPSUR.',
      'info'
    );
  };

  // ============================================================================
  // AUTHENTICATION & LEGAL SIGNATURE (Supabase PostgreSQL bcrypt)
  // ============================================================================

  const login = async (identifier, password) => {
    if (!identifier || !password) {
      return { success: false, message: 'Por favor ingresa tu usuario/matrícula y contraseña.' };
    }

    const res = await sbLogin(identifier, password, selectedPortalLevel);
    if (!res?.success || !res.user || !res.token) {
      showToast('Acceso Denegado', res?.message || 'Credenciales incorrectas.', 'error');
      return { success: false, message: res?.message || 'Credenciales incorrectas.' };
    }

    setSessionToken(res.token);
    setAuthUser(res.user);
    setCurrentUserId(res.user.id);
    setLoginModalOpen(false);

    if (res.user.legalAcceptance?.accepted) {
      setLegalAcceptances(prev => ({ ...prev, [res.user.id]: res.user.legalAcceptance }));
    }

    await refreshPortalData(res.token, selectedPortalLevel);

    showToast(
      'Acceso Autorizado',
      `Bienvenido(a) a IPSUR EDUCORE, ${res.user.name}`,
      'success'
    );
    return { success: true, user: res.user };
  };

  const logout = async () => {
    const tok = sessionToken;
    setSessionToken(null);
    setAuthUser(null);
    setCurrentUserId(null);
    setUsers([]);
    setClassrooms([]);
    setPreregistrations([]);
    setPayments([]);
    setProcedures([]);
    setActiveClassroomId(null);
    setCurrentView('landing');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', window.location.pathname);
    }
    if (tok) {
      sbLogout(tok).catch(() => {});
    }
    showToast('Sesión Concluida', 'Has salido del sistema de forma segura.', 'info');
  };

  const acceptLegalDocuments = async () => {
    if (!currentUser || !sessionToken) return null;

    const res = await sbAcceptLegal(sessionToken, selectedPortalLevel, LEGAL_VERSION);
    if (!res?.success || !res.legalAcceptance) {
      showToast('Error al Registrar Firma', res?.message || 'No se pudo guardar tu aceptación.', 'error');
      return null;
    }

    const acceptanceRecord = res.legalAcceptance;
    const updatedUser = { ...currentUser, legalAcceptance: acceptanceRecord };

    setLegalAcceptances(prev => ({ ...prev, [currentUser.id]: acceptanceRecord }));
    setAuthUser(updatedUser);
    setUsers(prev => prev.map(u => (u.id === currentUser.id ? updatedUser : u)));
    broadcastMutation('USER_UPDATED', updatedUser);

    showToast(
      'Marco Legal Aceptado',
      `Constancia guardada en Supabase con Folio ${acceptanceRecord.folio}.`,
      'success'
    );
    return acceptanceRecord;
  };

  // Switch User (for admins inspecting roles without exposing passwords)
  const switchUser = () => {
    showToast('Cambio de Cuenta', 'Por seguridad con 200+ alumnos, cierra sesión e ingresa con tus credenciales.', 'info');
  };

  // ============================================================================
  // USER MANAGEMENT (PostgreSQL bcrypt hashed)
  // ============================================================================

  const createUser = async (payload) => {
    if (!sessionToken) return false;
    const defaultRolePerms = DEFAULT_ROLE_PERMISSIONS[payload.role] || DEFAULT_ROLE_PERMISSIONS.student;
    const isManagerRole = ['director', 'rector', 'coordinator', 'superadmin'].includes(payload.role);
    const assignedLevel = isManagerRole ? 'both' : (payload.level || selectedPortalLevel || 'prepa');

    const enrichedPayload = {
      ...payload,
      level: assignedLevel,
      scope: payload.scope || defaultRolePerms.scope,
      permissions: { ...defaultRolePerms, ...(payload.permissions || {}) },
      title: payload.title?.trim() || (
        payload.role === 'director' ? 'Director General Institucional' :
        payload.role === 'coordinator' ? 'Coordinador Académico' :
        payload.role === 'teacher' ? (assignedLevel === 'universidad' ? 'Catedrático Universitario' : 'Docente Titular Prepa') :
        (assignedLevel === 'universidad' ? 'Estudiante Universitario' : 'Estudiante de Bachillerato Virtual')
      ),
      avatar: payload.avatar || `https://images.unsplash.com/photo-${payload.role === 'student' ? '1539571696357-5a69c17a67c6' : '1573496359142-b8d87734a5a2'}?w=150&auto=format&fit=crop&q=80`,
      matricula: payload.matricula?.trim() || `${assignedLevel === 'universidad' ? 'UNI' : 'IPS'}-${(payload.role || 'est').substring(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`
    };

    const res = await sbCreateUser(sessionToken, enrichedPayload);
    if (!res?.success || !res.user) {
      showToast('Error al Crear Usuario', res?.message || 'No se pudo registrar el usuario.', 'error');
      return false;
    }

    setUsers(prev => [res.user, ...prev]);
    broadcastMutation('USER_CREATED', res.user);
    showToast('Usuario Creado', `${res.user.name} ha sido guardado en Supabase exitosamente.`);
    return res.user;
  };

  const updateUser = async (userId, updatedFields) => {
    if (!sessionToken) return false;
    const res = await sbUpdateUser(sessionToken, userId, updatedFields);
    if (!res?.success || !res.user) {
      showToast('Error al Actualizar', res?.message || 'No se pudo actualizar el usuario.', 'error');
      return false;
    }

    setUsers(prev => prev.map(u => (u.id === userId ? res.user : u)));
    broadcastMutation('USER_UPDATED', res.user);
    showToast('Usuario Actualizado', 'Los datos y permisos se guardaron en Supabase.');
    return true;
  };

  const deleteUser = async (userId) => {
    if (!sessionToken) return false;
    const res = await sbArchiveUser(sessionToken, userId);
    if (!res?.success) {
      showToast('Operación Bloqueada', res?.message || 'No se pudo dar de baja al usuario.', 'error');
      return false;
    }

    setUsers(prev => prev.filter(u => u.id !== userId));
    broadcastMutation('USER_DELETED', { id: userId });
    showToast('Usuario Archivado', 'El usuario ha sido desactivado y archivado en la base de datos.');
    return true;
  };

  const toggleUserStatus = async (userId) => {
    if (!sessionToken) return false;
    const res = await sbToggleUserStatus(sessionToken, userId);
    if (!res?.success) {
      showToast('Error', res?.message || 'No se pudo cambiar el estado.', 'error');
      return false;
    }

    setUsers(prev => prev.map(u => (u.id === userId ? { ...u, status: res.status } : u)));
    showToast('Estado Actualizado', `El usuario ahora está ${res.status === 'active' ? 'ACTIVO' : 'INACTIVO'}.`);
    return true;
  };

  // ============================================================================
  // CLASSROOMS, ACTIVITIES, MATERIALS & ATOMIC SUBMISSIONS
  // ============================================================================

  const createClassroom = async ({
    name, code, group, periodId, teacherId, rubricObjective, rubricTopics, enrolledStudentIds, level
  }) => {
    if (!sessionToken) return false;
    const teacher = users.find(u => u.id === teacherId);
    const period = PERIODS.find(p => p.id === periodId) || PERIODS[0];
    const classroomLevel = level || selectedPortalLevel || 'prepa';
    const isUniv = classroomLevel === 'universidad';
    const cleanCode = code ? code.trim() : (isUniv ? `UNIV-${Math.floor(100 + Math.random() * 900)}` : `IPS-${Math.floor(100 + Math.random() * 900)}`);
    const newId = `cls-${Date.now()}`;

    const newClassroom = hydrateClassroom({
      id: newId,
      code: cleanCode,
      name: name.trim(),
      level: classroomLevel,
      group: group || (isUniv ? 'UNIV-101-ONLINE' : 'PREPA-101-ONLINE'),
      periodId: period.id,
      periodName: period.name,
      teacherId: teacher?.id || '',
      teacherName: teacher?.name || 'Docente Pendiente de Asignación',
      virtualSession: {
        platform: isUniv ? 'Aula Virtual Universitaria' : 'Aula Virtual IPSUR',
        link: `https://meet.jit.si/${isUniv ? 'UNIV' : 'IPSUR'}_${cleanCode.replace(/[^a-zA-Z0-9]/g, '')}_Virtual`,
        meetingId: cleanCode,
        passcode: 'IPSUR2026',
        schedule: 'Lunes y Miércoles 18:00 - 19:30 hrs',
        status: 'live',
        channelName: `${isUniv ? 'UNIV' : 'IPSUR'}_${cleanCode.replace(/[^a-zA-Z0-9]/g, '')}_Virtual`,
        topic: `Clase Virtual en Vivo · ${name}`
      },
      criteriaConfigured: false,
      evaluationCriteria: { activities: 0, examProject: 0, attendance: 0, participation: 0 },
      rubric: {
        uploadedBy: `${currentUser.name} (${currentUser.title})`,
        uploadedAt: new Date().toISOString(),
        periodDuration: period.type,
        generalObjective: rubricObjective || 'Desarrollar competencias conforme al plan de estudios oficial.',
        competencies: ['Pensamiento crítico y dominio conceptual del plan de estudios.', 'Participación activa en el entorno virtual EDUCORE.'],
        topics: rubricTopics && rubricTopics.length > 0 ? rubricTopics : [
          { id: `top-${Date.now()}-1`, unit: 'Unidad I', title: 'Introducción y Fundamentos', weeks: 'Semanas 1 y 2', learningGoals: 'Conceptos clave.', keyReadings: 'Guía Didáctica.' },
          { id: `top-${Date.now()}-2`, unit: 'Unidad II', title: 'Desarrollo y Aplicaciones', weeks: 'Semanas 3 a 5', learningGoals: 'Casos prácticos.', keyReadings: 'Lecturas del módulo.' },
          { id: `top-${Date.now()}-3`, unit: 'Unidad III', title: 'Proyecto de Cierre', weeks: 'Semanas 6 a 8', learningGoals: 'Evaluación sumativa.', keyReadings: 'Rúbrica final.' }
        ],
        evaluationNote: 'El profesor asignará los porcentajes sumando exactamente 100%.'
      },
      enrolledStudentIds: enrolledStudentIds && enrolledStudentIds.length > 0 ? enrolledStudentIds : users.filter(u => u.role === 'student').map(s => s.id),
      materials: [],
      activities: [],
      submissions: [],
      studentAssessments: {}
    });

    const res = await sbUpsertClassroom(sessionToken, newClassroom);
    if (!res?.success) {
      showToast('Error al Crear Sala', res?.message || 'No se pudo crear la sala.', 'error');
      return false;
    }

    setClassrooms(prev => [newClassroom, ...prev]);
    broadcastMutation('CLASSROOM_CREATED', newClassroom);
    showToast('Sala Creada', `La sala "${name}" (${cleanCode}) se guardó en Supabase.`);
    return newClassroom;
  };

  const updateClassroom = async (classroomId, updatedFields) => {
    if (!sessionToken) return false;
    const existing = classrooms.find(c => c.id === classroomId);
    if (!existing) return false;

    let teacherName = existing.teacherName;
    if (updatedFields.teacherId && updatedFields.teacherId !== existing.teacherId) {
      const foundTeacher = users.find(u => u.id === updatedFields.teacherId);
      if (foundTeacher) teacherName = foundTeacher.name;
    }
    let periodName = existing.periodName;
    if (updatedFields.periodId && updatedFields.periodId !== existing.periodId) {
      const foundPeriod = PERIODS.find(p => p.id === updatedFields.periodId);
      if (foundPeriod) periodName = foundPeriod.name;
    }

    const updated = {
      ...existing,
      ...updatedFields,
      teacherName: updatedFields.teacherName || teacherName,
      periodName: updatedFields.periodName || periodName,
      updatedAt: new Date().toISOString()
    };

    const res = await sbUpsertClassroom(sessionToken, updated);
    if (!res?.success) {
      showToast('Error', res?.message || 'No se pudo actualizar la sala.', 'error');
      return false;
    }

    setClassrooms(prev => prev.map(c => (c.id === classroomId ? updated : c)));
    broadcastMutation('CLASSROOM_UPDATED', updated);
    showToast('Sala Actualizada', 'Información guardada en Supabase.');
    return true;
  };

  const deleteClassroom = async (classroomId) => {
    if (!sessionToken) return false;
    const targetClass = classrooms.find(c => c.id === classroomId);
    if (!targetClass) return false;

    const res = await sbArchiveClassroom(sessionToken, classroomId);
    if (!res?.success) {
      showToast('Acceso Denegado', res?.message || 'No se pudo eliminar la sala.', 'error');
      return false;
    }

    setClassrooms(prev => prev.filter(c => c.id !== classroomId));
    broadcastMutation('CLASSROOM_DELETED', { id: classroomId });
    if (activeClassroomId === classroomId) setActiveClassroomId(null);
    showToast('Sala Eliminada', `La sala "${targetClass.name}" fue archivada.`);
    return true;
  };

  const updateClassroomRubric = async (classroomId, updatedRubric) => {
    const existing = classrooms.find(c => c.id === classroomId);
    if (!existing) return;
    const rubric = {
      ...existing.rubric,
      ...updatedRubric,
      uploadedBy: `${currentUser.name} (${currentUser.title})`,
      uploadedAt: new Date().toISOString()
    };
    await updateClassroom(classroomId, { rubric });
  };

  const updateClassroomEnrollment = async (classroomId, studentIds) => {
    const ok = await updateClassroom(classroomId, { enrolledStudentIds: studentIds });
    if (ok) showToast('Matrícula Actualizada', `Se asignaron ${studentIds.length} estudiantes a la sala.`);
  };

  const setEvaluationCriteria = async (classroomId, criteriaValues) => {
    const validation = validateCriteria(criteriaValues);
    if (!validation.isValid) {
      showToast('Error en Criterios', validation.message, 'error');
      return false;
    }

    const criteriaObj = {
      activities: Number(criteriaValues.activities),
      examProject: Number(criteriaValues.examProject),
      attendance: Number(criteriaValues.attendance),
      participation: Number(criteriaValues.participation)
    };

    const ok = await updateClassroom(classroomId, {
      criteriaConfigured: true,
      criteria: criteriaObj,
      evaluationCriteria: criteriaObj
    });

    if (ok) {
      showToast('Ponderación Guardada', 'Los porcentajes suman 100%. Ya puedes asignar actividades.', 'success');
    }
    return ok;
  };

  const createActivity = async (classroomId, activityData) => {
    if (!sessionToken) return false;
    const targetClass = classrooms.find(c => c.id === classroomId);
    if (!targetClass) return false;
    if (!targetClass.criteriaConfigured) {
      showToast('Acceso Bloqueado', 'Configura primero los porcentajes de evaluación (100%).', 'error');
      return false;
    }

    const newActivity = {
      id: `act-${Date.now()}`,
      title: activityData.title,
      criterionId: activityData.unitId || targetClass.rubric?.topics?.[0]?.id || 'top-1',
      criterionName: activityData.unitTitle || targetClass.rubric?.topics?.[0]?.title || 'Tema del Periodo',
      unitId: activityData.unitId || targetClass.rubric?.topics?.[0]?.id || 'top-1',
      unitTitle: activityData.unitTitle || targetClass.rubric?.topics?.[0]?.title || 'Tema del Periodo',
      description: activityData.description,
      maxScore: 100,
      dueDate: activityData.dueDate,
      createdAt: new Date().toISOString()
    };

    const res = await sbCreateClassroomActivity(sessionToken, classroomId, newActivity);
    if (!res?.success) {
      showToast('Error', res?.message || 'No se pudo publicar la actividad.', 'error');
      return false;
    }

    setClassrooms(prev => prev.map(cls => cls.id === classroomId ? { ...cls, activities: [newActivity, ...cls.activities] } : cls));
    showToast('Actividad Publicada', `"${activityData.title}" está disponible para los estudiantes.`);
    return true;
  };

  const addMaterial = async (classroomId, materialData) => {
    if (!sessionToken) return false;
    const newMaterial = {
      id: `mat-${Date.now()}`,
      title: materialData.title,
      description: materialData.description || '',
      type: materialData.type || 'pdf',
      url: materialData.url || materialData.fileUrl || '',
      fileUrl: materialData.fileUrl || materialData.url || '',
      storagePath: materialData.storagePath || '',
      fileName: materialData.fileName || 'Material_IPSUR.pdf',
      fileSize: Number(materialData.fileSize) || 0,
      uploadedAt: new Date().toISOString(),
      author: currentUser.name
    };

    const res = await sbAddClassroomMaterial(sessionToken, classroomId, newMaterial);
    if (!res?.success) {
      showToast('Error', res?.message || 'No se pudo publicar el material.', 'error');
      return false;
    }

    setClassrooms(prev => prev.map(cls => cls.id === classroomId ? { ...cls, materials: [newMaterial, ...cls.materials] } : cls));
    showToast('Material Publicado', `El recurso "${materialData.title}" se guardó en la nube.`);
    return true;
  };

  // Atomic Row-Level Student Submission (Zero Conflict with 200+ Simultaneous Students!)
  const submitActivity = async (classroomId, activityId, { notes, fileName, fileUrl, storagePath, fileSize, mimeType }) => {
    if (!sessionToken) return false;
    const targetClass = classrooms.find(c => c.id === classroomId);
    const activity = targetClass?.activities?.find(a => a.id === activityId);
    if (activity && getDeadlineStatus(activity.dueDate).isClosed) {
      showToast('Apartado Cerrado', 'La fecha y hora límite de entrega ha expirado.', 'error');
      return false;
    }

    const res = await sbSubmitActivity(sessionToken, classroomId, activityId, {
      notes: notes || '',
      fileName: fileName || '',
      fileUrl: fileUrl || '',
      storagePath: storagePath || '',
      fileSize: fileSize || 0,
      mimeType: mimeType || ''
    });

    if (!res?.success) {
      showToast('Error al Entregar', res?.message || 'No se pudo registrar tu entrega.', 'error');
      return false;
    }

    const newSubmission = {
      id: `sub-${Date.now()}`,
      activityId,
      studentId: currentUser.id,
      studentName: currentUser.name,
      submittedAt: new Date().toISOString(),
      fileName: fileName || '',
      fileUrl: fileUrl || '',
      storagePath: storagePath || '',
      fileSize: fileSize || 0,
      mimeType: mimeType || '',
      notes: notes || '',
      grade: null,
      feedback: null,
      gradedAt: null,
      gradedBy: null
    };

    setClassrooms(prev => prev.map(cls => {
      if (cls.id !== classroomId) return cls;
      const idx = cls.submissions.findIndex(s => s.activityId === activityId && s.studentId === currentUser.id);
      const nextSubs = [...cls.submissions];
      if (idx >= 0) nextSubs[idx] = { ...nextSubs[idx], ...newSubmission, id: nextSubs[idx].id };
      else nextSubs.push(newSubmission);
      return { ...cls, submissions: nextSubs };
    }));

    showToast('Actividad Entregada', 'Tu archivo se subió y registró de forma segura en Supabase.');
    return true;
  };

  const gradeSubmission = async (classroomId, submissionId, gradeValue, feedbackText) => {
    if (!sessionToken) return false;
    const numGrade = Number(gradeValue);
    if (isNaN(numGrade) || numGrade < 0 || numGrade > 100) {
      showToast('Calificación Inválida', 'Debe ser un valor numérico entre 0 y 100.', 'error');
      return false;
    }

    const targetClass = classrooms.find(c => c.id === classroomId);
    const targetSub = targetClass?.submissions?.find(s => s.id === submissionId);
    if (!targetSub) return false;

    const res = await sbGradeSubmission(
      sessionToken,
      classroomId,
      targetSub.activityId,
      targetSub.studentId,
      numGrade,
      feedbackText || 'Revisado y calificado conforme a la rúbrica.'
    );

    if (!res?.success) {
      showToast('Error al Calificar', res?.message || 'No se pudo guardar la calificación.', 'error');
      return false;
    }

    setClassrooms(prev => prev.map(cls => {
      if (cls.id !== classroomId) return cls;
      return {
        ...cls,
        submissions: cls.submissions.map(sub => sub.id !== submissionId ? sub : {
          ...sub,
          grade: numGrade,
          feedback: feedbackText || 'Revisado y calificado conforme a la rúbrica.',
          gradedAt: new Date().toISOString(),
          gradedBy: currentUser.name
        })
      };
    }));

    showToast('Calificación Guardada', `Se asignó ${numGrade}/100 correctamente en Supabase.`);
    return true;
  };

  const updateStudentAssessment = async (classroomId, studentId, assessmentData) => {
    if (!sessionToken) return false;
    const res = await sbUpdateStudentAssessment(sessionToken, classroomId, studentId, assessmentData);
    if (!res?.success) {
      showToast('Error', res?.message || 'No se pudo guardar la evaluación.', 'error');
      return false;
    }

    setClassrooms(prev => prev.map(cls => {
      if (cls.id !== classroomId) return cls;
      return {
        ...cls,
        studentAssessments: {
          ...(cls.studentAssessments || {}),
          [studentId]: { ...(cls.studentAssessments?.[studentId] || {}), ...assessmentData }
        }
      };
    }));
    showToast('Evaluación Guardada', 'Asistencia y participación actualizadas.');
    return true;
  };

  const updateVirtualSession = async (classroomId, sessionData) => {
    const existing = classrooms.find(c => c.id === classroomId);
    if (!existing) return false;
    return updateClassroom(classroomId, {
      virtualSession: { ...(existing.virtualSession || {}), ...sessionData }
    });
  };

  // ============================================================================
  // PUBLIC PREREGISTRATIONS (Supabase PostgreSQL + Cloud Storage)
  // ============================================================================

  const addPreregistration = async (newVoucher) => {
    const res = await sbCreatePreregistration(newVoucher);
    const hydrated = hydratePreregistration(newVoucher);
    setPreregistrations(prev => [hydrated, ...(prev || [])]);
    return res?.success !== false;
  };

  const updatePreregistration = async (folio, updatedFields) => {
    if (!sessionToken) return false;
    const res = await sbUpdatePreregistration(sessionToken, folio, updatedFields);
    if (!res?.success) {
      showToast('Error', res?.message || 'No se pudo actualizar la solicitud.', 'error');
      return false;
    }
    setPreregistrations(prev => prev.map(p => (p.folio === folio ? { ...p, ...updatedFields } : p)));
    return true;
  };

  const updatePreregistrationDocStatus = async (folio, docId, status) => {
    const target = preregistrations.find(p => p.folio === folio);
    if (!target) return false;
    const nextDocs = (target.uploadedDocs || []).map(d => (d.docId === docId ? { ...d, status } : d));
    const ok = await updatePreregistration(folio, { documents: nextDocs, uploadedDocs: nextDocs });
    if (ok) showToast('Documento Actualizado', `Estado cambiado a "${status}".`, 'success');
    return ok;
  };

  const enrollApplicantToUser = async (folio) => {
    const applicant = preregistrations.find(p => p.folio === folio);
    if (!applicant) return null;

    const cleanName = applicant.formData?.studentName || 'Nuevo Alumno';
    const emailSlug = cleanName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '.').replace(/\.+/g, '.').slice(0, 24);
    const email = applicant.formData?.studentEmail?.trim() || `${emailSlug}.${Math.floor(10 + Math.random() * 89)}@ipsur.edu.mx`;
    const isUniv = applicant.level === 'universidad';
    const matricula = `${isUniv ? 'IUPS' : 'IPS'}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const defaultPw = 'Ipsur2026*';

    const created = await createUser({
      name: cleanName,
      email,
      password: defaultPw,
      role: 'student',
      level: applicant.level,
      matricula,
      specialty: applicant.formData?.program || '',
      phone: applicant.formData?.studentPhone || ''
    });

    if (created) {
      await updatePreregistration(folio, { status: 'Inscrito', enrolledUserId: created.id });
      showToast('Alumno Inscrito Oficialmente', `Matrícula: ${matricula} · Contraseña temporal: ${defaultPw}`, 'success');
      return { ...created, tempPassword: defaultPw };
    }
    return null;
  };

  const lookupPreregistrationByFolio = async (folio) => {
    if (!sessionToken) return { success: false, message: 'Sesión no válida.' };
    return sbLookupPreregistration(sessionToken, folio, selectedPortalLevel);
  };

  // ============================================================================
  // PAYMENTS, PROCEDURES & ACTIVITY FEED
  // ============================================================================

  const addPayment = async (paymentData) => {
    if (!sessionToken) return false;
    const payload = { ...paymentData, level: paymentData.level || selectedPortalLevel };
    const res = await sbAddPayment(sessionToken, payload);
    if (!res?.success) return false;
    const item = { ...payload, id: res.id, createdAt: new Date().toISOString() };
    setPayments(prev => [item, ...prev]);
    showToast('Pago Registrado', 'Comprobante guardado en Supabase.');
    return item;
  };

  const updateProcedureStatus = async (procedureId, newStatus, extra = {}) => {
    if (!sessionToken) return false;
    const existing = procedures.find(p => p.id === procedureId) || { id: procedureId, level: selectedPortalLevel };
    const payload = { ...existing, ...extra, status: newStatus };
    const res = await sbUpsertProcedure(sessionToken, payload);
    if (!res?.success) return false;
    setProcedures(prev => {
      const exists = prev.some(p => p.id === res.id);
      if (exists) return prev.map(p => (p.id === res.id ? { ...p, ...payload } : p));
      return [{ ...payload, id: res.id, createdAt: new Date().toISOString() }, ...prev];
    });
    showToast('Trámite Actualizado', `Estado actualizado a "${newStatus}".`);
    return true;
  };

  const addActivity = (item) => {
    setActivities(prev => [{ id: `act-${Date.now()}`, createdAt: new Date().toISOString(), ...item }, ...(prev || [])].slice(0, 60));
  };

  const syncP2PManually = async () => {
    return refreshPortalData(sessionToken, selectedPortalLevel);
  };

  // Visibility & Portal-Scoped Filters
  const visibleUsers = isSuperAdmin
    ? users
    : users.filter(u => !u.hidden && !u.isSuperAdmin && u.role !== 'superadmin');

  const portalUsers = users.length > 0 ? users : USERS.filter(u => {
    const isMgr = u.isSuperAdmin || ['superadmin', 'rector', 'director', 'coordinator'].includes(u.role) || u.level === 'both';
    return isMgr || u.level === selectedPortalLevel;
  });

  const portalClassrooms = classrooms.filter(c => (c.level || 'prepa') === selectedPortalLevel);
  const portalPreregistrations = preregistrations.filter(p => (p.level || 'prepa') === selectedPortalLevel);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        currentUserId,
        sessionToken,
        isLoadingCloud,
        refreshPortalData,
        users: visibleUsers,
        portalUsers,
        allUsers: users,
        isSuperAdmin,
        periods: PERIODS,
        institutionalInfo: INSTITUTIONAL_INFO,
        currentPortalInfo,
        canAccessBothPortals,
        switchPortalScope,
        classrooms: portalClassrooms,
        allClassrooms: classrooms,
        activeClassroomId,
        setActiveClassroomId,
        notification,
        clearNotification,
        loginModalOpen,
        setLoginModalOpen,
        userManagerModalOpen,
        setUserManagerModalOpen,
        login,
        logout,
        switchUser,
        createUser,
        updateUser,
        deleteUser,
        toggleUserStatus,
        createClassroom,
        updateClassroom,
        deleteClassroom,
        updateClassroomRubric,
        updateClassroomEnrollment,
        setEvaluationCriteria,
        createActivity,
        addMaterial,
        submitActivity,
        gradeSubmission,
        updateStudentAssessment,
        updateVirtualSession,
        showToast,
        activities,
        addActivity,
        notificationsList,
        procedures,
        updateProcedureStatus,
        payments,
        addPayment,
        preregistrations: portalPreregistrations,
        allPreregistrations: preregistrations,
        addPreregistration,
        updatePreregistration,
        updatePreregistrationDocStatus,
        enrollApplicantToUser,
        lookupPreregistrationByFolio,
        preinscriptionsModalOpen,
        setPreinscriptionsModalOpen,
        selectedFolioForReview,
        setSelectedFolioForReview,
        academicStats: ACADEMIC_STATS,
        p2pModalOpen,
        setP2PModalOpen,
        p2pPeersCount,
        p2pSelfId,
        syncP2PManually,
        msnAlerts,
        dismissMsnAlert,
        pwaModalOpen,
        setPwaModalOpen,
        deferredPrompt,
        isPwaInstalled,
        installPwa,
        currentView,
        setCurrentView,
        selectedPortalLevel,
        setSelectedPortalLevel,
        goToLanding,
        goToPortalSelector,
        goToPortalApp,
        legalModalState,
        setLegalModalState,
        openLegalModal,
        closeLegalModal,
        legalAcceptances,
        hasAcceptedCurrentLegal,
        acceptLegalDocuments
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
