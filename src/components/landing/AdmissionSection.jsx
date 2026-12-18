import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  FileText, 
  CheckCircle2, 
  Send, 
  MessageCircle, 
  Phone, 
  Mail, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  GraduationCap,
  BookOpen,
  MapPin,
  Clock,
  Check,
  ClipboardList,
  UploadCloud,
  KeyRound
} from 'lucide-react';
import { PREPA_DATA, IUPS_DATA, INSTITUTIONAL_CAMPUS } from '../../data/institutionalLandingData';

export default function AdmissionSection() {
  const { showToast, goToPortalApp } = useApp();

  const [selectedLevel, setSelectedLevel] = useState('prepa'); // 'prepa' | 'universidad'
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    program: '',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      showToast('Formulario Incompleto', 'Por favor ingresa tu nombre y número de teléfono.', 'error');
      return;
    }

    setIsSubmitted(true);
    showToast(
      '¡Solicitud Recibida!', 
      `Gracias ${formData.name}. Un asesor académico de ${selectedLevel === 'prepa' ? 'Prepa IPSUR' : 'IUPS Universidad'} se comunicará contigo vía WhatsApp a la brevedad.`,
      'success'
    );
  };

  const openWhatsApp = () => {
    const targetData = selectedLevel === 'prepa' ? PREPA_DATA : IUPS_DATA;
    const text = encodeURIComponent(
      `Hola, me gustaría solicitar informes para ingresar a ${targetData.name} (${targetData.institution}). Mi nombre es ${formData.name || 'un aspirante interesado'}. Programa de interés: ${formData.program || 'general'}.`
    );
    window.open(`https://wa.me/${targetData.whatsapp}?text=${text}`, '_blank');
  };

  return (
    <section id="admisiones" className="py-16 sm:py-24 bg-slate-50 border-b border-slate-200 select-none">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
        
        {/* Section Header */}
        <div className="text-center max-w-4xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pink-50 border border-pink-200 text-ipsur-pink-700 text-xs font-bold mb-3 shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-ipsur-pink-600" />
            <span>Admisiones Ciclo 2026-2027</span>
          </div>

          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight font-display">
            Inscríbete en 3 Sencillos Pasos 100% en Línea
          </h2>

          <p className="mt-3 text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            Sin examen de admisión y con inicio de clases continuo. Comienza tu preparación en Prepa IPSUR o IUPS Universidad hoy mismo:
          </p>
        </div>

        {/* 3 Step Process Connected Stepper (Timeline rows on Phone/Tablet vertical, 3-col connected cards on Tablet horizontal & Desktop) */}
        <div className="relative mb-14 sm:mb-16 max-w-6xl mx-auto">
          {/* Desktop / Landscape Tablet Connecting Progress Line */}
          <div className="hidden lg:block absolute top-14 left-[16.5%] right-[16.5%] h-0.5 bg-gradient-to-r from-ipsur-pink-400 via-sky-500 to-emerald-500 opacity-40 pointer-events-none z-0" />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-7 relative z-10">
            {[
              {
                num: '01',
                stepLabel: 'Paso 1',
                title: 'Registro y Asesoría Vocacional',
                desc: 'Completa tus datos en el módulo de preinscripción o contáctanos por WhatsApp oficial. Un asesor te explicará plan de estudios, modalidades y beca disponible.',
                benefit: 'Respuesta inmediata en minutos',
                icon: ClipboardList,
                topBar: 'from-ipsur-pink-600 to-rose-500',
                badgeBg: 'bg-gradient-to-br from-ipsur-pink-600 to-rose-600 text-white shadow-ipsur-pink-600/25',
                pillClass: 'bg-pink-50 text-ipsur-pink-700 border-pink-200',
                benefitIcon: 'text-ipsur-pink-600'
              },
              {
                num: '02',
                stepLabel: 'Paso 2',
                title: 'Envío Digital de Documentos',
                desc: 'Sube fotografía o PDF legible de tu certificado previo (secundaria para prepa o bachillerato para universidad), acta de nacimiento y CURP, o llévalos al plantel.',
                benefit: 'Trámite 100% digital o presencial',
                icon: UploadCloud,
                topBar: 'from-[#0A1128] to-sky-500',
                badgeBg: 'bg-gradient-to-br from-[#0A1128] to-sky-600 text-white shadow-sky-600/25',
                pillClass: 'bg-sky-50 text-sky-800 border-sky-200',
                benefitIcon: 'text-sky-600'
              },
              {
                num: '03',
                stepLabel: 'Paso 3',
                title: 'Inscripción y Acceso al Portal',
                desc: 'Realiza tu aportación inicial en línea o en banco y recibe de inmediato tu matrícula y clave oficial para entrar a las salas virtuales EDUCORE.',
                benefit: 'Inicio de clases continuo',
                icon: KeyRound,
                topBar: 'from-emerald-600 to-teal-500',
                badgeBg: 'bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-emerald-600/25',
                pillClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                benefitIcon: 'text-emerald-600'
              }
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-200 overflow-hidden flex flex-col justify-between group"
                >
                  {/* Top Color Accent Strip */}
                  <div className={`h-1.5 w-full bg-gradient-to-r ${step.topBar}`} />

                  <div className="p-5 sm:p-6 flex flex-col md:flex-row lg:flex-col md:items-center lg:items-stretch justify-between gap-4 flex-1">
                    {/* Left/Top Step Identity + Text */}
                    <div className="flex flex-col sm:flex-row lg:flex-col items-start gap-4 flex-1 min-w-0">
                      {/* Step Number & Icon Header */}
                      <div className="flex items-center justify-between w-full sm:w-auto lg:w-full gap-3 flex-shrink-0">
                        <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shadow-md ${step.badgeBg} group-hover:scale-105 transition-transform`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div className="flex items-center gap-2 lg:flex-col lg:items-end lg:gap-0.5">
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${step.pillClass}`}>
                            {step.stepLabel}
                          </span>
                          <span className="text-2xl sm:text-3xl font-black font-mono text-slate-200 group-hover:text-slate-300 transition-colors leading-none">
                            {step.num}
                          </span>
                        </div>
                      </div>

                      {/* Title & Description */}
                      <div className="space-y-1.5 min-w-0">
                        <h3 className="text-base sm:text-lg font-black text-slate-900 font-display leading-snug">
                          {step.title}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </div>

                    {/* Benefit Footer Pill (Right-aligned on Tablet md, Bottom-aligned on Mobile & Desktop lg) */}
                    <div className="pt-3 md:pt-0 lg:pt-3.5 border-t md:border-t-0 lg:border-t border-slate-100 md:border-l lg:border-l-0 md:pl-4 lg:pl-0 flex items-center gap-2 text-xs text-slate-700 font-bold flex-shrink-0 md:w-48 lg:w-full">
                      <CheckCircle2 className={`w-4 h-4 flex-shrink-0 ${step.benefitIcon}`} />
                      <span className="leading-snug">{step.benefit}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dual Layout: Requirements Checklist & Official Application Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 max-w-6xl mx-auto items-start">
          
          {/* Left Column: Requirements & Campus Info (2 balanced columns on Tablet md, 1 column on Desktop lg) */}
          <div className="lg:col-span-5 space-y-5">
            
            {/* Level Selector Pills */}
            <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedLevel('prepa')}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 ${
                  selectedLevel === 'prepa'
                    ? 'bg-ipsur-pink-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Prepa IPSUR</span>
              </button>
              
              <button
                type="button"
                onClick={() => setSelectedLevel('universidad')}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 ${
                  selectedLevel === 'universidad'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>IUPS Universidad</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-5">
              {/* Requirements Card */}
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white flex-shrink-0 ${
                    selectedLevel === 'prepa' ? 'bg-ipsur-pink-600' : 'bg-sky-600'
                  }`}>
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Requisitos Oficiales de Admisión
                    </h4>
                    <span className="text-[11px] text-slate-500">
                      {selectedLevel === 'prepa' ? 'Para ingresar a Prepa IPSUR' : 'Para ingresar a IUPS Universidad'}
                    </span>
                  </div>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-600">
                  {(selectedLevel === 'prepa' 
                    ? (PREPA_DATA.requirements || []) 
                    : (IUPS_DATA.requirements || IUPS_DATA.admissionRequirements || [])
                  ).map((req, rIdx) => (
                    <li key={rIdx} className="flex items-start gap-2.5">
                      <Check className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                        selectedLevel === 'prepa' ? 'text-ipsur-pink-500' : 'text-sky-500'
                      }`} />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Campus Physical Address Card */}
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-3 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5 text-xs font-bold text-slate-900">
                    <MapPin className="w-4 h-4 text-ipsur-pink-600 flex-shrink-0" />
                    <span>Plantel Oficial Playa del Carmen</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {INSTITUTIONAL_CAMPUS.address}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-3 border-t border-slate-100">
                  <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span>{INSTITUTIONAL_CAMPUS.schedule}</span>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Admission Application Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-lg">
            <div className="mb-6">
              <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                selectedLevel === 'prepa' 
                  ? 'bg-pink-50 text-ipsur-pink-700 border border-pink-200' 
                  : 'bg-sky-50 text-sky-700 border border-sky-200'
              }`}>
                Solicitud de Inscripción o Beca
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-2 font-display">
                Comunícate con Admisiones
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Llena el formulario para que un orientador educativo te brinde atención personalizada:
              </p>
            </div>

            {isSubmitted ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-md">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-emerald-900">¡Información Enviada con Éxito!</h4>
                <p className="text-xs text-emerald-800 leading-relaxed max-w-md mx-auto">
                  Hemos registrado tus datos. Si deseas acelerar tu trámite, también puedes iniciar una conversación directa en WhatsApp con nuestro departamento de admisiones.
                </p>
                <button
                  type="button"
                  onClick={openWhatsApp}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Abrir WhatsApp Ahora</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nombre Completo del Aspirante *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ej. Juan Carlos Pérez Morales"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500 transition"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="Ej. (984) 123-4567"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Correo Electrónico
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="correo@ejemplo.com"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Programa de Interés
                  </label>
                  <select
                    value={formData.program}
                    onChange={(e) => setFormData({ ...formData, program: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500 transition bg-white"
                  >
                    <option value="">Selecciona una opción...</option>
                    {selectedLevel === 'prepa' ? (
                      <>
                        <option value="Bachillerato en Dibujo Arquitectónico y de Construcción">Bachillerato en Dibujo Arquitectónico y de Construcción</option>
                        <option value="Bachillerato en Comunicación">Bachillerato en Comunicación</option>
                        <option value="Bachillerato en Administración">Bachillerato en Administración</option>
                      </>
                    ) : (
                      <>
                        <optgroup label="Licenciatura (9 Cuatrimestres)">
                          <option value="Licenciatura en Pedagogía">Licenciatura en Pedagogía</option>
                        </optgroup>
                        <optgroup label="Ingenierías (9 Cuatrimestres)">
                          <option value="Ingeniería Civil">Ingeniería Civil</option>
                          <option value="Ingeniería Eléctrica">Ingeniería Eléctrica</option>
                          <option value="Ingeniería en Mecánica Automotriz">Ingeniería en Mecánica Automotriz</option>
                        </optgroup>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Comentarios o Dudas Adicionales
                  </label>
                  <textarea
                    rows={3}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Escribe aquí si necesitas información de costos, becas o revalidación de materias..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-ipsur-pink-500 transition resize-none"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="w-full sm:flex-1 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-ipsur-pink-600 to-rose-600 hover:from-ipsur-pink-500 hover:to-rose-500 text-white font-extrabold text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Enviar Solicitud</span>
                  </button>

                  <button
                    type="button"
                    onClick={openWhatsApp}
                    className="w-full sm:w-auto py-3.5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Directo</span>
                  </button>
                </div>
              </form>
            )}

          </div>

        </div>

        {/* Enrolled Students Fast Portal Access Bar */}
        <div className="mt-12 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 max-w-4xl mx-auto shadow-xs text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-pink-50 text-ipsur-pink-600 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-800 block">¿Ya eres alumno o docente matriculado?</span>
              <span className="text-[11px] text-slate-500">Ingresa directamente al campus virtual para revisar tareas, boletas y clases en vivo:</span>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => goToPortalApp('prepa')}
              className="px-4 py-2 rounded-xl bg-ipsur-pink-600 hover:bg-ipsur-pink-700 text-white font-bold text-xs shadow-xs transition cursor-pointer"
            >
              Iniciar en Prepa
            </button>
            <button
              type="button"
              onClick={() => goToPortalApp('universidad')}
              className="px-4 py-2 rounded-xl bg-[#0A1128] hover:bg-[#141B41] text-white font-bold text-xs shadow-xs transition cursor-pointer"
            >
              Iniciar en IUPS
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}