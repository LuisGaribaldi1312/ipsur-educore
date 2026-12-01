// Datos Institucionales Oficiales de IPSUR (Prepa) e IUPS (Universidad)
// Obtenidos de las plataformas oficiales de Playa del Carmen, Quintana Roo
// Adaptados a la nueva identidad: IPSUR (Prepa) e IUPS (Instituto Universitario Peninsular del Sur)

export const INSTITUTIONAL_CAMPUS = {
  city: 'Playa del Carmen, Quintana Roo, México',
  state: 'Quintana Roo',
  zone: 'Riviera Maya',
  address: 'Calle 6 Norte entre 20 y 25 (Esq. Ave. 25), Colonia Centro, C.P. 77710 / 77712',
  schedule: 'Lunes a Viernes de 8:00 a 19:00 hrs · Sábados de 8:00 a 15:00 hrs',
  generalEmail: 'admisiones@ipsur.com.mx',
  supportEmail: 'soporte.educore@ipsur.edu.mx'
};

export const PREPA_DATA = {
  name: 'Prepa IPSUR',
  institution: 'Instituto Peninsular del Sur',
  acronym: 'IPSUR',
  badge: 'Nivel Medio Superior · Bachillerato SEP',
  logo: '/logo-ipsur.png',
  slogan: 'La educación es el camino · Excelencia académica con sentido humano',
  subSlogan: 'Educamos para el futuro, formamos para la vida.',
  rvoe: 'Acuerdo No. 202664BA',
  phone: '+52 (984) 121-0233',
  whatsapp: '529843238984',
  whatsappDisplay: '+52 (984) 323-8984',
  email: 'admisiones@ipsur.com.mx',
  location: 'Calle 6 entre 20 y 25, Col. Centro, Playa del Carmen, Q. Roo',
  
  description: 'Creada como una institución enfocada al sector educativo Medio Superior en Playa del Carmen, que busca la integración de jóvenes para adquirir los mejores estándares educativos y ser competitivos en las diferentes áreas académicas y profesionales.',
  
  mision: 'Formar permanentemente a nuestros estudiantes para que desarrollen habilidades tecnológicas, académicas y profesionales a través del conocimiento.',
  vision: 'Consolidar nuestra posición como una institución educativa de excelente calidad, cuyos egresados manifiesten altos valores éticos y una sólida formación académica que les permita incorporarse con éxito al campo laboral y a la educación superior.',
  principle: 'Una Institución centrada en las personas, no en los diplomas, con valores sólidos y una conciencia crítica.',

  values: [
    { title: 'Empatía y Solidaridad', desc: 'Comprender y acompañar las necesidades de cada estudiante.' },
    { title: 'Integridad y Ética', desc: 'Actuar con rectitud y compromiso social en cada momento.' },
    { title: 'Resiliencia', desc: 'Capacidad para superar adversidades y crecer ante los retos.' },
    { title: 'Gratitud y Hermandad', desc: 'Reconocer el esfuerzo colectivo y fomentar un ambiente fraterno.' },
    { title: 'Iniciativa y Liderazgo', desc: 'Impulsar proyectos transformadores para la Riviera Maya.' }
  ],

  modalities: [
    {
      id: 'online-presencial',
      title: 'Prepa 100% en Línea con Asesorías Presenciales',
      subtitle: 'Campus Virtual EDUCORE + Acompañamiento en Plantel',
      duration: '2 años (6 cuatrimestres)',
      desc: 'Estudia tu bachillerato totalmente en línea desde tu celular, tableta o computadora con validez oficial SEP bajo el Acuerdo No. 202664BA. Cuentas con asesorías presenciales personalizadas en nuestro plantel del centro de Playa del Carmen.',
      highlights: [
        'Plataforma optimizada para celulares y computadoras 24/7',
        'Asesorías presenciales individuales y en grupo en el plantel',
        'Acuerdo oficial SEP No. 202664BA con validez nacional',
        'Boletas oficiales, kárdex y seguimiento escolar en tiempo real'
      ]
    }
  ],

  programs: [
    {
      id: 'prepa-dibujo',
      name: 'Bachillerato en Dibujo Arquitectónico y de Construcción',
      duration: '2 Años (6 Cuatrimestres)',
      type: 'Técnico en Infraestructura',
      badge: 'AutoCAD, Revit & Edificación',
      desc: 'Fusiona la formación media superior con una especialización técnica de alta demanda en la Riviera Maya. Desarrolla destrezas en representación gráfica de proyectos arquitectónicos, normatividad de obra y cálculo de materiales.',
      skills: [
        'Dibujo técnico asistido por computadora (CAD / Revit)',
        'Interpretación de planos estructurales e hidrosanitarios',
        'Materiales de construcción y mecánica de suelos',
        'Maquetación física, virtual y supervisión técnica de obra'
      ],
      careerPath: 'Arquitectura, Ingeniería Civil, Diseño de Interiores, Urbanismo'
    },
    {
      id: 'prepa-comunicacion',
      name: 'Bachillerato en Comunicación',
      duration: '2 Años (6 Cuatrimestres)',
      type: 'Técnico Especializado',
      badge: 'Medios y Producción Digital',
      desc: 'Enfocado en medios digitales, producción audiovisual (radio, TV, cine, streaming), periodismo, redes sociales y relaciones públicas. Desarrolla competencias para crear, editar y difundir contenidos con alto impacto.',
      skills: [
        'Fotografía profesional, guionismo y edición digital',
        'Manejo de laboratorios de cómputo, audio y video',
        'Gestión estratégica de redes sociales y streaming',
        'Comunicación asertiva y relaciones públicas institucionales'
      ],
      careerPath: 'Periodismo, Comunicación, Mercadotecnia, Cine y Medios Digitales'
    },
    {
      id: 'prepa-administracion',
      name: 'Bachillerato en Administración',
      duration: '2 Años (6 Cuatrimestres)',
      type: 'Económico-Administrativo',
      badge: 'Formación Dual & Empresas',
      desc: 'Prepara al estudiante en áreas económico-administrativas y de gestión empresarial. Combina formación general de bachillerato con competencias profesionales técnicas en Recursos Humanos, Contabilidad y Mercadotecnia.',
      skills: [
        'Fundamentos de contabilidad y finanzas empresariales',
        'Gestión de personal y talento humano',
        'Atención al cliente, ventas y marketing digital',
        'Manejo de software administrativo y ofimática avanzada'
      ],
      careerPath: 'Administración, Contaduría, Finanzas, Negocios Internacionales'
    }
  ],

  admissionSteps: [
    {
      step: 1,
      title: 'Envío de Documentación',
      desc: 'Acta de nacimiento, CURP, certificado o constancia de secundaria, comprobante de domicilio e identificación del tutor.'
    },
    {
      step: 2,
      title: 'Entrevista o Visita Guiada',
      desc: 'Conoce nuestras instalaciones en el centro de Playa del Carmen o programa una sesión virtual de orientación vocacional.'
    },
    {
      step: 3,
      title: 'Inscripción y Asignación',
      desc: 'Entrega final, pago de cuota accesible y entrega de credenciales del Campus Virtual EDUCORE.'
    }
  ],

  requirements: [
    'Acta de Nacimiento (original y 2 copias)',
    'CURP formato actualizado',
    'Certificado de Secundaria o constancia oficial de terminación',
    'Comprobante de domicilio reciente (luz, agua o predial)',
    'Identificación oficial de padre, madre o tutor',
    'Certificado médico con tipo de sangre',
    '4 fotografías tamaño infantil (blanco y negro o color)'
  ]
};

export const IUPS_DATA = {
  name: 'IUPS Universidad',
  institution: 'Instituto Universitario Peninsular del Sur',
  acronym: 'IUPS',
  badge: 'Educación Superior · Licenciatura e Ingenierías',
  logo: '/logo-iups.png',
  slogan: 'Ciencia con Valores · Formamos Líderes para el Futuro',
  subSlogan: '¡Estudia tu licenciatura o ingeniería sin tener que dejar de trabajar!',
  rvoe: 'RVOE Oficial SEP (en trámite)',
  phone: '+52 (984) 362-3473',
  whatsapp: '529843623473',
  whatsappDisplay: '+52 (984) 362-3473',
  email: 'admisiones@ipsur.com.mx',
  location: 'Calle 6 Norte con Ave. 25, Col. Centro, Playa del Carmen, Q. Roo, C.P. 77712',

  description: 'El Instituto Universitario Peninsular del Sur (IUPS) representa la evolución de la educación superior en Playa del Carmen y la Riviera Maya. Brindamos carreras universitarias e ingenierías con modelo ejecutivo y virtual, diseñadas para estudiantes y profesionistas que trabajan.',

  mision: 'Formar profesionistas e investigadores íntegros, competitivos y éticos, con sentido de responsabilidad social y excelencia científica, dotados de herramientas prácticas para liderar organizaciones y transformar positivamente el entorno productivo de la Riviera Maya y México.',
  
  vision: 'Consolidarnos como la institución universitaria de mayor prestigio en Quintana Roo y el sureste mexicano, reconocida por la pertinencia laboral de sus egresados, la flexibilidad ejecutiva para quienes trabajan y el respaldo oficial SEP.',

  philosophy: 'Ciencia con Valores: La formación profesional de vanguardia adquiere verdadero sentido cuando se orienta al beneficio de la sociedad, la justicia, la verdad y el bienestar colectivo.',

  history: 'Fundada para responder al dinamismo de Playa del Carmen y la Península de Yucatán, IUPS nace para garantizar que cualquier persona con aspiraciones de superación pueda cursar una licenciatura o ingeniería sin sacrificar su empleo o familia.',

  values: [
    { title: 'Ética y Honestidad', desc: 'Rigor moral y transparencia en cada decisión académica y profesional.' },
    { title: 'Excelencia y Rigor', desc: 'Cátedra universitaria de alto nivel con profesores capacitados.' },
    { title: 'Responsabilidad Social', desc: 'Compromiso con el desarrollo comunitario y sustentable de la Riviera Maya.' },
    { title: 'Flexibilidad e Innovación', desc: 'Adaptación a las necesidades reales del estudiante que trabaja.' },
    { title: 'Liderazgo con Humanismo', desc: 'Formamos líderes conscientes del impacto de sus decisiones.' }
  ],

  welcomeDirector: {
    title: 'Mensaje de Dirección Universitaria',
    quote: 'Elegir dónde formarte es decidir quién quieres ser. En el Instituto Universitario Peninsular del Sur (IUPS) no solo abrimos aulas; abrimos puertas al éxito profesional en perfecto equilibrio con tu vida laboral y familiar.',
    body: 'Nuestra comunidad universitaria se cimenta en la filosofía Ciencia con Valores, donde el respaldo de la SEP garantiza que cada paso que des con nosotros tenga validez y propósito. Tu experiencia previa es valorada y tu ambición es nuestro motor.'
  },

  advantages: [
    {
      title: 'Modalidad Ejecutiva & En Línea',
      desc: 'Elige el modelo que mejor se acomode a tus tiempos: semipresencial sabatino, nocturno o 100% digital a través de EDUCORE.',
      icon: 'Laptop'
    },
    {
      title: 'Grupos Reducidos',
      desc: 'Atención personalizada para maximizar el rendimiento académico y facilitar el networking entre colegas y docentes.',
      icon: 'Users'
    },
    {
      title: 'Respaldo Institucional SEP',
      desc: 'Programas educativos estructurados conforme a los lineamientos oficiales de la Secretaría de Educación Pública.',
      icon: 'ShieldCheck'
    },
    {
      title: 'Cuerpo Docente con Experiencia Real',
      desc: 'Aprende de catedráticos con trayectoria activa y probada en el sector empresarial, industrial y educativo.',
      icon: 'GraduationCap'
    }
  ],

  academicOffer: {
    licenciaturas: [
      {
        id: 'lic-pedagogia',
        name: 'Licenciatura en Pedagogía',
        area: 'Educación y Humanidades',
        duration: '3 años (9 cuatrimestres)',
        modality: 'Mixta / Ejecutiva / En Línea',
        desc: 'Diseño curricular, psicología del aprendizaje, gestión escolar y tecnologías pedagógicas digitales para todos los niveles formativos.',
        field: 'Dirección escolar, diseño instruccional, docencia y capacitación'
      }
    ],

    ingenierias: [
      {
        id: 'ing-civil',
        name: 'Ingeniería Civil',
        area: 'Construcción e Infraestructura',
        duration: '3 años y 4 meses (10 cuatrimestres)',
        modality: 'Mixta / Ejecutiva',
        desc: 'Cálculo estructural, mecánica de suelos, hidráulica, vías terrestres, topografía y dirección de proyectos de edificación y urbanismo.',
        field: 'Constructoras, obra pública, cálculo estructural, gerencia de proyectos'
      },
      {
        id: 'ing-electrica',
        name: 'Ingeniería Eléctrica',
        area: 'Energía y Sistemas',
        duration: '3 años y 4 meses (10 cuatrimestres)',
        modality: 'Mixta / Ejecutiva',
        desc: 'Sistemas de potencia eléctrica, subestaciones, energías renovables, automatización industrial e instalaciones de alta/baja tensión.',
        field: 'Plantas industriales, CFE, consultoría energética, proyectos solares y eólicos'
      },
      {
        id: 'ing-mecanica-automotriz',
        name: 'Ingeniería en Mecánica Automotriz',
        area: 'Nuevas Carreras 2026',
        duration: '3 años y 4 meses (10 cuatrimestres)',
        modality: 'Mixta / Ejecutiva',
        desc: 'Diagnóstico electrónico computarizado, trenes motrices híbridos y eléctricos, termodinámica y gestión de centros de servicio automotriz.',
        field: 'Industria automotriz, agencias oficiales, centros de diagnóstico y flotas'
      }
    ],

    maestrias: []
  },

  requirements: [
    'Certificado de Bachillerato legalizado (original y 2 copias)',
    'Acta de Nacimiento original',
    'CURP formato oficial actualizado',
    'Comprobante de domicilio reciente',
    'Identificación oficial vigente (INE o Pasaporte)',
    '4 fotografías tamaño infantil (blanco y negro o color)'
  ],

  admissionRequirements: [
    'Certificado de Bachillerato legalizado (original y 2 copias)',
    'Acta de Nacimiento original',
    'CURP formato oficial actualizado',
    'Comprobante de domicilio reciente',
    'Identificación oficial vigente (INE o Pasaporte)',
    '4 fotografías tamaño infantil (blanco y negro o color)'
  ]
};

export const FAQ_DATA = [
  {
    q: '¿Los estudios de Prepa IPSUR y Universidad IUPS tienen validez oficial ante la SEP?',
    a: 'Sí. El Bachillerato de Prepa IPSUR cuenta con el Acuerdo oficial RVOE No. 202664BA avalado por la Secretaría de Educación Pública (SEP). Asimismo, las carreras universitarias de IUPS cuentan con respaldo y apego normativo ante las autoridades educativas oficiales.'
  },
  {
    q: '¿Cómo funciona la separación entre el portal de Prepa IPSUR y el de Universidad IUPS?',
    a: 'Cada nivel educativo cuenta con su propio entorno digital independiente. Los alumnos de Prepa IPSUR ingresan al portal de bachillerato y no ven contenidos universitarios; mientras que los alumnos de IUPS ingresan a su portal universitario sin mezclarse con la prepa. Únicamente los directivos (Rector, Directores y Coordinación) cuentan con acceso dual para supervisar ambos campus.'
  },
  {
    q: '¿Puedo estudiar trabajando?',
    a: 'Por supuesto. Prepa IPSUR se imparte 100% en línea con asesorías presenciales para avanzar a tu propio ritmo, y Universidad IUPS ofrece esquemas ejecutivos cuatrimestrales diseñados para quienes laboran.'
  },
  {
    q: '¿Dónde están ubicadas las instalaciones físicas?',
    a: 'Nuestro campus central se encuentra en pleno corazón de Playa del Carmen, Quintana Roo: Calle 6 Norte entre Avenida 20 y 25 (esquina Avenida 25), Colonia Centro. Contamos con aulas climatizadas, laboratorios de cómputo, cabina de medios y áreas de atención escolar.'
  },
  {
    q: '¿Cómo se realizan los pagos de inscripción y colegiaturas?',
    a: 'Contamos con múltiples opciones seguras: transferencia electrónica SPEI, pago con tarjeta de débito/crédito, ventanilla bancaria y atención directa en la caja escolar del plantel, con registro y comprobante digital inmediato en el portal.'
  }
];
