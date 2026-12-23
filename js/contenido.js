/* TODO EL CONTENIDO EDITABLE DE LA WEB ESTÁ AQUÍ.
   Lo que esté vacío ("" o []) sale en la página marcado como pendiente. */
window.CONTENIDO = {
  nombre: "La Cacharrería",

  // Quiénes sois, en un párrafo de 40 a 80 palabras.
  presentacion: "",

  // Fotos del carrete. Ejemplo:
  // { src: "img/noche-1.jpg", alt: "Qué se ve en la foto", pie: "Tardeo de febrero" }
  fotos: [],

  // Eventos. Ejemplo:
  // { dia: "2027-02-13", titulo: "Nombre del evento", hora: "18:00", entradas: "https://…", completo: false }
  // Con completo: true, ese día deja de admitir reservas.
  eventos: [],

  // Días sin reservas por cierre o vacaciones. Ejemplo: "2027-01-06"
  diasCerrados: [],

  // Dónde estáis. Ejemplo de horario: { dias: "Lunes a jueves", horas: "16:00 a 02:00" }
  local: {
    direccion: "",
    mapa: "", // enlace de Google Maps
    horario: [],
    carta: "", // enlace a la carta, puede ser un PDF
  },

  // Enlaces de la sección "Más cacharros". Sin url, salen como pendientes.
  extras: {
    merch: "",
    pegatinas: "",
    prensa: "",
  },

  // Sin email ni WhatsApp, el formulario solo deja copiar el mensaje.
  contacto: {
    email: "",
    whatsapp: "", // con prefijo y sin signos: 34600000000
  },

  // Ejemplo: { nombre: "Instagram", url: "https://www.instagram.com/…" }
  redes: [],
};
