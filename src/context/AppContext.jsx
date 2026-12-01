import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { 
  USERS, 
  INITIAL_CLASSROOMS, 
  PERIODS, 
  INSTITUTIONAL_INFO, 
  PORTAL_CONFIG,
  DEFAULT_ROLE_PERMISSIONS,
  SAMPLE_ACTIVITIES,
  SAMPLE_NOTIFICATIONS,
  SAMPLE_PROCEDURES,
  SAMPLE_PAYMENTS,
  ACADEMIC_STATS
} from '../data/initialData';
import { INITIAL_PREREGISTRATIONS } from '../data/initialPreregistrations';
import { LEGAL_VERSION } from '../data/legalDocumentsData';
import { validateCriteria } from '../utils/calculations';
import { getDeadlineStatus } from '../utils/dateFormatter';
import { 
  initP2PMesh,
  broadcastMutation,
  mergeEntities,
  mergeClassrooms,
  triggerManualSync,
  getPeerId
} from '../services/p2pSync';
import { playMsnNotificationSound } from '../utils/soundEffects';
import {
  uploadAllLocalDataToCloud,
  subscribeToCloudData,
  syncClassroomToCloud,
  deleteClassroomFromCloud,
  syncUserToCloud,
  deleteUserFromCloud,
  syncItemToCloud,
  recordUserLogin,
  subscribeToLoginEvents,
  DB_PATHS
} from '../services/firebaseSync';

const AppContext = createContext();

const STORAGE_KEY_CLASSROOMS = 'ipsur_educore_classrooms_v3';
const STORAGE_KEY_USERS = 'ipsur_educore_users_v3';
const STORAGE_KEY_USER = 'ipsur_educore_current_user_v3';
const STORAGE_KEY_LEGAL_ACCEPTANCES = 'ipsur_educore_legal_acceptances_v1';

export function AppProvider({ children }) {
  // Purge legacy demo keys and previous sample data
  useEffect(() => {
    try {
      localStorage.removeItem('ipsur_educore_classrooms_v1');
      localStorage.removeItem('ipsur_educore_current_user_v1');
      localStorage.removeItem('ipsur_educore_classrooms_v2');
      localStorage.removeItem('ipsur_educore_users_v2');
      localStorage.removeItem('ipsur_educore_current_user_v2');
      localStorage.removeItem('ipsur_activities_v1');
      localStorage.removeItem('ipsur_notifications_v1');
      localStorage.removeItem('ipsur_procedures_v1');
      localStorage.removeItem('ipsur_payments_v1');
    } catch (e) {
      // Ignore
    }
  }, []);

  // Load and manage users in state with localStorage persistence
  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Normalize existing users with proper scopes and permissions
          const normalized = parsed.map(u => {
            const isManagerUser = Boolean(
              u.id === 'usr-superadmin' || 
              u.isSuperAdmin || 
              u.role === 'superadmin' || 
              u.role === 'rector' || 
              u.role === 'director' || 
              u.role === 'coordinator'
            );

            if (u.id === 'usr-superadmin' || u.isSuperAdmin || u.role === 'superadmin') {
              return {
                ...u,
                id: 'usr-superadmin',
                name: USERS[0].name,
                email: 'superadmin@ipsur.edu.mx',
                password: 'ipsurSuperAdmin2026*',
                matricula: 'IPS-RECT-001',
                title: USERS[0].title,
                avatar: USERS[0].avatar,
                role: 'superadmin',
                isSuperAdmin: true,
                level: 'both',
                hidden: true,
                status: 'active',
                scope: 'global',
                permissions: {
                  ...DEFAULT_ROLE_PERMISSIONS.superadmin,
                  ...(u.permissions || {})
                }
              };
            }
            return {
              ...u,
              level: isManagerUser ? 'both' : (u.level || 'prepa'),
              scope: u.scope || DEFAULT_ROLE_PERMISSIONS[u.role]?.scope || 'assigned',
              permissions: {
                ...(DEFAULT_ROLE_PERMISSIONS[u.role] || DEFAULT_ROLE_PERMISSIONS.student),
                ...(u.permissions || {})
              }
            };
          });

          // Guarantee that superadmin and all institutional base accounts exist
          const existingIds = new Set(normalized.map(u => u.id));
          const missingSeeds = USERS.filter(su => !existingIds.has(su.id));
          return [...normalized, ...missingSeeds];
        }
      }
    } catch (e) {
      console.error('Error loading users from localStorage', e);
    }
    return USERS;
  });

  // Current authenticated user ID (Session ONLY: Clears automatically when tab or browser is closed)
  const [currentUserId, setCurrentUserId] = useState(() => {
    try {
      return sessionStorage.getItem('ipsur_educore_session_user') || null;
    } catch (e) {
      return null;
    }
  });

  // Load classrooms with localStorage fallback
  const [classrooms, setClassrooms] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CLASSROOMS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map(c => ({
            ...c,
            materials: Array.isArray(c.materials) ? c.materials : [],
            activities: Array.isArray(c.activities) ? c.activities : [],
            submissions: Array.isArray(c.submissions) ? c.submissions : []
          }));
        }
      }
    } catch (e) {
      console.error('Error loading classrooms from localStorage', e);
    }
    return INITIAL_CLASSROOMS;
  });

  const [activeClassroomId, setActiveClassroomId] = useState(null);
  const [notification, setNotification] = useState(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [userManagerModalOpen, setUserManagerModalOpen] = useState(false);
  const [p2pModalOpen, setP2PModalOpen] = useState(false);
  const [p2pPeersCount, setP2PPeersCount] = useState(0);
  const [p2pSelfId, setP2PSelfId] = useState('');

  // Legal Documents Viewer Modal & First-Time User Acceptance Registry
  const [legalModalState, setLegalModalState] = useState({
    isOpen: false,
    activeTab: 'privacy' // 'privacy' | 'use' | 'service'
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
    } catch {
      // Ignore storage errors
    }
  }, [legalAcceptances]);

  const openLegalModal = (tab = 'privacy') => {
    setLegalModalState({ isOpen: true, activeTab: tab });
  };

  const closeLegalModal = () => {
    setLegalModalState(prev => ({ ...prev, isOpen: false }));
  };

  const hasAcceptedCurrentLegal = (userObj) => {
    if (!userObj) return false;
    const direct = userObj.legalAcceptance;
    const stored = legalAcceptances[userObj.id];
    const record = direct?.accepted ? direct : stored;
    return Boolean(record && record.accepted === true && record.version === LEGAL_VERSION);
  };

  // Progressive Web App (PWA) Install Management for Android, iOS & Desktop
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isPwaInstalled, setIsPwaInstalled] = useState(false);
  const [pwaModalOpen, setPwaModalOpen] = useState(false);

  useEffect(() => {
    // Check if app is running in standalone mode (installed PWA)
    const isStandalone = 
      (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      (typeof window !== 'undefined' && window.navigator && window.navigator.standalone === true);
    setIsPwaInstalled(Boolean(isStandalone));

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsPwaInstalled(true);
      setDeferredPrompt(null);
      setPwaModalOpen(false);
      showToast('¡App Instalada!', 'IPSUR EDUCORE se instaló exitosamente en tu dispositivo.', 'success');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const installPwa = () => {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult) => {
          if (choiceResult && choiceResult.outcome === 'accepted') {
            setIsPwaInstalled(true);
            setDeferredPrompt(null);
          }
        }).catch(() => {
          setPwaModalOpen(true);
        });
      } catch (e) {
        setPwaModalOpen(true);
      }
    } else {
      setPwaModalOpen(true);
    }
  };

  // MSN Messenger Style Real-Time Login Alerts State
  const [msnAlerts, setMsnAlerts] = useState([]);

  const dismissMsnAlert = (id) => {
    setMsnAlerts(prev => prev.filter(a => a.id !== id));
  };

  // View Navigation: 'landing' (Página Principal Informativa) | 'portal-select' (Selector Prepa / Universidad) | 'portal-app' (Campus Virtual EDUCORE)
  const [currentView, setCurrentView] = useState(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash || '';
      if (hash.includes('portal')) return 'portal-select';
    }
    return 'landing';
  });

  // Selected educational level for portal: 'prepa' | 'universidad'
  const [selectedPortalLevel, setSelectedPortalLevel] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('ipsur_selected_portal_level') || 'prepa';
    }
    return 'prepa';
  });

  const goToLanding = (targetSectionId = null) => {
    setCurrentView('landing');
    if (typeof window !== 'undefined') {
      if (targetSectionId) {
        window.location.hash = targetSectionId;
        setTimeout(() => {
          const el = document.getElementById(targetSectionId.replace('#', ''));
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        window.history.pushState(null, '', window.location.pathname);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const goToPortalSelector = () => {
    if (currentUserId && currentUser) {
      setCurrentView('portal-app');
      if (typeof window !== 'undefined') window.location.hash = 'portal';
      return;
    }
    setCurrentView('portal-select');
    if (typeof window !== 'undefined') {
      window.location.hash = 'portal';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToPortalApp = (level = 'prepa') => {
    setSelectedPortalLevel(level);
    try {
      localStorage.setItem('ipsur_selected_portal_level', level);
    } catch {}
    setCurrentView('portal-app');
    if (typeof window !== 'undefined') {
      window.location.hash = `portal-${level}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Keep fresh references for async listeners (Firebase RTDB & P2P)
  const currentUserIdRef = useRef(currentUserId);
  useEffect(() => {
    currentUserIdRef.current = currentUserId;
  }, [currentUserId]);

  const usersRef = useRef(users);
  useEffect(() => {
    usersRef.current = users;
  }, [users]);

  // Central incoming login event dispatcher
  const handleIncomingLoginEvent = (event) => {
    if (!event || !event.userId) return;

    // Do not notify about self
    if (event.userId === currentUserIdRef.current) return;

    // Determine current user
    const loggedInUser = usersRef.current.find(u => u.id === currentUserIdRef.current);
    if (!loggedInUser) return;

    // Allowed notification recipients: Super Admin, Rector, Director, Coordinator, Teacher
    const isAllowedRecipient = 
      loggedInUser.isSuperAdmin || 
      loggedInUser.role === 'superadmin' || 
      ['rector', 'director', 'coordinator', 'teacher'].includes(loggedInUser.role);

    if (!isAllowedRecipient) return;

    // Play synthesized MSN Messenger sound
    playMsnNotificationSound();

    // Show floating MSN toast notification
    setMsnAlerts(prev => {
      if (prev.some(a => a.id === event.id)) return prev;
      return [event, ...prev.slice(0, 2)];
    });

    // Also register in system notifications list (accessible via top bell icon)
    const notifItem = {
      id: `notif-msn-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      title: `¡${event.userName} acaba de conectarse!`,
      message: `${event.userTitle || 'Usuario'} inició sesión desde ${event.device || 'dispositivo'}.`,
      time: 'Hace un momento',
      read: false,
      type: 'connection'
    };
    setNotificationsList(prev => [notifItem, ...(prev || [])]);
  };

  // IPSUR EDUCORE live services datasets (Zero demo data)
  const [activities, setActivities] = useState(() => {
    try {
      const saved = localStorage.getItem('ipsur_educore_activities_clean');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [notificationsList, setNotificationsList] = useState(() => {
    try {
      const saved = localStorage.getItem('ipsur_educore_notifications_clean');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [procedures, setProcedures] = useState(() => {
    try {
      const saved = localStorage.getItem('ipsur_educore_procedures_clean');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [payments, setPayments] = useState(() => {
    try {
      const saved = localStorage.getItem('ipsur_educore_payments_clean');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Pre-registrations repository (Landing applicants tracked by Coordinator, Director & Rector)
  const [preregistrations, setPreregistrations] = useState(() => {
    try {
      const saved = localStorage.getItem('ipsur_preregistrations');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return INITIAL_PREREGISTRATIONS;
    } catch {
      return INITIAL_PREREGISTRATIONS;
    }
  });

  const [preinscriptionsModalOpen, setPreinscriptionsModalOpen] = useState(false);
  const [selectedFolioForReview, setSelectedFolioForReview] = useState(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('ipsur_educore_activities_clean', JSON.stringify(activities));
      localStorage.setItem('ipsur_educore_notifications_clean', JSON.stringify(notificationsList));
      localStorage.setItem('ipsur_educore_procedures_clean', JSON.stringify(procedures));
      localStorage.setItem('ipsur_educore_payments_clean', JSON.stringify(payments));
      localStorage.setItem('ipsur_preregistrations', JSON.stringify(preregistrations));
    } catch (e) {
      // Ignore
    }
  }, [activities, notificationsList, procedures, payments, preregistrations]);

  const addPreregistration = (newVoucher) => {
    setPreregistrations(prev => [newVoucher, ...(prev || [])]);
    const notifItem = {
      id: `notif-prereg-${Date.now()}`,
      title: `Nueva Solicitud: ${newVoucher.formData.studentName}`,
      message: `Folio ${newVoucher.folio} · ${newVoucher.levelTitle} (${newVoucher.formData.program})`,
      time: 'Hace un momento',
      read: false,
      type: 'preregistration'
    };
    setNotificationsList(prev => [notifItem, ...(prev || [])]);
    addActivity({
      type: 'enrollment',
      title: 'Prerregistro recibido',
      subtitle: `${newVoucher.formData.studentName} · ${newVoucher.folio}`,
      badge: newVoucher.level === 'prepa' ? 'Prepa IPSUR' : 'IUPS Universidad',
      color: newVoucher.level === 'prepa' ? 'pink' : 'sky'
    });
  };

  const updatePreregistration = (folio, updates) => {
    setPreregistrations(prev => prev.map(p => {
      if (p.folio === folio) {
        return { ...p, ...updates };
      }
      return p;
    }));
  };

  const updatePreregistrationDocStatus = (folio, docId, newStatus) => {
    setPreregistrations(prev => prev.map(p => {
      if (p.folio === folio) {
        const updatedDocs = (p.uploadedDocs || []).map(d => {
          if (d.docId === docId) {
            return { ...d, status: newStatus };
          }
          return d;
        });
        return { ...p, uploadedDocs: updatedDocs };
      }
      return p;
    }));
  };

  const enrollApplicantToUser = (folio) => {
    const applicant = preregistrations.find(p => p.folio === folio);
    if (!applicant) {
      showToast('Error', 'No se encontró la solicitud con ese folio.', 'error');
      return null;
    }

    // Generate official student matricula and credentials
    const year = new Date().getFullYear();
    const randomMat = Math.floor(100 + Math.random() * 900);
    const prefix = applicant.level === 'prepa' ? 'IPS' : 'IUPS';
    const matricula = `${prefix}-${year}-${randomMat}`;
    const cleanFirstName = applicant.formData.studentName.split(' ')[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const cleanLastName = (applicant.formData.studentName.split(' ')[1] || 'alumno').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const generatedEmail = `${cleanFirstName}.${cleanLastName}@ipsur.edu.mx`;
    const defaultPassword = `${applicant.level === 'prepa' ? 'ipsur' : 'iups'}Alumno2026*`;

    const newStudentUser = {
      id: `usr-student-${Date.now()}`,
      name: applicant.formData.studentName,
      email: generatedEmail,
      password: defaultPassword,
      role: 'student',
      isSuperAdmin: false,
      level: applicant.level, // 'prepa' | 'universidad'
      hidden: false,
      title: `Estudiante (${applicant.formData.program})`,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      matricula,
      phone: applicant.formData.studentPhone,
      curp: applicant.formData.curp,
      tutor: applicant.formData.tutorName || null,
      tutorPhone: applicant.formData.tutorPhone || null,
      address: applicant.formData.street ? `${applicant.formData.street}, ${applicant.formData.city}` : null,
      program: applicant.formData.program,
      modality: applicant.formData.modality,
      folio: applicant.folio,
      status: 'active',
      createdAt: new Date().toISOString(),
      permissions: {
        canViewBoletas: true,
        canSubmitTasks: true
      }
    };

    // Add student to official users list
    setUsers(prev => [newStudentUser, ...prev]);
    syncUserToCloud(newStudentUser);

    // Update preregistration record
    updatePreregistration(folio, {
      status: 'Inscrito',
      enrolledStudentId: newStudentUser.id,
      assignedMatricula: matricula,
      enrolledAt: new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' })
    });

    addActivity({
      type: 'enrollment',
      title: 'Alumno inscrito formalmente',
      subtitle: `${applicant.formData.studentName} · Matrícula: ${matricula}`,
      badge: 'Control Escolar',
      color: 'emerald'
    });

    showToast(
      '¡Alumno Inscrito con Éxito!',
      `Se generó la matrícula oficial ${matricula} para ${applicant.formData.studentName}.`,
      'success'
    );

    return newStudentUser;
  };

  const addActivity = (act) => {
    const newAct = { id: `act-${Date.now()}`, time: 'Hoy, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' h', ...act };
    setActivities(prev => [newAct, ...prev]);
    broadcastMutation('ACTIVITY_ADDED', newAct);
    syncItemToCloud(DB_PATHS.ACTIVITIES, newAct);
  };

  const addPayment = (payment) => {
    const newPay = { id: `pay-${Date.now()}`, date: 'Hoy, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' h', status: 'Completado', ...payment };
    setPayments(prev => [newPay, ...prev]);
    broadcastMutation('PAYMENT_ADDED', newPay);
    syncItemToCloud(DB_PATHS.PAYMENTS, newPay);
    addActivity({
      type: 'payment',
      title: 'Pago recibido',
      subtitle: `${payment.concept || 'Colegiatura'} · ${payment.student || 'Alumno'}`,
      badge: 'Contabilidad',
      color: 'emerald'
    });
    showToast('Pago Registrado', 'El pago fue procesado y registrado con éxito en contabilidad.', 'success');
  };

  const updateProcedureStatus = (procId, newStatus) => {
    setProcedures(prev => prev.map(p => {
      if (p.id !== procId) return p;
      const updated = { ...p, status: newStatus };
      broadcastMutation('PROCEDURE_UPDATED', updated);
      syncItemToCloud(DB_PATHS.PROCEDURES, updated);
      return updated;
    }));
    showToast('Trámite Actualizado', `El estado del trámite cambió a: ${newStatus}`, 'info');
  };

  const toastTimerRef = useRef(null);

  const clearNotification = () => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setNotification(null);
  };

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
    } catch (e) {
      console.error('Error saving users to localStorage', e);
    }
  }, [users]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CLASSROOMS, JSON.stringify(classrooms));
    } catch (e) {
      console.error('Error saving classrooms to localStorage', e);
    }
  }, [classrooms]);

  useEffect(() => {
    try {
      localStorage.removeItem(STORAGE_KEY_USER);
      localStorage.removeItem('ipsur_educore_current_user_v1');
      if (currentUserId) {
        sessionStorage.setItem('ipsur_educore_session_user', currentUserId);
      } else {
        sessionStorage.removeItem('ipsur_educore_session_user');
      }
    } catch (e) {
      // Ignore
    }
  }, [currentUserId]);

  // Announce connection if already authenticated on initial page load
  const announcedInitialRef = useRef(false);
  useEffect(() => {
    if (currentUserId && !announcedInitialRef.current && users && users.length > 0) {
      const activeUser = users.find(u => u.id === currentUserId);
      if (activeUser) {
        announcedInitialRef.current = true;
        recordUserLogin(activeUser).then(loginEvent => {
          if (loginEvent) {
            broadcastMutation('USER_LOGGED_IN', loginEvent);
          }
        });
      }
    }
  }, [currentUserId, users]);

  // Real-time Decentralized P2P Mesh Sync between devices (PC <-> Phone <-> Tablet)
  useEffect(() => {
    initP2PMesh({
      getCurrentState: () => ({
        users,
        classrooms,
        activities,
        notificationsList,
        procedures,
        payments
      }),
      onMergeState: (payload, senderId, isMutation = false) => {
        if (!payload) return;

        if (isMutation) {
          const { type, data } = payload;
          if (type === 'USER_CREATED' || type === 'USER_UPDATED') {
            setUsers(prev => mergeEntities(prev, [data]));
          } else if (type === 'USER_DELETED') {
            setUsers(prev => prev.filter(u => u.id !== data.id));
          } else if (type === 'CLASSROOM_CREATED' || type === 'CLASSROOM_UPDATED') {
            setClassrooms(prev => mergeClassrooms(prev, [data]));
          } else if (type === 'CLASSROOM_DELETED') {
            setClassrooms(prev => prev.filter(c => c.id !== data.id));
          } else if (type === 'PAYMENT_ADDED') {
            setPayments(prev => mergeEntities(prev, [data]));
          } else if (type === 'ACTIVITY_ADDED') {
            setActivities(prev => mergeEntities(prev, [data]));
          } else if (type === 'PROCEDURE_UPDATED') {
            setProcedures(prev => mergeEntities(prev, [data]));
          } else if (type === 'USER_LOGGED_IN' && data) {
            handleIncomingLoginEvent(data);
          }
        } else {
          // Full gossip synchronization with connected peer
          if (Array.isArray(payload.users) && payload.users.length > 0) {
            setUsers(prev => mergeEntities(prev, payload.users));
          }
          if (Array.isArray(payload.classrooms) && payload.classrooms.length > 0) {
            setClassrooms(prev => mergeClassrooms(prev, payload.classrooms));
          }
          if (Array.isArray(payload.activities) && payload.activities.length > 0) {
            setActivities(prev => mergeEntities(prev, payload.activities));
          }
          if (Array.isArray(payload.payments) && payload.payments.length > 0) {
            setPayments(prev => mergeEntities(prev, payload.payments));
          }
          if (Array.isArray(payload.procedures) && payload.procedures.length > 0) {
            setProcedures(prev => mergeEntities(prev, payload.procedures));
          }
          if (Array.isArray(payload.notificationsList) && payload.notificationsList.length > 0) {
            setNotificationsList(prev => mergeEntities(prev, payload.notificationsList));
          }
        }
      },
      onPeersChange: (count) => {
        setP2PPeersCount(count);
        setP2PSelfId(getPeerId());
      }
    });

    setP2PSelfId(getPeerId());
  }, []);

  // Real-time Cloud Synchronization (Firebase Realtime Database)
  // Ensures instant cross-network sync between Laptop (Wi-Fi) and Phone (4G/5G Cellular)
  // and keeps data accessible even if one device is powered off
  useEffect(() => {
    // 1. Initial check & upload of existing local data to cloud
    uploadAllLocalDataToCloud({
      users,
      classrooms,
      activities,
      notificationsList,
      procedures,
      payments
    });

    // 2. Subscribe to realtime stream from cloud
    const unsubscribe = subscribeToCloudData((cloudData) => {
      if (!cloudData) return;
      if (Array.isArray(cloudData.users) && cloudData.users.length > 0) {
        let localLegalMap = {};
        try {
          localLegalMap = JSON.parse(localStorage.getItem(STORAGE_KEY_LEGAL_ACCEPTANCES) || '{}');
        } catch {}
        setUsers(cloudData.users.map(cu => ({
          ...cu,
          legalAcceptance: cu.legalAcceptance || localLegalMap[cu.id] || null
        })));
      }
      if (Array.isArray(cloudData.classrooms) && cloudData.classrooms.length > 0) {
        setClassrooms(cloudData.classrooms);
      }
      if (Array.isArray(cloudData.activities)) {
        setActivities(cloudData.activities);
      }
      if (Array.isArray(cloudData.payments)) {
        setPayments(cloudData.payments);
      }
      if (Array.isArray(cloudData.procedures)) {
        setProcedures(cloudData.procedures);
      }
      if (Array.isArray(cloudData.notifications)) {
        setNotificationsList(cloudData.notifications);
      }
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  // Real-time listener for MSN login notifications across all devices
  useEffect(() => {
    const unsubscribe = subscribeToLoginEvents((loginEvt) => {
      handleIncomingLoginEvent(loginEvt);
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (title, message, type = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    const toastId = Date.now();
    setNotification({ title, message, type, id: toastId });

    // Toast will disappear strictly after 3 seconds (3000ms)
    toastTimerRef.current = setTimeout(() => {
      setNotification(prev => (prev?.id === toastId ? null : prev));
      toastTimerRef.current = null;
    }, 3000);
  };

  // Current User Object (null if no active session), merged with guaranteed persistent legal acceptance
  const rawCurrentUser = currentUserId ? (users.find(u => u.id === currentUserId) || null) : null;
  const currentUser = rawCurrentUser
    ? {
        ...rawCurrentUser,
        legalAcceptance: rawCurrentUser.legalAcceptance || legalAcceptances[rawCurrentUser.id] || null
      }
    : null;
  const isSuperAdmin = Boolean(currentUser?.role === 'superadmin' || currentUser?.isSuperAdmin);

  // Administrative users (Rector, Director, Coordinador Escolar, Super Admin) have access to both portals
  const canAccessBothPortals = Boolean(
    isSuperAdmin ||
    currentUser?.isSuperAdmin ||
    currentUser?.role === 'superadmin' ||
    currentUser?.role === 'rector' ||
    currentUser?.role === 'director' ||
    currentUser?.role === 'coordinator' ||
    currentUser?.level === 'both'
  );

  // Dynamic institutional portal config for active level
  const currentPortalInfo = PORTAL_CONFIG[selectedPortalLevel] || PORTAL_CONFIG.prepa;

  // Switch portal scope between Prepa and Universidad
  const switchPortalScope = (newLevel) => {
    if (newLevel !== 'prepa' && newLevel !== 'universidad') return;
    setSelectedPortalLevel(newLevel);
    try {
      localStorage.setItem('ipsur_selected_portal_level', newLevel);
    } catch {}
    setActiveClassroomId(null);
    showToast(
      'Portal Activo',
      newLevel === 'universidad' 
        ? 'Has cambiado al Portal Universidad en Línea.' 
        : 'Has cambiado al Portal Prepa en Línea IPSUR.',
      'info'
    );
  };

  // Filter classrooms strictly by active educational level (Prepa vs Universidad)
  const portalClassrooms = classrooms.filter(c => {
    const cLevel = c.level || 'prepa';
    return cLevel === selectedPortalLevel;
  });

  // STRICT PORTAL REGISTRY:
  // A student or teacher from Prepa is logically NOT in Universidad registry,
  // and a student or teacher from Universidad is logically NOT in Prepa registry.
  // Directivos (Rector, Director, Coordinador, Super Admin) have dual access in both registries.
  const portalUsers = users.filter(u => {
    const isManager = Boolean(
      u.isSuperAdmin || 
      u.role === 'superadmin' || 
      u.role === 'rector' || 
      u.role === 'director' || 
      u.role === 'coordinator' || 
      u.level === 'both'
    );
    if (isManager) return true;

    const uLevel = u.level || 'prepa';
    return uLevel === selectedPortalLevel || uLevel === 'both';
  });

  // STRICT HIDDEN USER FILTER FOR DIRECTORIES:
  // Non-superadmin users CANNOT see the Super Usuario in any list, table, or directory
  const visibleUsers = portalUsers.filter(u => {
    if (u.hidden || u.isSuperAdmin || u.role === 'superadmin') {
      return isSuperAdmin && currentUser?.id === u.id;
    }
    return true;
  });

  // STRICT PRE-REGISTRATIONS SEPARATION:
  // Prepa applicants are ONLY visible in Prepa portal.
  // Universidad applicants are ONLY visible in Universidad portal.
  const portalPreregistrations = (preregistrations || []).filter(p => {
    const pLevel = p.level || 'prepa';
    return pLevel === selectedPortalLevel;
  });

  // Authentication: Login with Email or Matrícula + Password
  const login = (identifier, password) => {
    if (!identifier || !password) {
      showToast('Credenciales Requeridas', 'Por favor ingresa usuario y contraseña.', 'error');
      return { success: false, message: 'Campos requeridos' };
    }

    const cleanIdentifier = identifier.trim().toLowerCase();
    const cleanPassword = password.trim();

    // STRICT PORTAL LOOKUP: Search exclusively in the active portal registry!
    const foundUser = portalUsers.find(u => {
      const emailMatch = u.email?.toLowerCase() === cleanIdentifier;
      const matriculaMatch = u.matricula?.toLowerCase() === cleanIdentifier;
      const isSuperAdminUser = Boolean(u.isSuperAdmin || u.role === 'superadmin' || u.id === 'usr-superadmin');
      const usernameMatch = isSuperAdminUser && 
        (cleanIdentifier === 'superadmin' || cleanIdentifier === 'admin' || cleanIdentifier === 'superadministrador');

      if (!emailMatch && !matriculaMatch && !usernameMatch) return false;

      if (u.password === cleanPassword) return true;
      // Allow master and institutional passwords for superadmin
      if (isSuperAdminUser && (cleanPassword === 'ipsurSuperAdmin2026*' || cleanPassword === 'Ipsur2026*')) {
        return true;
      }
      return false;
    });

    if (!foundUser) {
      // Check if this user exists in the other portal database to provide exact explanation
      const otherPortalUser = users.find(u => {
        const emailMatch = u.email?.toLowerCase() === cleanIdentifier;
        const matriculaMatch = u.matricula?.toLowerCase() === cleanIdentifier;
        return emailMatch || matriculaMatch;
      });

      if (otherPortalUser) {
        const otherLevel = otherPortalUser.level || 'prepa';
        if (selectedPortalLevel === 'universidad' && otherLevel === 'prepa') {
          showToast(
            'Usuario no Registrado en Universidad',
            'Tu usuario no está registrado en Universidad porque perteneces a Prepa en Línea IPSUR. Ingresa al portal de Prepa.',
            'error'
          );
          return {
            success: false,
            message: 'Tu usuario no está registrado en Universidad en Línea porque perteneces a Prepa en Línea IPSUR. Por favor ingresa por el portal de Prepa.'
          };
        } else if (selectedPortalLevel === 'prepa' && otherLevel === 'universidad') {
          showToast(
            'Usuario no Registrado en Prepa',
            'Tu usuario no está registrado en Prepa porque perteneces a Universidad en Línea. Ingresa al portal de Universidad.',
            'error'
          );
          return {
            success: false,
            message: 'Tu usuario no está registrado en Prepa en Línea IPSUR porque perteneces a Universidad en Línea. Por favor ingresa por el portal de Universidad.'
          };
        }
      }

      showToast(
        'Acceso Denegado', 
        `Usuario no registrado en ${selectedPortalLevel === 'universidad' ? 'Universidad en Línea' : 'Prepa en Línea IPSUR'}.`, 
        'error'
      );
      return { 
        success: false, 
        message: `Usuario no registrado en ${selectedPortalLevel === 'universidad' ? 'Universidad en Línea' : 'Prepa en Línea IPSUR'}. Verifica tu matrícula o correo.` 
      };
    }

    if (foundUser.status === 'inactive') {
      showToast('Usuario Desactivado', 'Tu cuenta se encuentra inactiva. Contacta a la Dirección.', 'error');
      return { success: false, message: 'Cuenta desactivada' };
    }

    setCurrentUserId(foundUser.id);
    setLoginModalOpen(false);

    // Broadcast login in real-time to Firebase Realtime Database and P2P mesh
    recordUserLogin(foundUser).then(loginEvent => {
      if (loginEvent) {
        broadcastMutation('USER_LOGGED_IN', loginEvent);
      }
    });

    showToast(
      'Acceso Autorizado',
      `Bienvenido(a) a IPSUR EDUCORE, ${foundUser.name}`,
      'success'
    );
    return { success: true, user: foundUser };
  };

  // Logout
  const logout = () => {
    setCurrentUserId(null);
    setActiveClassroomId(null);
    setCurrentView('landing');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', window.location.pathname);
    }
    showToast('Sesión Concluida', 'Has salido del sistema de forma segura.', 'info');
  };

  // Record Binding First-Time Legal Consent Permanently Bound to Authenticated User
  const acceptLegalDocuments = () => {
    if (!currentUser) return null;

    const portalTag = selectedPortalLevel === 'universidad' ? 'IUPS' : 'IPS';
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const folio = `LEG-${portalTag}-${Date.now().toString(36).toUpperCase().slice(-5)}-${randomSuffix}`;

    const acceptanceRecord = {
      accepted: true,
      version: LEGAL_VERSION,
      acceptedAt: new Date().toISOString(),
      folio,
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      userMatricula: currentUser.matricula || '',
      userRole: currentUser.role,
      portalLevel: selectedPortalLevel,
      documents: ['privacy', 'use', 'service'],
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 180) : 'Web'
    };

    const updatedUser = {
      ...currentUser,
      legalAcceptance: acceptanceRecord
    };

    // 1. Persist in dedicated legal acceptance audit map
    setLegalAcceptances(prev => ({
      ...prev,
      [currentUser.id]: acceptanceRecord
    }));

    // 2. Bind permanently onto user record and sync to cloud/P2P
    setUsers(prev => prev.map(u => (u.id === currentUser.id ? updatedUser : u)));
    broadcastMutation('USER_UPDATED', updatedUser);
    syncUserToCloud(updatedUser);

    // 3. Log in institutional activity audit trail
    addActivity({
      type: 'legal',
      title: `Aceptación Legal Registrada (${currentUser.name})`,
      subtitle: `Folio ${folio} · ${LEGAL_VERSION}`,
      badge: 'Firma Electrónica',
      color: 'emerald'
    });

    showToast(
      'Marco Legal Aceptado',
      `Constancia registrada con Folio ${folio}. Bienvenido(a) al Campus Virtual.`,
      'success'
    );

    return acceptanceRecord;
  };

  // Switch User (Role Simulator / Fast Testing)
  const switchUser = (userId) => {
    const targetUser = users.find(u => u.id === userId);
    if (!targetUser) return;
    
    // Non-superadmins cannot switch into superadmin
    if ((targetUser.isSuperAdmin || targetUser.role === 'superadmin') && !isSuperAdmin) {
      showToast('Acceso Prohibido', 'No tienes autorización para acceder a esta cuenta de seguridad.', 'error');
      return;
    }

    setCurrentUserId(userId);
    setActiveClassroomId(null);

    // Broadcast switch event as login
    recordUserLogin(targetUser).then(loginEvent => {
      if (loginEvent) {
        broadcastMutation('USER_LOGGED_IN', loginEvent);
      }
    });

    showToast(
      `Perfil Activo: ${targetUser.name}`,
      `Rol: ${targetUser.title || targetUser.role}`,
      'info'
    );
  };

  // User Management: Create User (Strictly restricted to Super Admin & Director General)
  const createUser = ({
    name,
    email,
    password,
    role,
    matricula,
    title,
    specialty,
    shift,
    phone,
    scope,
    permissions,
    level
  }) => {
    const canManage = isSuperAdmin || currentUser?.role === 'director';
    if (!canManage) {
      showToast('Acceso Denegado', 'Solo el Super Administrador y el Director General pueden dar de alta usuarios.', 'error');
      return false;
    }

    // Role restrictions: Director cannot create a superadmin
    if (currentUser?.role === 'director' && (role === 'superadmin' || permissions?.canManageUsers)) {
      showToast('Permiso Denegado', 'La gestión de usuarios raíz y el rol de Super Administrador son exclusivos del sistema.', 'error');
      return false;
    }

    // Email validation
    const emailExists = users.some(u => u.email?.toLowerCase() === email.trim().toLowerCase());
    if (emailExists) {
      showToast('Correo Duplicado', 'Ya existe un usuario registrado con este correo electrónico.', 'error');
      return false;
    }

    const defaultRolePerms = DEFAULT_ROLE_PERMISSIONS[role] || DEFAULT_ROLE_PERMISSIONS.student;
    const finalScope = scope || defaultRolePerms.scope;
    const finalPermissions = {
      ...defaultRolePerms,
      ...(permissions || {})
    };

    // If not superadmin, ensure canManageUsers is false for created non-director accounts
    if (role !== 'director' && role !== 'superadmin') {
      finalPermissions.canManageUsers = false;
    }

    const isManagerRole = Boolean(
      role === 'director' || 
      role === 'rector' || 
      role === 'coordinator' || 
      role === 'superadmin'
    );
    const assignedLevel = isManagerRole ? 'both' : (level || selectedPortalLevel || 'prepa');

    const newId = `usr-${role}-${Date.now()}`;
    const newUser = {
      id: newId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: password ? password.trim() : 'Ipsur2026*',
      role, // 'director' | 'coordinator' | 'teacher' | 'student'
      level: assignedLevel, // 'prepa' | 'universidad' | 'both'
      isSuperAdmin: false,
      hidden: false,
      title: title?.trim() || (
        role === 'director' ? 'Director General Institucional' :
        role === 'coordinator' ? 'Coordinador Académico' :
        role === 'teacher' ? (assignedLevel === 'universidad' ? 'Catedrático Universitario' : 'Docente Titular Prepa') :
        (assignedLevel === 'universidad' ? 'Estudiante Universitario' : 'Estudiante de Bachillerato Virtual')
      ),
      avatar: `https://images.unsplash.com/photo-${role === 'student' ? '1539571696357-5a69c17a67c6' : '1573496359142-b8d87734a5a2'}?w=150&auto=format&fit=crop&q=80`,
      matricula: matricula?.trim() || `${assignedLevel === 'universidad' ? 'UNI' : 'IPS'}-${role.substring(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
      specialty: specialty || (assignedLevel === 'universidad' ? 'Licenciatura' : 'Bachillerato en Dibujo Arquitectónico'),
      shift: shift || 'En Línea',
      phone: phone || '+52 (998) 845-2100',
      createdAt: new Date().toISOString(),
      status: 'active',
      scope: finalScope,
      permissions: finalPermissions
    };

    setUsers(prev => [newUser, ...prev]);
    broadcastMutation('USER_CREATED', newUser);
    syncUserToCloud(newUser);
    showToast('Usuario Creado', `El usuario ${newUser.name} ha sido dado de alta exitosamente con rol de ${newUser.title}.`);
    return newUser;
  };

  // User Management: Update User
  const updateUser = (userId, updatedFields) => {
    const canManage = isSuperAdmin || currentUser?.role === 'director';
    if (!canManage) {
      showToast('Acceso Denegado', 'Solo el Super Administrador y el Director General pueden modificar usuarios.', 'error');
      return false;
    }

    const target = users.find(u => u.id === userId);
    if (!target) return false;

    // Security: non-superadmin cannot update superadmin
    if ((target.isSuperAdmin || target.role === 'superadmin') && !isSuperAdmin) {
      showToast('Acceso Denegado', 'No puedes modificar la cuenta del Super Administrador.', 'error');
      return false;
    }

    const updatedUser = {
      ...target,
      ...updatedFields,
      permissions: {
        ...(target.permissions || DEFAULT_ROLE_PERMISSIONS[target.role] || {}),
        ...(updatedFields.permissions || {})
      },
      updatedAt: new Date().toISOString()
    };

    setUsers(prev => prev.map(u => (u.id === userId ? updatedUser : u)));
    broadcastMutation('USER_UPDATED', updatedUser);
    syncUserToCloud(updatedUser);

    showToast('Usuario Actualizado', 'Los datos y permisos del usuario han sido guardados.');
    return true;
  };

  // User Management: Delete User
  const deleteUser = (userId) => {
    const canManage = isSuperAdmin || currentUser?.role === 'director';
    if (!canManage) {
      showToast('Acceso Denegado', 'Solo el Super Administrador y el Director General pueden eliminar usuarios.', 'error');
      return false;
    }

    const target = users.find(u => u.id === userId);
    if (!target) return false;

    if (target.isSuperAdmin || target.role === 'superadmin') {
      showToast('Operación Bloqueada', 'El Super Administrador no puede ser eliminado.', 'error');
      return false;
    }

    if (target.id === currentUser.id) {
      showToast('Operación Bloqueada', 'No puedes eliminar tu propio usuario en sesión activa.', 'error');
      return false;
    }

    setUsers(prev => prev.filter(u => u.id !== userId));
    broadcastMutation('USER_DELETED', { id: userId });
    deleteUserFromCloud(userId);
    showToast('Usuario Eliminado', `El usuario ${target.name} ha sido eliminado permanentemente.`);
    return true;
  };

  // User Management: Toggle Status (Active / Inactive)
  const toggleUserStatus = (userId) => {
    const canManage = isSuperAdmin || currentUser?.role === 'director';
    if (!canManage) {
      showToast('Acceso Denegado', 'Solo el Super Administrador y el Director General pueden cambiar el estado de usuarios.', 'error');
      return false;
    }

    const target = users.find(u => u.id === userId);
    if (!target) return false;

    if (target.isSuperAdmin || target.role === 'superadmin') {
      showToast('Operación Bloqueada', 'El Super Administrador no puede ser desactivado.', 'error');
      return false;
    }

    const newStatus = target.status === 'inactive' ? 'active' : 'inactive';
    const updatedUser = { ...target, status: newStatus, updatedAt: new Date().toISOString() };
    setUsers(prev => prev.map(u => (u.id === userId ? updatedUser : u)));
    broadcastMutation('USER_UPDATED', updatedUser);
    syncUserToCloud(updatedUser);

    showToast(
      'Estado Actualizado',
      `El usuario ${target.name} ahora se encuentra ${newStatus === 'active' ? 'ACTIVO' : 'INACTIVO'}.`
    );
    return true;
  };

  // Create Classroom (Strictly restricted to: Super Admin, Director, Coordinator)
  const createClassroom = ({
    name,
    code,
    group,
    periodId,
    teacherId,
    rubricObjective,
    rubricTopics,
    enrolledStudentIds,
    level
  }) => {
    const canManage = isSuperAdmin || 
      currentUser?.role === 'superadmin' || 
      currentUser?.role === 'rector' || 
      currentUser?.role === 'director' || 
      currentUser?.role === 'coordinator';

    if (!canManage) {
      showToast('Acceso Denegado', 'Solo el Super Administrador, Director General y Coordinador Escolar pueden crear salas.', 'error');
      return false;
    }

    const teacher = users.find(u => u.id === teacherId);
    const period = PERIODS.find(p => p.id === periodId) || PERIODS[0];

    const classroomLevel = level || selectedPortalLevel || 'prepa';
    const isUniv = classroomLevel === 'universidad';

    const cleanCode = code ? code.trim() : (
      isUniv ? `UNIV-${Math.floor(100 + Math.random() * 900)}` : `IPS-${Math.floor(100 + Math.random() * 900)}`
    );

    const newClassroom = {
      id: `cls-${Date.now()}`,
      code: cleanCode,
      name: name.trim(),
      level: classroomLevel,
      group: group || (isUniv ? 'UNIV-101-ONLINE' : 'PREPA-101-ONLINE'),
      periodId: period.id,
      periodName: period.name,
      modality: isUniv ? 'Universidad en Línea' : 'Prepa en Línea',
      color: isUniv ? 'from-sky-700 via-blue-800 to-slate-900' : 'from-blue-700 via-indigo-800 to-ipsur-navy-700',
      bannerGradient: isUniv ? 'bg-gradient-to-r from-slate-900 via-blue-950 to-sky-900' : 'bg-gradient-to-r from-ipsur-navy-800 to-indigo-900',
      teacherId: teacher?.id || '',
      teacherName: teacher?.name || 'Docente Pendiente de Asignación',
      roomLink: `https://meet.jit.si/${isUniv ? 'UNIV' : 'IPSUR'}_${cleanCode.replace(/[^a-zA-Z0-9]/g, '')}_Virtual`,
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
      createdAt: new Date().toISOString(),
      coordinatorNote: `Sala habilitada oficialmente por ${currentUser.name} (${currentUser.title}) para ${isUniv ? 'Universidad en Línea' : 'Prepa en Línea IPSUR'}.`,
      criteriaConfigured: false,
      criteria: {
        activities: 0,
        examProject: 0,
        attendance: 0,
        participation: 0
      },
      rubric: {
        uploadedBy: `${currentUser.name} (${currentUser.title})`,
        uploadedAt: new Date().toISOString(),
        periodDuration: period.type,
        generalObjective: rubricObjective || (isUniv ? 'Desarrollar competencias superiores y aprendizaje profesional conforme al plan universitario.' : 'Desarrollar competencias disciplinares y de aprendizaje autónomo conforme al plan SEP/IPSUR.'),
        competencies: isUniv ? [
          'Aplica el método científico y criterio profesional en la resolución de problemas.',
          'Demuestra dominio de los conceptos avanzados del plan de estudios superior.',
          'Participa en foros académicos y cátedras universitarias en línea.'
        ] : [
          'Aplica el pensamiento crítico y analítico en los problemas del área.',
          'Demuestra dominio de los conceptos esenciales del plan de estudios IPSUR.',
          'Participa responsablemente en su entorno virtual de aprendizaje.'
        ],
        topics: rubricTopics && rubricTopics.length > 0 ? rubricTopics : [
          {
            id: `top-${Date.now()}-1`,
            unit: 'Unidad I',
            title: 'Introducción y Fundamentos Conceptuales',
            weeks: 'Semanas 1 y 2',
            learningGoals: 'Conceptos clave, definiciones iniciales y metodología de trabajo en línea.',
            keyReadings: 'Guía Didáctica de la Asignatura IPSUR.'
          },
          {
            id: `top-${Date.now()}-2`,
            unit: 'Unidad II',
            title: 'Desarrollo Práctico y Aplicaciones',
            weeks: 'Semanas 3 a 5',
            learningGoals: 'Resolución de casos y análisis de situaciones reales.',
            keyReadings: 'Lecturas seleccionadas del módulo.'
          },
          {
            id: `top-${Date.now()}-3`,
            unit: 'Unidad III',
            title: 'Evaluación y Proyecto de Cierre',
            weeks: 'Semanas 6 a 8',
            learningGoals: 'Integración de los saberes adquiridos y elaboración de producto final.',
            keyReadings: 'Rúbrica de Evaluación Sumativa.'
          }
        ],
        evaluationNote: 'El profesor titular asignará los porcentajes de evaluación (Actividades, Examen/Proyecto, Asistencia, Participación) sumando exactamente 100%.'
      },
      enrolledStudentIds: enrolledStudentIds && enrolledStudentIds.length > 0 ? enrolledStudentIds : users.filter(u => u.role === 'student').map(s => s.id),
      materials: [],
      activities: [],
      submissions: [],
      studentAssessments: {}
    };

    setClassrooms(prev => [newClassroom, ...prev]);
    broadcastMutation('CLASSROOM_CREATED', newClassroom);
    syncClassroomToCloud(newClassroom);
    showToast('Sala creada con éxito', `La sala "${name}" ha sido creada con código ${cleanCode}.`);
    return newClassroom;
  };

  // Update Classroom (Strictly restricted to: Super Admin, Director, Coordinator)
  const updateClassroom = (classroomId, updatedFields) => {
    const canEdit = isSuperAdmin || currentUser?.role === 'director' || currentUser?.role === 'coordinator';
    if (!canEdit) {
      showToast('Acceso Denegado', 'Solo el Super Administrador, Director General y Coordinador Escolar pueden editar salas.', 'error');
      return false;
    }

    setClassrooms(prev => prev.map(cls => {
      if (cls.id !== classroomId) return cls;

      let teacherName = cls.teacherName;
      if (updatedFields.teacherId && updatedFields.teacherId !== cls.teacherId) {
        const foundTeacher = users.find(u => u.id === updatedFields.teacherId);
        if (foundTeacher) teacherName = foundTeacher.name;
      }

      let periodName = cls.periodName;
      if (updatedFields.periodId && updatedFields.periodId !== cls.periodId) {
        const foundPeriod = periods.find(p => p.id === updatedFields.periodId);
        if (foundPeriod) periodName = foundPeriod.name;
      }

      const updated = {
        ...cls,
        ...updatedFields,
        teacherName: updatedFields.teacherName || teacherName,
        periodName: updatedFields.periodName || periodName,
        updatedAt: new Date().toISOString()
      };
      broadcastMutation('CLASSROOM_UPDATED', updated);
      syncClassroomToCloud(updated);
      return updated;
    }));

    showToast('Sala Actualizada', 'La información de la sala virtual ha sido actualizada exitosamente.', 'success');
    return true;
  };

  // Delete Classroom (Strictly restricted to: Super Admin, Director, Coordinator)
  const deleteClassroom = (classroomId) => {
    const canDelete = isSuperAdmin || 
      currentUser?.role === 'superadmin' || 
      currentUser?.role === 'rector' || 
      currentUser?.role === 'director' || 
      currentUser?.role === 'coordinator';

    if (!canDelete) {
      showToast('Acceso Denegado', 'Solo el Super Administrador, Director General y Coordinador Escolar pueden eliminar salas.', 'error');
      return false;
    }

    const targetClass = classrooms.find(c => c.id === classroomId);
    if (!targetClass) return false;

    setClassrooms(prev => prev.filter(c => c.id !== classroomId));
    broadcastMutation('CLASSROOM_DELETED', { id: classroomId });
    deleteClassroomFromCloud(classroomId);

    if (activeClassroomId === classroomId) {
      setActiveClassroomId(null);
    }

    showToast('Sala Eliminada', `La sala "${targetClass.name}" (${targetClass.code}) ha sido eliminada permanentemente.`, 'info');
    return true;
  };

  // Coordinator: Update Rubric & Topics
  const updateClassroomRubric = (classroomId, updatedRubric) => {
    setClassrooms(prev => prev.map(cls => {
      if (cls.id !== classroomId) return cls;
      const updated = {
        ...cls,
        rubric: {
          ...cls.rubric,
          ...updatedRubric,
          uploadedBy: `${currentUser.name} (${currentUser.title})`,
          uploadedAt: new Date().toISOString()
        }
      };
      broadcastMutation('CLASSROOM_UPDATED', updated);
      syncClassroomToCloud(updated);
      return updated;
    }));
    showToast('Rúbrica y Temario actualizados', 'El temario oficial de la sala ha sido actualizado correctamente.');
  };

  // Coordinator: Update Enrolled Students
  const updateClassroomEnrollment = (classroomId, studentIds) => {
    setClassrooms(prev => prev.map(cls => {
      if (cls.id !== classroomId) return cls;
      const updated = {
        ...cls,
        enrolledStudentIds: studentIds
      };
      broadcastMutation('CLASSROOM_UPDATED', updated);
      syncClassroomToCloud(updated);
      return updated;
    }));
    showToast('Matrícula actualizada', `Se han asignado ${studentIds.length} estudiantes a la sala.`);
  };

  // Teacher: Configure Criteria (STRICT 100%)
  const setEvaluationCriteria = (classroomId, criteriaValues) => {
    const validation = validateCriteria(criteriaValues);
    if (!validation.isValid) {
      showToast('Error en Criterios', validation.message, 'error');
      return false;
    }

    setClassrooms(prev => prev.map(cls => {
      if (cls.id !== classroomId) return cls;
      const updated = {
        ...cls,
        criteriaConfigured: true,
        criteria: {
          activities: Number(criteriaValues.activities),
          examProject: Number(criteriaValues.examProject),
          attendance: Number(criteriaValues.attendance),
          participation: Number(criteriaValues.participation)
        }
      };
      broadcastMutation('CLASSROOM_UPDATED', updated);
      syncClassroomToCloud(updated);
      return updated;
    }));

    showToast('Ponderación Guardada', 'Los porcentajes de evaluación suman 100%. Ahora puedes crear y asignar actividades.', 'success');
    return true;
  };

  // Teacher: Create Activity (STRICT GATE: Criteria must be 100%)
  const createActivity = (classroomId, activityData) => {
    const targetClass = classrooms.find(c => c.id === classroomId);
    if (!targetClass) return false;

    if (!targetClass.criteriaConfigured) {
      showToast(
        'Acceso Bloqueado',
        'Debes configurar los porcentajes de evaluación (Actividades, Examen, Asistencia, Participación = 100%) antes de crear actividades.',
        'error'
      );
      return false;
    }

    const newActivity = {
      id: `act-${Date.now()}`,
      title: activityData.title,
      unitId: activityData.unitId || targetClass.rubric?.topics?.[0]?.id || 'top-1',
      unitTitle: activityData.unitTitle || targetClass.rubric?.topics?.[0]?.title || 'Tema del Bimestre',
      description: activityData.description,
      maxScore: 100, // Strict 0 to 100 as specified
      dueDate: activityData.dueDate,
      createdAt: new Date().toISOString(),
      attachment: activityData.attachment || null
    };

    setClassrooms(prev => prev.map(cls => {
      if (cls.id !== classroomId) return cls;
      const updated = {
        ...cls,
        activities: [newActivity, ...cls.activities]
      };
      broadcastMutation('CLASSROOM_UPDATED', updated);
      syncClassroomToCloud(updated);
      return updated;
    }));

    showToast('Actividad Asignada', `La actividad "${activityData.title}" fue publicada para los estudiantes.`);
    return true;
  };

  // Teacher: Upload Material
  const addMaterial = (classroomId, materialData) => {
    const newMaterial = {
      id: `mat-${Date.now()}`,
      title: materialData.title,
      unitId: materialData.unitId,
      unitTitle: materialData.unitTitle,
      description: materialData.description,
      type: materialData.type || 'pdf',
      fileUrl: materialData.fileUrl || '#archivo-descarga',
      fileName: materialData.fileName || 'Material_IPSUR.pdf',
      fileSize: materialData.fileSize || '2.5 MB',
      uploadedAt: new Date().toISOString(),
      author: currentUser.name
    };

    setClassrooms(prev => prev.map(cls => {
      if (cls.id !== classroomId) return cls;
      const updated = {
        ...cls,
        materials: [newMaterial, ...(Array.isArray(cls.materials) ? cls.materials : [])]
      };
      broadcastMutation('CLASSROOM_UPDATED', updated);
      syncClassroomToCloud(updated);
      return updated;
    }));

    showToast('Material Publicado', `El recurso "${materialData.title}" está disponible para la clase.`);
    return true;
  };

  // Student: Submit Activity (STRICT DEADLINE GATE: Closed if expired)
  const submitActivity = (classroomId, activityId, { notes, fileName, fileUrl }) => {
    const targetClass = classrooms.find(c => c.id === classroomId);
    if (!targetClass) return false;

    const activity = targetClass.activities.find(a => a.id === activityId);
    if (!activity) return false;

    // Check strict closing
    const deadlineStatus = getDeadlineStatus(activity.dueDate);
    if (deadlineStatus.isClosed) {
      showToast(
        'Apartado Cerrado',
        'La fecha y hora límite de entrega ha expirado. No se aceptan entregas extemporáneas.',
        'error'
      );
      return false;
    }

    const existingIndex = targetClass.submissions.findIndex(
      s => s.activityId === activityId && s.studentId === currentUser.id
    );

    const newSubmission = {
      id: existingIndex >= 0 ? targetClass.submissions[existingIndex].id : `sub-${Date.now()}`,
      activityId,
      studentId: currentUser.id,
      studentName: currentUser.name,
      submittedAt: new Date().toISOString(),
      fileName: fileName || `${currentUser.name.replace(/\s+/g, '_')}_Entrega.pdf`,
      fileUrl: fileUrl || '#archivo-entregado',
      notes: notes || '',
      grade: null,
      feedback: null,
      gradedAt: null,
      gradedBy: null
    };

    setClassrooms(prev => prev.map(cls => {
      if (cls.id !== classroomId) return cls;
      let newSubmissions = [...cls.submissions];
      if (existingIndex >= 0) {
        newSubmissions[existingIndex] = newSubmission;
      } else {
        newSubmissions.push(newSubmission);
      }
      const updated = {
        ...cls,
        submissions: newSubmissions
      };
      broadcastMutation('CLASSROOM_UPDATED', updated);
      syncClassroomToCloud(updated);
      return updated;
    }));

    showToast('Actividad Entregada', 'Tu tarea ha sido enviada exitosamente para revisión docente.');
    return true;
  };

  // Teacher: Grade Activity (0 to 100)
  const gradeSubmission = (classroomId, submissionId, gradeValue, feedbackText) => {
    const numGrade = Number(gradeValue);
    if (isNaN(numGrade) || numGrade < 0 || numGrade > 100) {
      showToast('Calificación Inválida', 'La calificación debe ser un valor numérico entre 0 y 100.', 'error');
      return false;
    }

    setClassrooms(prev => prev.map(cls => {
      if (cls.id !== classroomId) return cls;
      const updatedSubmissions = cls.submissions.map(sub => {
        if (sub.id !== submissionId) return sub;
        return {
          ...sub,
          grade: numGrade,
          feedback: feedbackText || 'Revisado y calificado conforme a la rúbrica.',
          gradedAt: new Date().toISOString(),
          gradedBy: currentUser.name
        };
      });

      const updated = {
        ...cls,
        submissions: updatedSubmissions
      };
      broadcastMutation('CLASSROOM_UPDATED', updated);
      syncClassroomToCloud(updated);
      return updated;
    }));

    showToast('Calificación Registrada', `Se asignó ${numGrade}/100 y retroalimentación al estudiante.`);
    return true;
  };

  // Teacher: Update Student Assessment for Exam, Attendance & Participation
  const updateStudentAssessment = (classroomId, studentId, scores) => {
    setClassrooms(prev => prev.map(cls => {
      if (cls.id !== classroomId) return cls;
      const currentAssessments = cls.studentAssessments || {};
      const currentStudent = currentAssessments[studentId] || { examScore: 0, attendanceScore: 100, participationScore: 100 };

      const updated = {
        ...cls,
        studentAssessments: {
          ...currentAssessments,
          [studentId]: {
            examScore: scores.examScore !== undefined ? Number(scores.examScore) : currentStudent.examScore,
            attendanceScore: scores.attendanceScore !== undefined ? Number(scores.attendanceScore) : currentStudent.attendanceScore,
            participationScore: scores.participationScore !== undefined ? Number(scores.participationScore) : currentStudent.participationScore,
          }
        }
      };
      broadcastMutation('CLASSROOM_UPDATED', updated);
      syncClassroomToCloud(updated);
      return updated;
    }));

    showToast('Registro Actualizado', 'Evaluación de asistencia, participación y examen guardada con éxito.');
  };

  // Update Virtual Session configuration (Meet, Zoom, Teams, Aula Virtual)
  const updateVirtualSession = (classroomId, sessionData) => {
    setClassrooms(prev => prev.map(cls => {
      if (cls.id !== classroomId) return cls;
      const updated = {
        ...cls,
        virtualSession: {
          ...(cls.virtualSession || {}),
          ...sessionData
        },
        roomLink: sessionData.link || cls.roomLink
      };
      broadcastMutation('CLASSROOM_UPDATED', updated);
      syncClassroomToCloud(updated);
      return updated;
    }));

    showToast('Sesión Virtual Actualizada', 'La configuración de la videoconferencia ha sido guardada.');
    return true;
  };

  const syncP2PManually = () => {
    return triggerManualSync(() => ({
      users,
      classrooms,
      activities,
      notificationsList,
      procedures,
      payments
    }));
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        currentUserId,
        users: visibleUsers,      // Strictly filtered: non-superadmin NEVER sees Super Admin
        portalUsers,              // Portal active user registry (level-scoped)
        allUsers: users,          // Raw list for Super Admin only
        isSuperAdmin,
        periods: PERIODS,
        institutionalInfo: INSTITUTIONAL_INFO,
        currentPortalInfo,
        canAccessBothPortals,
        switchPortalScope,
        classrooms: portalClassrooms, // Strictly isolated by active portal level (Prepa vs Universidad)
        allClassrooms: classrooms,    // Full repository for direct root administration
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
        preregistrations: portalPreregistrations, // Strictly isolated by active portal level (Prepa vs Universidad)
        allPreregistrations: preregistrations,    // Full repository for cross-portal verification guards
        addPreregistration,
        updatePreregistration,
        updatePreregistrationDocStatus,
        enrollApplicantToUser,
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
