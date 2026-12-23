/* TODO EL CONTENIDO EDITABLE DE LA WEB ESTÁ AQUÍ.
   Lo que esté vacío ("" o []) sale en la página marcado como pendiente. */
window.CONTENIDO = {
  nombre: "La Cacharrería",

  // Quiénes sois, en un párrafo de 40 a 80 palabras.
  presentacion: "",

  // Fotos del carrete. Ejemplo:
  // { src: "img/noche-1.jpg", alt: "Qué se ve en la foto", pie: "Sala, ciudad" }
  fotos: [],

  // Fechas cerradas. Ejemplo:
  // { dia: "2027-02-13", sitio: "Nombre de la sala", ciudad: "Ciudad", entradas: "https://…", agotado: false }
  fechas: [],

  // Días de la semana que se pueden pedir: 0 domingo … 5 viernes, 6 sábado.
  diasQueSePiden: [5, 6],

  // Sin email ni WhatsApp, el formulario solo deja copiar el mensaje.
  contacto: {
    email: "",
    whatsapp: "", // con prefijo y sin signos: 34600000000
  },

  // Ejemplo: { nombre: "Instagram", url: "https://www.instagram.com/…" }
  redes: [],
};
