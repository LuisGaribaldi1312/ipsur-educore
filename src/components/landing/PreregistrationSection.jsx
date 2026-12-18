import React, { useState, useRef, useEffect } from 'react';
import { 
  FileText, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Printer, 
  Download, 
  Share2, 
  Smartphone, 
  MapPin, 
  Phone, 
  Mail, 
  User, 
  Users, 
  ShieldCheck, 
  BookOpen, 
  GraduationCap, 
  Calendar, 
  Clock, 
  Sparkles, 
  Check, 
  Copy, 
  Camera, 
  ArrowRight, 
  RotateCcw,
  MessageCircle,
  FileCheck,
  Eye,
  Info
} from 'lucide-react';
import { PREPA_DATA, IUPS_DATA, INSTITUTIONAL_CAMPUS } from '../../data/institutionalLandingData';
import { useApp } from '../../context/AppContext';
import { uploadPreregistrationFile, dataUrlToBlob } from '../../services/supabaseService';

export default function PreregistrationSection() {
  const { showToast, addPreregistration, openLegalModal } = useApp();

  // Selected level: 'prepa' | 'universidad'
  const [level, setLevel] = useState('prepa');

  // Form Fields
  const [formData, setFormData] = useState({
    // Student fields
    studentName: '',
    curp: '',
    studentPhone: '',
    studentEmail: '',
    birthDate: '',
    program: 'Bachillerato en Dibujo Arquitectónico y de Construcción',
    modality: '100% en Línea con Asesorías Presenciales',
    
    // Address
    street: '',
    colonia: '',
    postalCode: '',
    city: 'Playa del Carmen',

    // Prepa Tutor fields (for prepa)
    tutorName: '',
    tutorPhone: '',
    tutorEmail: '',
    tutorRelationship: 'Madre / Padre'
  });

  // Uploaded and compressed documents state (100% Optional)
  // key: docId -> { name, originalSize, compressedSize, dataUrl, isCompressing }
  const [documents, setDocuments] = useState({});
  const [isCompressingAny, setIsCompressingAny] = useState(false);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  // Completed registration voucher state
  const [completedVoucher, setCompletedVoucher] = useState(null);
  const [copiedFolio, setCopiedFolio] = useState(false);
  const [screenshotHighlight, setScreenshotHighlight] = useState(false);
  const voucherTopRef = useRef(null);

  // Check if there was a saved voucher in localStorage on mount
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('ipsur_last_voucher'));
      if (saved && saved.folio) {
        // Can be re-opened by user if desired
      }
    } catch (e) {
      // ignore
    }
  }, []);

  // Document list configuration per level (All optional!)
  const docConfig = level === 'prepa' ? [
    { id: 'comprobante_domicilio', label: 'Comprobante de Domicilio (Opcional)', desc: 'Recibo de luz, agua o predial reciente' },
    { id: 'acta_nacimiento', label: 'Acta de Nacimiento (Opcional)', desc: 'Copia digital o fotografía clara' },
    { id: 'curp_alumno', label: 'CURP del Alumno (Opcional)', desc: 'Formato oficial de RENAPO' },
    { id: 'ine_tutor', label: 'INE del Tutor (Opcional)', desc: 'Identificación oficial del padre, madre o tutor' }
  ] : [
    { id: 'comprobante_domicilio', label: 'Comprobante de Domicilio (Opcional)', desc: 'Recibo de luz, agua o predial reciente' },
    { id: 'acta_nacimiento', label: 'Acta de Nacimiento (Opcional)', desc: 'Copia digital o fotografía legible' },
    { id: 'curp_alumno', label: 'CURP Actualizada (Opcional)', desc: 'Formato oficial de RENAPO' },
    { id: 'ine_alumno', label: 'INE del Aspirante (Opcional)', desc: 'Identificación oficial vigente' },
    { id: 'certificado_previo', label: 'Certificado de Bachillerato (Opcional)', desc: 'Certificado de estudios de preparatoria o constancia oficial' }
  ];

  // Client-Side Image/Document Compression Engine
  const compressFile = (file) => {
    return new Promise((resolve) => {
      const originalSize = file.size;

      // If it's a PDF, we store dataUrl with metadata
      if (file.type === 'application/pdf') {
        const reader = new FileReader();
        reader.onload = (e) => {
          resolve({
            name: file.name,
            originalSize,
            compressedSize: originalSize,
            dataUrl: e.target.result,
            isPdf: true
          });
        };
        reader.readAsDataURL(file);
        return;
      }

      // For images (JPEG, PNG, WEBP, HEIC, etc.)
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const maxDimension = 1200; // Optimal for documents: clear text while under ~200KB

          if (width > height && width > maxDimension) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else if (height > maxDimension) {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          // Compress to JPEG with 0.7 quality
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
          
          // Calculate approx compressed size from base64 length
          const head = 'data:image/jpeg;base64,';
          const compressedBytes = Math.round(((compressedDataUrl.length - head.length) * 3) / 4);

          resolve({
            name: file.name,
            originalSize,
            compressedSize: compressedBytes,
            dataUrl: compressedDataUrl,
            isPdf: false
          });
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFileUpload = async (docId, file) => {
    if (!file) return;

    setIsCompressingAny(true);
    setDocuments((prev) => ({
      ...prev,
      [docId]: { ...(prev[docId] || {}), isCompressing: true }
    }));

    try {
      const compressedResult = await compressFile(file);
      setDocuments((prev) => ({
        ...prev,
        [docId]: {
          ...compressedResult,
          isCompressing: false,
          uploadedAt: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
        }
      }));
      showToast('Documento Optimizado', `${file.name} comprimido con éxito.`, 'success');
    } catch (err) {
      console.error('Error compressing file', err);
      showToast('Error', 'No se pudo procesar el archivo. Intenta con una imagen o PDF.', 'error');
    } finally {
      setIsCompressingAny(false);
    }
  };

  const formatSize = (bytes) => {
    if (!bytes && bytes !== 0) return '0 KB';
    if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    return (bytes / 1024).toFixed(0) + ' KB';
  };

  // Submission handler - Documentos 100% Opcionales (Sube archivos reales a Supabase Storage + PostgreSQL)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmittingForm) return;

    if (!formData.studentName.trim() || !formData.studentPhone.trim()) {
      showToast('Datos Faltantes', 'Por favor ingresa al menos el nombre y teléfono del aspirante.', 'error');
      return;
    }

    if (level === 'prepa' && !formData.tutorName.trim()) {
      showToast('Datos de Tutor Requeridos', 'Por favor ingresa el nombre del padre, madre o tutor para Prepa.', 'error');
      return;
    }

    setIsSubmittingForm(true);

    try {
      // Generate Unique Folio
      const randomDigits = Math.floor(1000 + Math.random() * 9000);
      const prefix = level === 'prepa' ? 'FOL-IPS' : 'FOL-IUPS';
      const year = new Date().getFullYear();
      const folio = `${prefix}-${year}-${randomDigits}`;

      // Upload any attached compressed documents to Supabase Cloud Storage
      const docKeys = Object.keys(documents).filter((k) => documents[k]?.dataUrl);
      const uploadedDocs = [];

      for (const k of docKeys) {
        const d = documents[k];
        let publicUrl = '';
        let storagePath = '';
        try {
          const blob = dataUrlToBlob(d.dataUrl);
          const cloudFile = await uploadPreregistrationFile(blob, folio, k, d.name || `${k}.jpg`);
          if (cloudFile) {
            publicUrl = cloudFile.publicUrl;
            storagePath = cloudFile.storagePath;
          }
        } catch (uploadErr) {
          console.warn(`No se pudo subir ${k} a Supabase Storage:`, uploadErr);
        }

        uploadedDocs.push({
          docId: k,
          label: docConfig.find((item) => item.id === k)?.label?.replace(' (Opcional)', '') || k,
          name: d.name,
          originalSize: d.originalSize,
          compressedSize: d.compressedSize,
          uploadedAt: d.uploadedAt,
          publicUrl,
          storagePath,
          isPdf: Boolean(d.isPdf || d.name?.toLowerCase().endsWith('.pdf')),
          status: 'Pendiente de cotejo'
        });
      }

      const newVoucher = {
        folio,
        level,
        levelTitle: level === 'prepa' ? 'Prepa en Línea IPSUR' : 'IUPS Universidad en Línea',
        institution: level === 'prepa' ? PREPA_DATA.institution : IUPS_DATA.institution,
        status: 'Pendiente',
        date: new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' }),
        time: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
        formData: { ...formData },
        uploadedDocs,
        documents: uploadedDocs,
        hasUploadedDocs: uploadedDocs.length > 0
      };

      // Save to Supabase PostgreSQL via AppContext + localStorage backup
      if (addPreregistration) {
        await addPreregistration(newVoucher);
      }
      try {
        localStorage.setItem('ipsur_last_voucher', JSON.stringify(newVoucher));
      } catch (err) {
        console.warn('Could not save last voucher to localStorage', err);
      }

      setCompletedVoucher(newVoucher);

      setTimeout(() => {
        if (voucherTopRef.current) {
          voucherTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          const elem = document.getElementById('preinscripcion');
          if (elem) elem.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 150);

      showToast('¡Ficha Generada y Guardada en la Nube!', `Folio asignado: ${folio}. Toma una captura o foto de tu ficha.`, 'success');
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const copyFolioToClipboard = () => {
    if (!completedVoucher) return;
    navigator.clipboard.writeText(completedVoucher.folio);
    setCopiedFolio(true);
    showToast('Folio Copiado', 'El folio de preinscripción se copió a tu portapapeles.', 'info');
    setTimeout(() => setCopiedFolio(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const triggerScreenshotGuide = () => {
    setScreenshotHighlight(true);
    showToast('Modo Captura Activo', 'Toma una captura de pantalla (Screenshot) o fotografía con tu celular a este recuadro.', 'info');
    setTimeout(() => setScreenshotHighlight(false), 4000);
  };

  const shareWhatsApp = () => {
    if (!completedVoucher) return;
    const msg = encodeURIComponent(
      `¡Hola! Realicé mi prerregistro en ${completedVoucher.levelTitle}.\n` +
      `Folio Oficial: ${completedVoucher.folio}\n` +
      `Aspirante: ${completedVoucher.formData.studentName}\n` +
      `Programa: ${completedVoucher.formData.program}\n` +
      `Modalidad: ${completedVoucher.formData.modality}\n` +
      `Documentación precargada: ${completedVoucher.hasUploadedDocs ? 'Sí (adjuntada en línea)' : 'Pendiente de entrega en físico en el plantel'}\n` +
      `Presentaré esta ficha en las instalaciones de Playa del Carmen.`
    );
    const phone = completedVoucher.level === 'prepa' ? PREPA_DATA.whatsapp : IUPS_DATA.whatsapp;
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
  };

  const resetForm = () => {
    setCompletedVoucher(null);
    setDocuments({});
    setFormData({
      studentName: '',
      curp: '',
      studentPhone: '',
      studentEmail: '',
      birthDate: '',
      program: level === 'prepa' ? 'Bachillerato en Dibujo Arquitectónico y de Construcción' : 'Licenciatura en Pedagogía',
      modality: level === 'prepa' ? '100% en Línea con Asesorías Presenciales' : 'Modalidad Ejecutiva Sabatina',
      street: '',
      colonia: '',
      postalCode: '',
      city: 'Playa del Carmen',
      tutorName: '',
      tutorPhone: '',
      tutorEmail: '',
      tutorRelationship: 'Madre / Padre'
    });
  };

  return (
    <section id="preinscripcion" className="py-16 sm:py-24 bg-slate-900 text-white relative overflow-hidden select-none">
      
      {/* Scroll anchor target */}
      <div ref={voucherTopRef} className="absolute -top-20" />

      {/* Background Decorative Glows */}
      <div className="absolute top-1/4 -right-40 w-96 h-96 bg-ipsur-pink-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 -left-40 w-96 h-96 bg-sky-500/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
        
        {/* ======================================================== */}
        {/* CASE 1: PRE-REGISTRATION FORM VIEW                        */}
        {/* ======================================================== */}
        {!completedVoucher ? (
          <div>
            {/* Section Header */}
            <div className="text-center max-w-4xl mx-auto mb-8 sm:mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold mb-3 shadow-md">
                <Sparkles className="w-3.5 h-3.5 text-ipsur-pink-400" />
                <span>Trámite Anticipado 100% en Línea</span>
              </div>

              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight font-display">
                Módulo de Preinscripción Digital
              </h2>

              <p className="mt-3 text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto">
                Completa tus datos para generar al instante tu <strong className="text-white font-bold">Ficha Oficial con Código QR y Folio</strong>. La carga de documentos es totalmente <strong className="text-pink-300 font-bold">opcional</strong> (puedes subirlos ahora o entregarlos en físico el día de tu visita):
              </p>

              {/* Segmented Level Selector */}
              <div className="mt-6 sm:mt-8 inline-flex p-1.5 bg-slate-950/80 rounded-2xl border border-slate-800 shadow-inner max-w-md w-full">
                <button
                  type="button"
                  onClick={() => {
                    setLevel('prepa');
                    setFormData((prev) => ({
                      ...prev,
                      program: 'Bachillerato en Dibujo Arquitectónico y de Construcción',
                      modality: '100% en Línea con Asesorías Presenciales'
                    }));
                  }}
                  className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                    level === 'prepa'
                      ? 'bg-gradient-to-r from-ipsur-pink-600 to-rose-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Prepa IPSUR</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setLevel('universidad');
                    setFormData((prev) => ({
                      ...prev,
                      program: 'Licenciatura en Pedagogía',
                      modality: 'Modalidad Ejecutiva Sabatina'
                    }));
                  }}
                  className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                    level === 'universidad'
                      ? 'bg-gradient-to-r from-ipsur-navy-700 via-blue-600 to-sky-500 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>IUPS Universidad</span>
                </button>
              </div>

              {/* Live Visual Stepper Bar (Clean overview on Phone, Tablet & Desktop) */}
              <div className="mt-6 max-w-4xl mx-auto">
                <div className={`grid gap-2 sm:gap-3 ${level === 'prepa' ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-1 sm:grid-cols-3'}`}>
                  {[
                    {
                      num: '01',
                      title: 'Alumno y Programa',
                      done: Boolean(formData.studentName.trim() && formData.studentPhone.trim())
                    },
                    ...(level === 'prepa' ? [{
                      num: '02',
                      title: 'Padre o Tutor',
                      done: Boolean(formData.tutorName.trim())
                    }] : []),
                    {
                      num: level === 'prepa' ? '03' : '02',
                      title: 'Domicilio',
                      done: Boolean(formData.street.trim() || formData.colonia.trim())
                    },
                    {
                      num: level === 'prepa' ? '04' : '03',
                      title: 'Documentos (Opcional)',
                      done: Object.values(documents).some(d => d?.dataUrl)
                    }
                  ].map((step) => (
                    <div
                      key={step.num}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-2xl border text-left transition ${
                        step.done
                          ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-100'
                          : 'bg-slate-800/70 border-slate-700/80 text-slate-300'
                      }`}
                    >
                      <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-[11px] font-mono font-black flex-shrink-0 ${
                        step.done
                          ? 'bg-emerald-500 text-white'
                          : level === 'prepa'
                          ? 'bg-ipsur-pink-600/25 text-pink-300 border border-pink-500/40'
                          : 'bg-sky-500/25 text-sky-300 border border-sky-400/40'
                      }`}>
                        {step.done ? <Check className="w-3.5 h-3.5" /> : step.num}
                      </span>
                      <div className="min-w-0">
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 block leading-none">
                          Paso {step.num}
                        </span>
                        <span className="text-[11px] sm:text-xs font-bold text-white truncate block mt-0.5">
                          {step.title}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Main Pre-registration Form Layout (Balanced 12-col symmetry for Tablet & Desktop) */}
            <form onSubmit={handleSubmit} className="max-w-5xl mx-auto space-y-5 sm:space-y-6">
              
              {/* STEP 1: INFORMACIÓN DEL ALUMNO Y PROGRAMA */}
              <div className="bg-slate-800/80 border border-slate-700 rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-xl space-y-5">
                <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-700/80">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white flex-shrink-0 ${
                      level === 'prepa' ? 'bg-ipsur-pink-600' : 'bg-sky-600'
                    }`}>
                      <User className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block">
                        Paso 01 · Obligatorio
                      </span>
                      <h3 className="text-sm sm:text-lg font-bold text-white leading-snug">
                        Datos del Alumno y Selección de Programa
                      </h3>
                    </div>
                  </div>
                  <span className="hidden sm:inline-flex text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-900 text-slate-300 border border-slate-700 flex-shrink-0">
                    Campos con * requeridos
                  </span>
                </div>

                {/* Balanced 2-col on Tablet (md) and 6-col on Desktop (lg) — ZERO orphan gaps */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
                  <div className="md:col-span-2 lg:col-span-4">
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      Nombre Completo del Alumno *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.studentName}
                      onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                      placeholder="Ej. Sofía Hernández Castro"
                      className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500"
                    />
                  </div>

                  <div className="lg:col-span-2">
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.studentPhone}
                      onChange={(e) => setFormData({ ...formData, studentPhone: e.target.value })}
                      placeholder="(984) 000-0000"
                      className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500"
                    />
                  </div>

                  <div className="lg:col-span-2">
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      CURP del Alumno (Opcional)
                    </label>
                    <input
                      type="text"
                      maxLength={18}
                      value={formData.curp}
                      onChange={(e) => setFormData({ ...formData, curp: e.target.value.toUpperCase() })}
                      placeholder="18 dígitos alfanuméricos"
                      className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500 uppercase"
                    />
                  </div>

                  <div className="lg:col-span-2">
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      Correo Electrónico (Opcional)
                    </label>
                    <input
                      type="email"
                      value={formData.studentEmail}
                      onChange={(e) => setFormData({ ...formData, studentEmail: e.target.value })}
                      placeholder="alumno@ejemplo.com"
                      className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500"
                    />
                  </div>

                  <div className="lg:col-span-2">
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      Fecha de Nacimiento (Opcional)
                    </label>
                    <input
                      type="date"
                      value={formData.birthDate}
                      onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500"
                    />
                  </div>

                  {/* Program & Modality Selection cleanly aligned in same symmetrical grid */}
                  <div className="md:col-span-1 lg:col-span-3">
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      {level === 'prepa' ? 'Bachillerato Seleccionado *' : 'Licenciatura / Ingeniería Universitaria *'}
                    </label>
                    <select
                      value={formData.program}
                      onChange={(e) => setFormData({ ...formData, program: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500"
                    >
                      {level === 'prepa' ? (
                        <>
                          <option value="Bachillerato en Dibujo Arquitectónico y de Construcción">Bachillerato en Dibujo Arquitectónico y de Construcción</option>
                          <option value="Bachillerato en Comunicación">Bachillerato en Comunicación</option>
                          <option value="Bachillerato en Administración">Bachillerato en Administración</option>
                        </>
                      ) : (
                        <>
                          <optgroup label="Licenciatura Oficial (9 Cuatrimestres · 3 Años)">
                            <option value="Licenciatura en Pedagogía">Licenciatura en Pedagogía</option>
                          </optgroup>
                          <optgroup label="Ingenierías Oficiales (9 Cuatrimestres · 3 Años)">
                            <option value="Ingeniería Civil">Ingeniería Civil</option>
                            <option value="Ingeniería Eléctrica">Ingeniería Eléctrica</option>
                            <option value="Ingeniería Mecánica Automotriz">Ingeniería en Mecánica Automotriz</option>
                          </optgroup>
                        </>
                      )}
                    </select>
                  </div>

                  <div className="md:col-span-1 lg:col-span-3">
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      Modalidad de Estudio Preferida *
                    </label>
                    <select
                      value={formData.modality}
                      onChange={(e) => setFormData({ ...formData, modality: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500"
                    >
                      {level === 'prepa' ? (
                        <>
                          <option value="100% en Línea con Asesorías Presenciales">100% en Línea con Asesorías Presenciales (Plantel Centro)</option>
                        </>
                      ) : (
                        <>
                          <option value="Modalidad Ejecutiva Sabatina">Modalidad Ejecutiva (Sábados intensivo)</option>
                          <option value="Universidad 100% en Línea">Universidad 100% en Línea (Campus EDUCORE)</option>
                        </>
                      )}
                    </select>
                  </div>
                </div>
              </div>

              {/* STEP 2 & STEP 3: Symmetrical Layout for Tutor (Prepa) & Address */}
              <div className={`grid grid-cols-1 gap-5 sm:gap-6 ${level === 'prepa' ? 'lg:grid-cols-2' : ''}`}>
                {/* STEP 2: TUTOR (SÓLO SI ES PREPARATORIA) */}
                {level === 'prepa' && (
                  <div className="bg-slate-800/80 border border-slate-700 rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-xl space-y-5 flex flex-col justify-between">
                    <div className="space-y-5">
                      <div className="flex items-center gap-3 pb-3.5 border-b border-slate-700/80">
                        <div className="w-10 h-10 rounded-2xl bg-ipsur-pink-600 flex items-center justify-center text-white flex-shrink-0">
                          <Users className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block">
                            Paso 02 · Requerido para Prepa
                          </span>
                          <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                            Padre, Madre o Tutor Legal
                          </h3>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                          <label className="block text-xs font-bold text-slate-300 mb-1.5">
                            Nombre Completo del Tutor *
                          </label>
                          <input
                            type="text"
                            required={level === 'prepa'}
                            value={formData.tutorName}
                            onChange={(e) => setFormData({ ...formData, tutorName: e.target.value })}
                            placeholder="Ej. Roberto Hernández Domínguez"
                            className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1.5">
                            Teléfono del Tutor (Opcional)
                          </label>
                          <input
                            type="tel"
                            value={formData.tutorPhone}
                            onChange={(e) => setFormData({ ...formData, tutorPhone: e.target.value })}
                            placeholder="(984) 000-0000"
                            className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1.5">
                            Parentesco
                          </label>
                          <select
                            value={formData.tutorRelationship}
                            onChange={(e) => setFormData({ ...formData, tutorRelationship: e.target.value })}
                            className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500"
                          >
                            <option value="Madre / Padre">Madre / Padre</option>
                            <option value="Tutor Legal">Tutor Legal</option>
                            <option value="Abuelo(a)">Abuelo(a)</option>
                            <option value="Hermano(a) Mayor">Hermano(a) Mayor</option>
                            <option value="Otro">Otro</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 3: DIRECCIÓN Y DOMICILIO */}
                <div className="bg-slate-800/80 border border-slate-700 rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-xl space-y-5 flex flex-col justify-between">
                  <div className="space-y-5">
                    <div className="flex items-center gap-3 pb-3.5 border-b border-slate-700/80">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white flex-shrink-0 ${
                        level === 'prepa' ? 'bg-ipsur-pink-600' : 'bg-sky-600'
                      }`}>
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block">
                          {level === 'prepa' ? 'Paso 03 · Opcional' : 'Paso 02 · Opcional'}
                        </span>
                        <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                          Dirección y Domicilio de Residencia
                        </h3>
                      </div>
                    </div>

                    <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${level === 'universidad' ? 'lg:grid-cols-4' : ''}`}>
                      <div className={`md:col-span-2 ${level === 'universidad' ? 'lg:col-span-2' : ''}`}>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">
                          Calle, Número Exterior e Interior (Opcional)
                        </label>
                        <input
                          type="text"
                          value={formData.street}
                          onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                          placeholder="Ej. Calle 12 Norte Mza 45 Lote 3"
                          className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">
                          Colonia / Fraccionamiento
                        </label>
                        <input
                          type="text"
                          value={formData.colonia}
                          onChange={(e) => setFormData({ ...formData, colonia: e.target.value })}
                          placeholder="Ej. Centro / Villas del Sol"
                          className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">
                          Ciudad / Municipio
                        </label>
                        <input
                          type="text"
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          placeholder="Playa del Carmen"
                          className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* STEP 4: CARGA Y COMPRESIÓN DE DOCUMENTOS (100% OPCIONAL) */}
              <div className="bg-slate-800/80 border border-slate-700 rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-xl space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3.5 border-b border-slate-700/80">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white flex-shrink-0">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                          {level === 'prepa' ? 'Paso 04' : 'Paso 03'}
                        </span>
                        <span className="text-[10px] font-black uppercase text-pink-300 bg-pink-950/80 border border-pink-800/80 px-2 py-0.5 rounded-full">
                          100% Opcional
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-lg font-bold text-white leading-snug mt-0.5">
                        Carga y Compresión de Documentos
                      </h3>
                    </div>
                  </div>

                  <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-800/80 px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 self-start md:self-center flex-shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Compresión Automática Activa</span>
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-sky-400 flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>¿No tienes tus documentos a la mano?</strong> Puedes generar tu ficha con QR ahora mismo sin subir archivos y llevarlos en físico cuando acudas al plantel. Si los subes aquí, se comprimen automáticamente para agilizar tu inscripción.
                  </span>
                </div>

                {/* Document Upload Cards Grid (Even symmetry on Tablet: odd 5th card spans full 2 cols) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {docConfig.map((doc, idx) => {
                    const uploaded = documents[doc.id];
                    const isCompressing = uploaded?.isCompressing;
                    const isOddLast = docConfig.length % 2 === 1 && idx === docConfig.length - 1;

                    return (
                      <div 
                        key={doc.id}
                        className={`rounded-2xl p-4 sm:p-5 border transition-all flex flex-col justify-between gap-3 ${
                          isOddLast ? 'md:col-span-2' : ''
                        } ${
                          uploaded?.dataUrl 
                            ? 'bg-slate-900/90 border-emerald-600/70 shadow-md shadow-emerald-950/20' 
                            : 'bg-slate-900/60 border-slate-700/90 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                              <span className="truncate">{doc.label.replace(' (Opcional)', '')}</span>
                              {uploaded?.dataUrl && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                              )}
                            </h4>
                            <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                              {doc.desc}
                            </p>
                          </div>
                          <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-md flex-shrink-0 ${
                            uploaded?.dataUrl
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-slate-800 text-slate-400 border border-slate-700'
                          }`}>
                            {uploaded?.dataUrl ? 'Listo' : 'Opcional'}
                          </span>
                        </div>

                        {/* Compression status / stats */}
                        {uploaded?.dataUrl && (
                          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] space-y-1">
                            <div className="flex items-center justify-between gap-2 text-slate-300">
                              <span className="truncate font-mono text-[10px] text-slate-400">
                                {uploaded.name}
                              </span>
                              <span className="text-emerald-400 font-bold flex-shrink-0">
                                Optimizado {uploaded.uploadedAt}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                              <span className="text-slate-500">
                                Original: {formatSize(uploaded.originalSize)}
                              </span>
                              <span className="text-emerald-400 font-bold">
                                Comprimido: {formatSize(uploaded.compressedSize)}
                              </span>
                              {uploaded.originalSize > uploaded.compressedSize && (
                                <span className="text-pink-300 font-bold">
                                  (-{Math.round((1 - uploaded.compressedSize / uploaded.originalSize) * 100)}%)
                                </span>
                              )}
                            </div>
                          </div>
                        )}

                        {/* File input button */}
                        <div>
                          <label className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                            uploaded?.dataUrl 
                              ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600'
                              : 'bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600 text-white border border-slate-600 shadow-sm'
                          }`}>
                            <Camera className="w-3.5 h-3.5 text-ipsur-pink-400 flex-shrink-0" />
                            <span>
                              {isCompressing 
                                ? 'Comprimiendo archivo...' 
                                : uploaded?.dataUrl 
                                ? 'Cambiar archivo' 
                                : 'Subir o Tomar Foto'}
                            </span>
                            <input
                              type="file"
                              accept="image/*,application/pdf"
                              disabled={isCompressing}
                              onChange={(e) => handleFileUpload(doc.id, e.target.files?.[0])}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SUBMISSION BUTTON */}
              <div className="bg-slate-950/90 border border-slate-800 rounded-2xl sm:rounded-3xl p-5 sm:p-7 flex flex-col md:flex-row items-center justify-between gap-5 shadow-2xl">
                <div className="space-y-1 text-center md:text-left">
                  <h4 className="text-base sm:text-lg font-bold text-white">¿Listo para generar tu Ficha Oficial?</h4>
                  <p className="text-xs text-slate-400">
                    Tu ficha se generará de inmediato con Folio y Código QR listo para captura o impresión, aun si no subiste documentos.
                  </p>
                  <p className="text-[11px] text-slate-400 pt-1">
                    Al enviar tu solicitud, aceptas el{' '}
                    <button
                      type="button"
                      onClick={() => openLegalModal('privacy')}
                      className="text-pink-300 hover:text-pink-200 underline cursor-pointer font-semibold"
                    >
                      Aviso de Privacidad
                    </button>
                    ,{' '}
                    <button
                      type="button"
                      onClick={() => openLegalModal('use')}
                      className="text-pink-300 hover:text-pink-200 underline cursor-pointer font-semibold"
                    >
                      Términos de Uso
                    </button>{' '}
                    y{' '}
                    <button
                      type="button"
                      onClick={() => openLegalModal('service')}
                      className="text-pink-300 hover:text-pink-200 underline cursor-pointer font-semibold"
                    >
                      Términos de Servicio
                    </button>
                    .
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isCompressingAny || isSubmittingForm}
                  className="w-full md:w-auto px-7 py-4 rounded-2xl bg-gradient-to-r from-ipsur-pink-600 via-pink-600 to-rose-600 hover:from-ipsur-pink-500 hover:to-rose-500 text-white font-black text-xs sm:text-sm tracking-wide shadow-xl shadow-ipsur-pink-600/30 flex items-center justify-center gap-2.5 transition transform hover:-translate-y-0.5 cursor-pointer disabled:opacity-50 flex-shrink-0"
                >
                  <FileCheck className="w-4 h-4 text-pink-200 flex-shrink-0" />
                  <span>{isSubmittingForm ? 'Generando Ficha...' : 'Generar Ficha con QR'}</span>
                  <ArrowRight className="w-4 h-4 flex-shrink-0" />
                </button>
              </div>

            </form>
          </div>
        ) : (
          /* ======================================================== */
          /* CASE 2: THE OFFICIAL FICHA DE PREINSCRIPCIÓN (VOUCHER)    */
          /* ======================================================== */
          <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
            
            {/* Top Success Banner with Visual Instructions */}
            <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 border-2 border-emerald-500/80 rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 text-left">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 shadow-lg shadow-emerald-500/30 animate-pulse">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
                      Ficha Generada con Éxito
                    </span>
                    <span className="text-[10px] bg-emerald-900/80 text-emerald-200 border border-emerald-700 px-2 py-0.5 rounded font-mono font-bold">
                      Folio: {completedVoucher.folio}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    ¡Toma una foto o captura a la ficha de abajo!
                  </h3>
                  <p className="text-xs text-slate-300">
                    Preséntala en la escuela junto con tus documentos para concluir tu inscripción en minutos.
                  </p>
                </div>
              </div>

              {/* Action Buttons Toolbar */}
              <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
                <button
                  type="button"
                  onClick={triggerScreenshotGuide}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-ipsur-pink-600 to-rose-600 hover:from-ipsur-pink-500 hover:to-rose-500 text-white font-bold text-xs shadow-md transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>Tomar Foto / Captura</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-4 py-2.5 rounded-xl bg-white text-slate-900 font-bold text-xs hover:bg-slate-100 transition shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Imprimir / PDF</span>
                </button>

                <button
                  type="button"
                  onClick={shareWhatsApp}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Enviar a WhatsApp</span>
                </button>
              </div>
            </div>

            {/* ======================================================== */}
            {/* THE PRINTABLE / SCREENSHOTABLE FICHA CARD                */}
            {/* ======================================================== */}
            <div 
              id="ficha-credencial"
              className={`bg-white text-slate-900 rounded-3xl p-6 sm:p-10 border-4 transition-all duration-300 shadow-2xl relative overflow-hidden font-sans ${
                screenshotHighlight 
                  ? 'border-ipsur-pink-500 ring-8 ring-pink-500/20 scale-[1.01]' 
                  : 'border-slate-300'
              }`}
            >
              {/* Screenshot Frame Guide Banner (Only shows when clicking Tomar Captura) */}
              {screenshotHighlight && (
                <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-ipsur-pink-600 text-white text-[11px] font-bold px-4 py-1 rounded-full shadow-lg z-20 flex items-center gap-1.5 animate-bounce">
                  <Camera className="w-3.5 h-3.5" />
                  <span>📸 ¡Listo! Toma tu captura de pantalla o foto a este recuadro ahora</span>
                </div>
              )}

              {/* Institutional Watermark background */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.045] pointer-events-none">
                <img 
                  src={completedVoucher.level === 'universidad' ? '/logo-iups.png' : '/logo-ipsur.png'} 
                  alt="Watermark" 
                  className="w-96 h-96 object-contain" 
                />
              </div>

              {/* Ficha Header */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b-2 border-slate-200">
                <div className="flex items-center gap-4 text-left">
                  <div className="w-40 h-16 flex items-center justify-center flex-shrink-0">
                    <img 
                      src={completedVoucher.level === 'universidad' ? '/logo-iups.png' : '/logo-ipsur.png'} 
                      alt="Logo Oficial" 
                      className="w-full h-full object-contain" 
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-ipsur-pink-600 block">
                      FICHA INSTITUCIONAL DE PREINSCRIPCIÓN
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-display">
                      {completedVoucher.institution}
                    </h3>
                    <span className="text-xs text-slate-500 block">
                      {completedVoucher.levelTitle} · Campus Playa del Carmen
                    </span>
                  </div>
                </div>

                {/* Unique Folio Stamp */}
                <div className="bg-slate-900 text-white p-4 rounded-2xl text-center shadow-lg border border-slate-800 flex-shrink-0">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block mb-1">
                    FOLIO ASIGNADO
                  </span>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-xl sm:text-2xl font-mono font-black text-ipsur-pink-400">
                      {completedVoucher.folio}
                    </span>
                    <button
                      type="button"
                      onClick={copyFolioToClipboard}
                      className="text-slate-400 hover:text-white transition cursor-pointer p-1"
                      title="Copiar Folio"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                  <span className="text-[10px] text-slate-400 block mt-1">
                    Emisión: {completedVoucher.date} · {completedVoucher.time}
                  </span>
                </div>
              </div>

              {/* Grid: QR Code & Detailed Student Data */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 my-6 items-center">
                
                {/* QR Code Presentation (Col 4) */}
                <div className="md:col-span-4 bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-5 flex flex-col items-center justify-center text-center">
                  <div className="w-36 h-36 bg-white p-2 rounded-xl border border-slate-200 shadow-inner flex items-center justify-center">
                    {/* Render high-res QR code image with encoded Folio verification URL */}
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(`https://ipsur-educore.vercel.app?folio=${completedVoucher.folio}&alumno=${completedVoucher.formData.studentName}&nivel=${completedVoucher.level}`)}`}
                      alt="Código QR de Validación Institucional"
                      className="w-full h-full object-contain"
                      loading="eager"
                    />
                  </div>
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider mt-2.5">
                    CÓDIGO QR INSTITUCIONAL
                  </span>
                  <span className="text-[11px] font-bold text-slate-800">
                    Escanear en Ventanilla
                  </span>
                </div>

                {/* Student and Program Registration Information (Col 8) */}
                <div className="md:col-span-8 space-y-3 text-left">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Nombre del Aspirante</span>
                      <strong className="text-sm font-black text-slate-900 block mt-0.5">
                        {completedVoucher.formData.studentName}
                      </strong>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">CURP del Aspirante</span>
                      <strong className="text-xs font-mono font-bold text-slate-900 block mt-0.5">
                        {completedVoucher.formData.curp || 'Pendiente de cotejo'}
                      </strong>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Programa Seleccionado</span>
                      <strong className="text-xs font-bold text-ipsur-pink-600 block mt-0.5">
                        {completedVoucher.formData.program}
                      </strong>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Modalidad de Estudio</span>
                      <strong className="text-xs font-bold text-sky-700 block mt-0.5">
                        {completedVoucher.formData.modality}
                      </strong>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Teléfono / WhatsApp</span>
                      <strong className="text-xs font-semibold text-slate-800 block mt-0.5">
                        {completedVoucher.formData.studentPhone}
                      </strong>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Domicilio Registrado</span>
                      <strong className="text-xs font-semibold text-slate-800 block mt-0.5 truncate">
                        {completedVoucher.formData.street || 'Domicilio no especificado'}, {completedVoucher.formData.city}
                      </strong>
                    </div>
                  </div>

                  {/* Tutor information if Prepa */}
                  {completedVoucher.level === 'prepa' && completedVoucher.formData.tutorName && (
                    <div className="bg-pink-50/70 border border-pink-200 p-3 rounded-xl text-xs flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-ipsur-pink-700 block">
                          Tutor Responsable ({completedVoucher.formData.tutorRelationship})
                        </span>
                        <span className="font-bold text-slate-900">{completedVoucher.formData.tutorName}</span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-600">{completedVoucher.formData.tutorPhone || 'Sin teléfono extra'}</span>
                    </div>
                  )}
                </div>

              </div>

              {/* Uploaded Documents List or In-Person Pending Notice */}
              <div className="border-t-2 border-slate-200 pt-4 text-left">
                <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-2">
                  Estado de Documentación Digital:
                </span>
                
                {completedVoucher.hasUploadedDocs ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                    {completedVoucher.uploadedDocs.map((doc, dIdx) => (
                      <div key={dIdx} className="bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <div className="overflow-hidden">
                          <span className="text-[11px] font-bold text-emerald-950 block truncate">{doc.label}</span>
                          <span className="text-[9px] font-mono text-emerald-700">Comprimido: {formatSize(doc.compressedSize)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-amber-50 border border-amber-200 p-3 rounded-2xl flex items-center gap-2.5 text-xs text-amber-900">
                    <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>
                      <strong>Documentación en línea opcional:</strong> No adjuntaste archivos digitales en este paso. Tu prerregistro y folio ya están confirmados en el sistema; solo deberás presentar tus documentos en físico al momento de acudir a las instalaciones de la escuela para concluir tu inscripción.
                    </span>
                  </div>
                )}
              </div>

              {/* Instructions Box for Student */}
              <div className="mt-6 bg-slate-900 text-white rounded-2xl p-4 sm:p-5 text-left text-xs space-y-2 border border-slate-800">
                <div className="flex items-center gap-2 font-bold text-pink-300">
                  <Camera className="w-4 h-4" />
                  <span>Pasos para Concluir tu Inscripción Oficial con esta Ficha:</span>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-300 text-[11px] leading-relaxed">
                  <li><strong>Toma una foto o captura de pantalla a esta ficha</strong> con tu teléfono celular o descárgala en PDF.</li>
                  <li>Preséntate en nuestras instalaciones: <strong className="text-white">{INSTITUTIONAL_CAMPUS.address}</strong> (Horario: Lunes a Viernes 8:00 a 19:00 hrs, Sábados 8:00 a 15:00 hrs).</li>
                  <li>Muestra este <strong>Código QR y Folio</strong> en ventanilla junto con tus documentos originales para cotejo y asignación de matrícula definitiva.</li>
                </ol>
              </div>

              {/* Bottom Stamp Bar */}
              <div className="mt-6 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] text-slate-500">
                <span>RVOE SEP Oficial · {completedVoucher.institution}</span>
                <span>Ficha generada por el Sistema Integral EDUCORE</span>
              </div>
            </div>

            {/* Bottom Action under Voucher (clean reset without duplicating top toolbar buttons) */}
            <div className="flex items-center justify-center pt-2">
              <button
                type="button"
                onClick={resetForm}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-xs transition flex items-center gap-2 cursor-pointer border border-slate-700"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Realizar Otro Prerregistro</span>
              </button>
            </div>

          </div>
        )}

      </div>
    </section>
  );
}