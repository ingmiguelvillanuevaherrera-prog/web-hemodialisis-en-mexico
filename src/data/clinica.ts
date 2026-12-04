// Datos generales de la clínica.
// Fuentes: carteles de la unidad (misión, visión, valores) y el perfil de Doctoralia de la Dra. Zaragoza.

export const clinica = {
  /** En true muestra la barra de "vista previa" y le pide a Google que no indexe la web. */
  ejemplo: false,
  /** Muestra "Imágenes ilustrativas." bajo la galería. Ponlo en false cuando estén las fotos reales de la unidad. */
  fotosIlustrativas: true,

  nombre: 'Hemodiálisis en México',
  /** Nombre que acompaña al ícono del riñón (public/logo.png) en el logo */
  logoTexto: { principal: 'Hemodiálisis', secundario: 'by Dra. Zaragoza' },
  /** Eslogan en cursiva junto al logo, en dos renglones */
  eslogan: ['¡No espere a que sea', 'una urgencia!'],

  /** Teléfonos con botón de llamada. El primero es el principal (header). */
  telefonos: [
    { numero: '55 1954 8929', link: '+525519548929' },
    { numero: '55 4842 5937', link: '+525548425937' },
  ],
  /** 52 + 10 dígitos, sin espacios ni signos. TODO: confirmar que este número tiene WhatsApp. */
  whatsapp: '525519548929',

  /** Mensaje que ya va escrito cuando el paciente abre WhatsApp desde cada botón */
  mensajes: {
    general: 'Hola, me gustaría recibir información sobre hemodiálisis.',
    precios: 'Hola, me gustaría conocer los precios y paquetes de hemodiálisis.',
    ubicacion: 'Hola, ¿me pueden compartir cómo llegar a la clínica?',
  },

  /** Registro sanitario y certificaciones (se muestran en el footer y en Nosotros) */
  cofepris: '103300201A2568F',

  /**
   * Política de cookies. Si cambia la versión, el banner vuelve a pedir permiso a todos los visitantes.
   * Cambiarla cada vez que se agreguen cookies o servicios nuevos. (.2: se agregó el registro de decisiones en el servidor.)
   */
  politicaCookies: {
    version: '2026-12-03.2',
    actualizada: '3 de diciembre de 2026',
    /** Meses que se guarda en el servidor la constancia de cada decisión, desde su último cambio. */
    mesesDeConservacion: 24,
  },
  iso: 'ISO 9001:2015',

  /** Links del perfil de Google Maps de la clínica (pendientes). Si están vacíos, no se muestran los botones de Google. */
  googlePerfil: '',
  googleEscribirResena: '',
  doctoralia: {
    url: 'https://www.doctoralia.com.mx/perfil/rosa-maria-zaragoza-rodriguez',
    calificacion: 5,
    opiniones: 279,
    masMencionado: ['Explicaciones detalladas', 'Dedicación durante la visita', 'Puntualidad'],
    /**
     * Widget oficial de Doctoralia: muestra la calificación y la opinión más reciente (reales, se actualizan solas).
     * Incluye el botón "Agendar cita" de Doctoralia. Para quitarlo, deja este texto vacío ('').
     */
    widget:
      '<a id="zl-url" class="zl-url" href="https://www.doctoralia.com.mx/perfil/rosa-maria-zaragoza-rodriguez" rel="nofollow" data-zlw-doctor="rosa-maria-zaragoza-rodriguez" data-zlw-type="big" data-zlw-opinion="true" data-zlw-hide-branding="true" data-zlw-saas-only="false">Rosa María Zaragoza Rodríguez - Doctoralia.com.mx</a><script async id="zl-widget-s" src="https://platform.docplanner.com/js/widget.js"></script>',
  },
  facebook: 'https://www.facebook.com/profile.php?id=61560221744171',

  doctora: {
    nombre: 'Dra. Rosa María Zaragoza Rodríguez',
    /** Foto de su perfil de Doctoralia */
    foto: '/fotos/dra-zaragoza.jpg',
    especialidad: 'Nefróloga e internista',
    cargo: 'Directora médica',
    cedulas: ['0526039', '0008036', '0008037'],
    resumen:
      'Tiene 30 años de experiencia. Es jubilada del Hospital de PEMEX Picacho y lleva 15 años en consulta privada.',
    formacion: [
      'Médico cirujano por la UNAM (1978).',
      'Especialidad en Medicina Interna en el Hospital Juárez de México, avalada por la UNAM (1989).',
      'Nefrología en el Instituto Nacional de Cardiología y en el Hospital 20 de Noviembre, avalada por la UNAM (1990).',
      'Certificada por el Consejo Mexicano de Nefrología desde 1990 (vigencia actual 2023–2028).',
    ],
    enfocadaEn: ['Obesidad', 'Enfermedades infecciosas', 'Nefropatías glomerulares', 'Osteodistrofia'],
    enfermedades: ['Hipertensión', 'Diabetes', 'Anemia', 'Nefropatía diabética', 'Glomerulonefritis'],
    pacientes: 'Adultos y niños',
    idiomas: 'Español e inglés',
  },

  /** Sección "¿Es para mí o para mi familia?" */
  informacion: {
    titulo: '¿Es para mí o',
    tituloResaltado: 'para mi familia?',
    texto:
      'Si a usted o a un familiar le dijeron que los riñones ya no filtran lo suficiente, la hemodiálisis hace este trabajo desde fuera del cuerpo. Una máquina pasa la sangre por un filtro que retira el exceso de agua y las sustancias que el riñón ya no elimina, y la regresa limpia. Aquí le explicamos qué esperar.',
    foto: {
      src: 'https://images.unsplash.com/photo-1749065311606-fa115df115af',
      alt: 'Una mano sostiene la de un paciente en su cama',
    },
    tarjetas: [
      {
        titulo: '¿Cuándo se necesita?',
        icono: 'CircleHelp',
        intro:
          'Cuando los riñones trabajan muy por debajo de lo normal, ya sea por enfermedad renal crónica avanzada o por una falla repentina.',
        puntos: [
          'Hinchazón, falta de aire o cansancio que no mejora.',
          'Estudios con potasio, urea o creatinina muy altos.',
          'Siempre la indica el nefrólogo después de valorarle.',
        ],
      },
      {
        titulo: '¿Cómo es una sesión?',
        icono: 'Activity',
        intro: 'Dura 3 horas. Lo ideal son 4 sesiones por semana, pero nos adaptamos a sus necesidades.',
        puntos: [
          'Llega, le pesamos y tomamos su presión y signos vitales.',
          'Le conectamos a la máquina por su fístula o catéter.',
          'Su sangre pasa por el filtro mientras descansa; enfermería le cuida todo el tiempo.',
          'Al terminar le desconectamos, le pesamos de nuevo y regresa a casa.',
        ],
      },
      {
        titulo: '¿Qué traer el primer día?',
        icono: 'ClipboardList',
        intro: 'Con estos elementos, su primera sesión será más cómoda y podremos brindarle una mejor atención.',
        /** Cada punto puede ser un texto o { titulo, texto }: el título va en negritas y el texto sigue en el mismo renglón. */
        puntos: [
          { titulo: 'Identificación oficial e indicación médica.', texto: 'De su médico general o especialista.' },
          {
            titulo: 'Estudios de laboratorio recientes.',
            texto: 'Así como una lista de los medicamentos que utiliza actualmente.',
          },
          {
            titulo: 'Ropa cómoda.',
            texto: 'De preferencia, que permita dejar libre el brazo de la fístula o la zona del catéter.',
          },
          {
            titulo: 'Algo para entretenerse durante la sesión.',
            texto: 'Puede traer un libro, audífonos u otro artículo de su preferencia.',
          },
          {
            titulo: 'Una cobija para mayor comodidad.',
            texto: 'Nosotros contamos con cobijas, pero si lo prefiere, puede traer la suya.',
          },
          {
            titulo: '¿No cuenta con documentación médica?',
            texto:
              'No se preocupe. Puede acudir con el paciente para realizar una consulta de valoración y determinar los siguientes pasos para su atención.',
          },
        ],
      },
    ],
  },

  nosotros: {
    mision:
      'Proporcionar el servicio de hemodiálisis con la más alta calidad, atención y seguridad para el paciente, para brindar tratamiento integral a los pacientes con insuficiencia renal crónica o aguda.',
    vision:
      'Ser la primera opción cuando el paciente requiere hemodiálisis en particular y nefrología en general, posicionándonos a la vanguardia en tecnología, equipo médico, de enfermería e infraestructura.',
    valores: ['Calidad', 'Seguridad', 'Confianza', 'Honestidad', 'Empatía', 'Servicio'],
    /** Certificación del Consejo de Salubridad General (vigencia según el perfil de Doctoralia) */
    certificacion: {
      sello: '/fotos/certificado-csg.png',
      titulo: 'Unidad certificada por el Consejo de Salubridad General',
      vigencia: 'Vigente hasta 2028',
    },
    otrasCertificaciones: ['Sistema de calidad ISO 9001:2015', 'COFEPRIS 103300201A2568F'],
  },

  navegacion: [
    { href: '#nosotros', texto: 'Nosotros' },
    { href: '#hemodialisis', texto: '¿Qué es?' },
    { href: '#equipo', texto: 'Equipo' },
    { href: '#servicios', texto: 'Servicios' },
    { href: '#resenas', texto: 'Reseñas' },
    { href: '#ubicacion', texto: 'Ubicaciones' },
  ],
};

/** Teléfono principal (el primero de la lista) */
export const telefonoPrincipal = clinica.telefonos[0];

/** Arma el link de WhatsApp con el mensaje ya escrito */
export function whatsappUrl(mensaje: string = clinica.mensajes.general) {
  return `https://wa.me/${clinica.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}
