// Marco Legal Institucional Oficial — IPSUR (Preparatoria) & IUPS (Universidad)
// Redactado para la protección jurídica integral de la institución académica en México
// (LFPDPPP, Código de Comercio Arts. 89/89 bis, Normatividad SEP/SEQ, Playa del Carmen, Q. Roo)

export const LEGAL_VERSION = 'v1.0-2026';
export const LEGAL_EFFECTIVE_DATE = '1 de diciembre de 2026';

export const LEGAL_INSTITUTIONS = {
  prepaName: 'Instituto Peninsular del Sur (IPSUR)',
  univName: 'Instituto Universitario Peninsular del Sur (IUPS)',
  platformName: 'Plataforma Digital y Campus Virtual EDUCORE',
  address: 'Calle 6 Norte entre Avenida 20 y Avenida 25 (Esq. Ave. 25), Colonia Centro, C.P. 77710 / 77712, Playa del Carmen, Municipio de Solidaridad, Quintana Roo, México',
  email: 'admisiones@ipsur.com.mx',
  supportEmail: 'soporte.educore@ipsur.edu.mx',
  rvoePrepa: 'Acuerdo RVOE No. 202664BA (Bachillerato)',
  jurisdiction: 'Playa del Carmen, Municipio de Solidaridad, Quintana Roo, México'
};

export const LEGAL_DOCUMENTS = {
  privacy: {
    id: 'privacy',
    shortTitle: 'Aviso de Privacidad',
    title: 'Aviso de Privacidad Integral',
    subtitle: 'Protección de Datos Personales conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP)',
    badge: 'LFPDPPP · México',
    version: LEGAL_VERSION,
    effectiveDate: LEGAL_EFFECTIVE_DATE,
    summary: 'Regula la recopilación, almacenamiento, uso, transferencia oficial ante la SEP/SEQ y resguardo de los datos personales de aspirantes, alumnos, padres o tutores, docentes y personal administrativo.',
    sections: [
      {
        number: 'I',
        heading: 'Identidad y Domicilio de los Responsables',
        paragraphs: [
          `El ${LEGAL_INSTITUTIONS.prepaName} y el ${LEGAL_INSTITUTIONS.univName} (en lo sucesivo denominados de forma conjunta o indistinta como "LA INSTITUCIÓN"), con domicilio en ${LEGAL_INSTITUTIONS.address}, son responsables del uso, tratamiento y protección de los datos personales recabados a través del portal web público, el módulo de preinscripción digital y la ${LEGAL_INSTITUTIONS.platformName}.`
        ]
      },
      {
        number: 'II',
        heading: 'Datos Personales y Documentación Recabada',
        paragraphs: [
          'Para el cumplimiento de nuestras obligaciones educativas, administrativas y de control escolar, LA INSTITUCIÓN podrá recabar de forma directa, presencial o electrónica las siguientes categorías de datos:'
        ],
        bullets: [
          'Datos de identificación y contacto: nombre completo, fecha de nacimiento, CURP, domicilio particular, teléfono fijo/celular, correo electrónico e identificación oficial vigente (INE o pasaporte).',
          'Datos de padres, madres o tutores legales (aplicable a estudiantes de nivel Medio Superior / menores de edad): nombre completo, parentesco, teléfono, correo electrónico y copia digital de identificación oficial vigente, entendiéndose que el registro de un menor cuenta con la autorización expresa de quien ejerce la patria potestad o tutela.',
          'Datos académicos y documentación oficial: historial escolar, certificados previos de secundaria o bachillerato, actas de nacimiento, constancias, boletas de calificaciones, asistencias, entregas de actividades, rúbricas y evaluaciones.',
          'Datos patrimoniales o financieros (exclusivamente para gestión de pagos y becas): historial de pagos, folios de transferencia, facturas y solicitudes de beca o descuento.',
          'Datos técnicos y bitácora de auditoría digital: matrícula, nombre de usuario, registros de inicio de sesión, fecha y hora exacta de aceptación legal, dirección técnica del navegador/dispositivo y folios de validación QR.'
        ]
      },
      {
        number: 'III',
        heading: 'Finalidades del Tratamiento',
        paragraphs: [
          'Los datos personales recabados se utilizarán exclusivamente para las siguientes FINALIDADES PRIMARIAS, necesarias para la relación educativa, laboral o de prestación de servicios:'
        ],
        bullets: [
          'Gestionar procesos de preinscripción web, emisión de fichas QR, validación documental, inscripción, reinscripción y alta de expedientes escolares.',
          'Integrar y reportar registros académicos obligatorios ante la Secretaría de Educación Pública (SEP), Secretaría de Educación de Quintana Roo (SEQ), Dirección General del Bachillerato (DGB) y autoridades educativas competentes.',
          'Proveer acceso al Campus Virtual EDUCORE, aulas virtuales, videoconferencias, calificación de tareas, generación de boletas, actas de evaluación, constancias y kárdex.',
          'Administrar cuotas, inscripciones, colegiaturas, becas, cobranza y facturación.',
          'Mantener bitácoras de seguridad, auditoría informática y comprobación de aceptación electrónica de políticas institucionales para prevención de fraudes o controversias legales.',
          'Establecer comunicación académica, disciplinaria o de emergencia con estudiantes, padres/tutores y docentes.'
        ]
      },
      {
        number: 'IV',
        heading: 'Transferencia de Datos Personales',
        paragraphs: [
          'LA INSTITUCIÓN se compromete a no vender ni comercializar sus datos personales a terceros. Sin embargo, con fundamento en el artículo 37 de la LFPDPPP, sus datos podrán ser transferidos sin requerir consentimiento adicional a:',
          '1) Autoridades educativas federales y estatales (SEP, SEQ, DGB, Dirección General de Profesiones) para trámites de registro, acreditación, certificación, revalidación y validez oficial de estudios.',
          '2) Autoridades judiciales, administrativas o ministeriales cuando medie requerimiento fundado y motivado.',
          '3) Proveedores de infraestructura tecnológica y almacenamiento en la nube estrictamente necesarios para la operación segura de la Plataforma EDUCORE, bajo estándares de confidencialidad.'
        ]
      },
      {
        number: 'V',
        heading: 'Resguardo de Seguridad y Deslinde por Uso Indebido de Credenciales',
        paragraphs: [
          'LA INSTITUCIÓN implementa medidas administrativas, técnicas y físicas para proteger los datos contra daño, pérdida, alteración o acceso no autorizado. No obstante, el usuario (alumno, padre/tutor, docente o personal administrativo) es el único y exclusivo responsable de mantener la confidencialidad de su contraseña y dispositivos personales.',
          'LA INSTITUCIÓN queda expresamente deslindada de toda responsabilidad civil, administrativa o penal derivada de la exposición de datos personales causada por negligencia del usuario, préstamo de contraseñas, acceso desde equipos públicos o redes inseguras, o software malicioso instalado en el dispositivo del usuario.'
        ]
      },
      {
        number: 'VI',
        heading: 'Derechos ARCO y Revocación del Consentimiento',
        paragraphs: [
          `Usted tiene derecho a conocer qué datos personales tenemos de usted (Acceso), solicitar su corrección si están desactualizados o inexactos (Rectificación), pedir su eliminación cuando considere que no se utilizan conforme a la ley (Cancelación) u oponerse al uso para fines específicos (Oposición). Para ejercer sus derechos ARCO, deberá enviar una solicitud formal por escrito al correo electrónico ${LEGAL_INSTITUTIONS.email} o entregarla en el departamento de Control Escolar en el domicilio del plantel, adjuntando identificación oficial vigente y descripción clara de su petición.`,
          'Se hace constar que la cancelación u oposición respecto de finalidades primarias podrá impedir la continuidad del servicio educativo o la emisión de certificados oficiales ante la SEP, y que LA INSTITUCIÓN conservará aquellos expedientes y bitácoras que por disposición legal o educativa deban mantenerse en archivo histórico.'
        ]
      },
      {
        number: 'VII',
        heading: 'Uso de Cookies, Almacenamiento Local y Cambios al Aviso',
        paragraphs: [
          'La Plataforma EDUCORE utiliza tecnologías de almacenamiento local (localStorage), caché seguro y sincronización en tiempo real para mantener su sesión activa, recordar preferencias del campus y registrar constancias de aceptación legal. LA INSTITUCIÓN se reserva el derecho de actualizar este Aviso de Privacidad en cualquier momento; las modificaciones estarán disponibles de forma permanente en el portal oficial.'
        ]
      }
    ]
  },

  use: {
    id: 'use',
    shortTitle: 'Términos y Condiciones de Uso',
    title: 'Términos y Condiciones de Uso de la Plataforma EDUCORE',
    subtitle: 'Normas vinculantes de acceso, conducta digital, propiedad intelectual y deslinde de responsabilidad para alumnos, docentes y usuarios',
    badge: 'Uso de Plataforma',
    version: LEGAL_VERSION,
    effectiveDate: LEGAL_EFFECTIVE_DATE,
    summary: 'Establece las reglas obligatorias para acceder y operar la plataforma digital EDUCORE, prohibiciones estrictas, propiedad intelectual, obligaciones docentes y exenciones de responsabilidad técnica.',
    sections: [
      {
        number: '1',
        heading: 'Aceptación Vinculante y Validez de la Firma Electrónica',
        paragraphs: [
          `El acceso, navegación o inicio de sesión en la ${LEGAL_INSTITUTIONS.platformName} operada por ${LEGAL_INSTITUTIONS.prepaName} y ${LEGAL_INSTITUTIONS.univName} constituye la aceptación plena, expresa y sin reservas de los presentes Términos y Condiciones de Uso.`,
          'De conformidad con los artículos 80, 89, 89 bis y 93 del Código de Comercio vigente en México, así como el Código Civil aplicable, la aceptación electrónica realizada por el usuario al iniciar sesión por primera vez con su matrícula/correo y contraseña personal tiene plena validez jurídica, fuerza vinculante y carácter probatorio, quedando registrada con fecha, hora exacta y folio único de auditoría ligado de manera permanente a su cuenta.'
        ]
      },
      {
        number: '2',
        heading: 'Licencia Limitada e Intransferibilidad de Cuentas',
        paragraphs: [
          'LA INSTITUCIÓN otorga al usuario una licencia limitada, revocable, no exclusiva e intransferible para utilizar el Campus Virtual EDUCORE únicamente con fines académicos o administrativos autorizados según su rol asignado (Alumno, Docente, Coordinador o Directivo).'
        ],
        bullets: [
          'Cada cuenta es estrictamente personal. Queda terminantemente prohibido compartir, prestar, ceder o comercializar usuarios y contraseñas.',
          'El titular de la cuenta asume la responsabilidad legal y académica íntegra por cualquier entrega, calificación, mensaje, archivo cargado o acción ejecutada desde su sesión autenticada.',
          'Los accesos de Preparatoria (IPSUR) y Universidad (IUPS) son entornos independientes; el usuario se obliga a no intentar vulnerar ni acceder a módulos que no correspondan a su nivel educativo o rol.'
        ]
      },
      {
        number: '3',
        heading: 'Código de Conducta y Prohibiciones Estrictas',
        paragraphs: [
          'Para garantizar un ambiente seguro, ético y libre de violencia, queda estrictamente prohibido a cualquier alumno, docente o visitante:'
        ],
        bullets: [
          'Grabar, capturar, difundir, publicar en redes sociales o comercializar clases en vivo, videoconferencias, audios, imágenes de compañeros, docentes o materiales institucionales sin autorización previa y por escrito de la Dirección General.',
          'Incurrir en plagio académico, suplantación de identidad en exámenes o tareas, falsificación de boletas, actas, comprobantes de pago o documentos oficiales.',
          'Realizar actos de ciberacoso, difamación, discriminación, lenguaje ofensivo, hostigamiento o cualquier conducta que atente contra la integridad física, moral o reputacional de miembros de la comunidad educativa o de LA INSTITUCIÓN.',
          'Cargar archivos con virus, malware, scripts maliciosos, intentar ingeniería inversa, extracción automatizada de datos (scraping) o alterar el funcionamiento de la plataforma.'
        ]
      },
      {
        number: '4',
        heading: 'Propiedad Intelectual e Industrial',
        paragraphs: [
          'Todos los derechos sobre las marcas, denominaciones, logotipos oficiales de IPSUR e IUPS, diseños gráficos, software EDUCORE, rúbricas, planes de estudio, guías didácticas, videos y contenidos institucionales son propiedad exclusiva de LA INSTITUCIÓN o de sus respectivos licenciantes y se encuentran protegidos por la Ley Federal del Derecho de Autor y la Ley Federal de Protección a la Propiedad Industrial.',
          'El uso de la plataforma no concede al usuario derecho alguno de propiedad, explotación comercial ni reproducción externa sobre dichos contenidos.'
        ]
      },
      {
        number: '5',
        heading: 'Disposiciones Específicas para Docentes y Personal Académico',
        paragraphs: [
          'Todo profesor, asesor o personal académico que utilice EDUCORE acepta y se obliga expresamente a:'
        ],
        bullets: [
          'Guardar estricta confidencialidad y secreto profesional sobre la información personal, calificaciones y expedientes de alumnos y menores de edad, abstenerse de descargar o divulgar listados fuera de los canales institucionales.',
          'Configurar y respetar puntualmente las rúbricas, criterios de evaluación al 100% y fechas de entrega establecidas por la Coordinación Académica.',
          'Mantener un trato profesional, respetuoso y exclusivamente académico con los alumnos y padres de familia, utilizando únicamente los medios oficiales autorizados por LA INSTITUCIÓN.',
          'Reconocer que el otorgamiento de credenciales digitales en EDUCORE constituye una herramienta tecnológica de apoyo académico y en ningún caso modifica, amplía ni sustituye la naturaleza jurídica de la relación contractual o de prestación de servicios profesionales pactada por separado con LA INSTITUCIÓN.'
        ]
      },
      {
        number: '6',
        heading: 'Disponibilidad Técnica y Deslinde de Responsabilidad',
        paragraphs: [
          'LA INSTITUCIÓN realiza sus mejores esfuerzos técnicos para mantener la plataforma operativa las 24 horas. Sin embargo, el usuario reconoce y acepta que la plataforma se ofrece "tal cual" y "según disponibilidad", por lo que LA INSTITUCIÓN no será responsable ni procederá reclamación o indemnización alguna por:',
          'a) Fallas de conexión a internet, cortes de energía eléctrica, incompatibilidad o desperfectos en el teléfono celular, tableta o computadora del usuario.',
          'b) Cierres automáticos de entrega de actividades por vencimiento de plazo cuando el alumno intente subir archivos fuera de tiempo o con fallas en su red local.',
          'c) Interrupciones temporales por mantenimiento programado, actualizaciones de seguridad, fallas de proveedores externos de nube/videoconferencia o casos fortuitos y de fuerza mayor (incluyendo fenómenos meteorológicos en Quintana Roo).'
        ]
      },
      {
        number: '7',
        heading: 'Medidas Disciplinarias y Suspensión de Acceso',
        paragraphs: [
          'LA INSTITUCIÓN se reserva el derecho unilateral de suspender temporalmente o dar de baja de manera definitiva la cuenta de cualquier alumno, docente o usuario que incumpla estos Términos de Uso, cometa fraude académico, falte al respeto a la comunidad o incurra en morosidad administrativa, sin que ello genere derecho a indemnización o reembolso alguno, dejando a salvo las acciones legales que correspondan.'
        ]
      }
    ]
  },

  service: {
    id: 'service',
    shortTitle: 'Términos de Servicio',
    title: 'Términos de Servicio Educativo, Control Escolar y Pagos',
    subtitle: 'Condiciones contractuales del servicio académico, preinscripción QR, validez documental, colegiaturas y jurisdicción aplicable',
    badge: 'Servicio Educativo',
    version: LEGAL_VERSION,
    effectiveDate: LEGAL_EFFECTIVE_DATE,
    summary: 'Define el alcance oficial de los programas de Prepa IPSUR e IUPS Universidad, condiciones de preinscripción QR, responsabilidad sobre autenticidad documental, política de no reembolso y jurisdicción exclusiva.',
    sections: [
      {
        number: '1',
        heading: 'Alcance de los Programas y Modalidades Oficiales',
        paragraphs: [
          'LA INSTITUCIÓN presta servicios educativos de nivel Medio Superior y Superior estrictamente bajo los programas vigentes autorizados y publicados en su oferta académica oficial:'
        ],
        bullets: [
          'Prepa en Línea IPSUR (Instituto Peninsular del Sur): Modalidad 100% en línea con asesorías presenciales en el plantel central, bajo el Acuerdo oficial RVOE No. 202664BA, en sus tres programas: Bachillerato en Dibujo Arquitectónico y de Construcción, Bachillerato en Comunicación y Bachillerato en Administración.',
          'IUPS Universidad (Instituto Universitario Peninsular del Sur): Educación superior en sus cuatro carreras profesionales: Licenciatura en Pedagogía, Ingeniería Eléctrica, Ingeniería Civil e Ingeniería en Mecánica Automotriz, sujetas a los lineamientos y procesos oficiales aplicables ante las autoridades educativas competentes.'
        ]
      },
      {
        number: '2',
        heading: 'Preinscripción Digital y Naturaleza de la Ficha QR',
        paragraphs: [
          'El registro realizado a través del formulario público de Preinscripción Web y la generación de la Ficha con Código QR y Folio tienen carácter estrictamente preparatorio y administrativo para agilizar la atención en el plantel.',
          'La emisión de una Ficha de Preinscripción NO constituye inscripción definitiva, ni reserva vinculante de lugar, ni genera relación jurídica de prestación de servicios educativos hasta que el aspirante (o su padre/tutor) presente y valide sus documentos originales ante Control Escolar, cubra la cuota de inscripción correspondiente y reciba su matrícula oficial.'
        ]
      },
      {
        number: '3',
        heading: 'Autenticidad Documental y Deslinde ante Documentos Irregulares',
        paragraphs: [
          'Es obligación exclusiva e indelegable del estudiante (y de su padre, madre o tutor legal tratándose de menores de edad) entregar en tiempo y forma documentación oficial auténtica, vigente, legible y debidamente legalizada (acta de nacimiento, CURP, certificado de secundaria o certificado de bachillerato según el nivel).',
          'LA INSTITUCIÓN queda expresamente deslindada de toda responsabilidad jurídica, administrativa, académica o económica en caso de que la SEP, la SEQ o cualquier autoridad educativa rechace el registro, anule estudios o niegue la certificación/titulación debido a documentación apócrifa, alterada, incompleta, con invasión de ciclos o falta de antecedentes académicos válidos entregados por el alumno. En tales supuestos, procederá la baja inmediata sin derecho a devolución de cuotas cubiertas.'
        ]
      },
      {
        number: '4',
        heading: 'Políticas de Cuotas, Colegiaturas, Becas y No Reembolso',
        paragraphs: [
          'El alumno o tutor se compromete a cubrir puntualmente las cuotas de inscripción, reinscripción, colegiaturas mensuales y trámites de control escolar vigentes en las fechas establecidas en el calendario institucional.'
        ],
        bullets: [
          'Becas y descuentos: Están condicionados al cumplimiento estricto del promedio mínimo, buena conducta y pago puntual; el incumplimiento o retraso en los pagos podrá ocasionar la pérdida automática del beneficio.',
          'Política de No Reembolso: Una vez formalizada la inscripción o iniciado el periodo cuatrimestral/escolar, las cuotas de inscripción, colegiaturas y trámites administrativos son estrictamente no reembolsables y no transferibles a terceros, con independencia de la asistencia o aprovechamiento individual del alumno, salvo los supuestos expresamente previstos por la legislación aplicable.',
          'Morosidad: El retraso en el cumplimiento de pagos faculta a LA INSTITUCIÓN para generar recargos administrativos y suspender servicios complementarios o acceso a plataformas tecnológicas conforme a la normatividad vigente.'
        ]
      },
      {
        number: '5',
        heading: 'Evaluación, Acreditación y Continuidad Académica',
        paragraphs: [
          'La acreditación de cada asignatura y la obtención del certificado o título profesional dependen exclusivamente del desempeño académico del estudiante, el cumplimiento de las actividades y evaluaciones dentro de los plazos establecidos, el cumplimiento del reglamento escolar y estar al corriente en la entrega de su expediente físico completo.',
          'LA INSTITUCIÓN garantiza el servicio educativo conforme a los planes de estudio, pero en ningún caso garantiza la aprobación automática de materias ni resultados laborales específicos.'
        ]
      },
      {
        number: '6',
        heading: 'Limitación de Responsabilidad Institucional',
        paragraphs: [
          'En la máxima medida permitida por las leyes mexicanas, la responsabilidad total de LA INSTITUCIÓN frente a cualquier reclamación directa derivada de la prestación del servicio educativo o del uso de la plataforma digital se limitará, en su caso, al monto efectivamente pagado por el usuario por concepto del periodo escolar en curso objeto de la controversia, excluyendo en todo momento daños indirectos, incidentales, morales, lucro cesante o pérdida de oportunidades.'
        ]
      },
      {
        number: '7',
        heading: 'Conciliación Interna Previa y Jurisdicción Exclusiva',
        paragraphs: [
          `Ante cualquier inconformidad, aclaración académica, administrativa o técnica, el alumno, padre/tutor o docente se obliga a agotar previamente el procedimiento interno de atención y conciliación por escrito ante la Coordinación Académica y Dirección General de LA INSTITUCIÓN (correo: ${LEGAL_INSTITUTIONS.email}) en un plazo de 15 días hábiles antes de iniciar cualquier instancia externa.`,
          `Para la interpretación, cumplimiento y ejecución de los presentes Términos de Servicio, Términos de Uso y Aviso de Privacidad, las partes se someten expresamente a las leyes federales y locales vigentes en los Estados Unidos Mexicanos y a la jurisdicción y competencia exclusiva de los tribunales competentes de ${LEGAL_INSTITUTIONS.jurisdiction}, renunciando de forma irrevocable a cualquier otro fuero que pudiera corresponderles por razón de su domicilio presente o futuro.`
        ]
      }
    ]
  }
};
