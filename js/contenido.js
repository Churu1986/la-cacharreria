/* TODO EL CONTENIDO EDITABLE DE LA WEB ESTÁ AQUÍ.
   Lo que esté vacío ("" o []) sale en la página marcado como pendiente. */
window.CONTENIDO = {
  nombre: "La Cacharrería",

  presentacion: "La Cacharrería es un pub de Jaén, en la Calle Rioja. Por la tarde, el tardeo del Boulevard: madera, luz cálida y una copa sin prisa. Cuando cae la noche, bajan las luces y suben los DJ sets, los conciertos y las fiestas.",

  // Un cartel por momento de la semana, en orden.
  semana: [
    { src: "img/lunes.webp", alt: "Cartel del lunes", pie: "Lunes" },
    { src: "img/martes.webp", alt: "Cartel del martes", pie: "Martes" },
    { src: "img/miercoles.webp", alt: "Cartel del miércoles", pie: "Miércoles" },
    { src: "img/jueves.webp", alt: "Cartel del jueves", pie: "Jueves" },
    { src: "img/viernes-tarde.webp", alt: "Cartel del viernes tarde", pie: "Viernes tarde" },
    { src: "img/sabado-tarde.webp", alt: "Cartel del sábado tarde", pie: "Sábado tarde" },
    { src: "img/sabado-noche.webp", alt: "Cartel del sábado noche", pie: "Sábado noche" },
    { src: "img/domingo-tarde.webp", alt: "Cartel del domingo tarde", pie: "Domingo tarde" },
  ],

  // Fotos reales del local y de sus noches: { src: "img/…", alt: "Qué se ve", pie: "" }
  fotos: [],

  // Eventos, en orden. Los pasados dejan de salir solos.
  // { dia: "2027-02-13", titulo: "…", hora: "18:00", nota: "…", cartel: "img/…", entradas: "https://…", completo: false }
  // Con completo: true, ese día deja de admitir reservas.
  eventos: [
    { dia: "2026-12-24", titulo: "Tardebuena", hora: "15:30", cartel: "img/tardebuena-fachada.webp" },
    { dia: "2026-12-24", titulo: "Nochebuena", nota: "De 00:45 a 06:00, entrada gratuita", cartel: "img/nochebuena-entrada-gratuita.webp" },
    { dia: "2026-12-25", titulo: "Navidad en el Boulevard", nota: "El reencuentro que merece la Navidad" },
    { dia: "2026-12-26", titulo: "El último sábado del año", nota: "Tardeo y noche" },
    { dia: "2026-12-31", titulo: "Nochevieja", nota: "Entradas por tramos, por mensaje directo en Instagram", cartel: "img/nochevieja-primer-tramo.webp" },
  ],

  // Días sin reservas por cierre o vacaciones. Ejemplo: "2027-01-06"
  diasCerrados: [],

  local: {
    direccion: "Calle Rioja, 4, Jaén",
    mapa: "https://www.google.com/maps/search/?api=1&query=Calle+Rioja+4+Jaén",
    abre: 16,
    cierra: [3, 3, 3, 3, 3, 4, 4], // hora de cierre de domingo a sábado, ya de madrugada
    ampliacion: { desde: "2026-12-22", hasta: "2027-01-08", horas: 2 }, // null si no hay
    // Días con horario propio: el rótulo de abierto o cerrado no aparece y remite a los eventos.
    diasEspeciales: ["2026-12-24", "2026-12-31"],
    carta: "", // enlace a la carta, puede ser un PDF
  },

  // Las seis botellas de la portada y de la barra, en orden. Sin imagen sale un dibujo propio.
  // Para usar la botella de la marca, sube su foto oficial con fondo transparente
  // y pon la ruta: imagen: "img/botellas/seagrams.webp"
  // Si la foto tiene licencia libre, el crédito es obligatorio y sale en el pie:
  // credito: { autor: "…", licencia: "CC BY-SA 4.0", enlace: "https://creativecommons.org/…", fuente: "https://…" }
  botellas: [
    { marca: "Seagram's", imagen: "" },
    { marca: "Barceló", imagen: "img/botellas/barcelo.webp",
      credito: { autor: "Olecrab", licencia: "CC BY-SA 3.0", enlace: "https://creativecommons.org/licenses/by-sa/3.0/", fuente: "https://commons.wikimedia.org/wiki/File:Ron_Barcel%C3%B3_A%C3%B1ejo.png" } },
    { marca: "Ballantine's", imagen: "img/botellas/ballantines.webp",
      credito: { autor: "Jacek Halicki", licencia: "CC BY-SA 4.0", enlace: "https://creativecommons.org/licenses/by-sa/4.0/", fuente: "https://commons.wikimedia.org/wiki/File:2017_Ballantine%27s_Finest.jpg" } },
    { marca: "Absolut", imagen: "img/botellas/absolut.webp",
      credito: { autor: "Franklin Rainier", licencia: "dominio público", enlace: "https://creativecommons.org/publicdomain/mark/1.0/", fuente: "https://commons.wikimedia.org/wiki/File:A_bottle_of_Absolut_Vodka.jpg" } },
    { marca: "Beefeater", imagen: "img/botellas/beefeater.webp",
      credito: { autor: "WestportWiki", licencia: "CC BY-SA 3.0", enlace: "https://creativecommons.org/licenses/by-sa/3.0/", fuente: "https://commons.wikimedia.org/wiki/File:Beefeater_Gin.jpg" } },
    { marca: "Havana Club", imagen: "img/botellas/havana.webp",
      credito: { autor: "Jacek Halicki", licencia: "CC BY-SA 4.0", enlace: "https://creativecommons.org/licenses/by-sa/4.0/", fuente: "https://commons.wikimedia.org/wiki/File:2023_Havana_Club_A%C3%B1ejo_7_A%C3%B1os_(3).jpg" } },
  ],

  // Enlaces de la sección "Para llevar". Sin url, salen como pendientes.
  extras: { merch: "", pegatinas: "", prensa: "" },

  // Sin email ni WhatsApp, el formulario copia el mensaje para enviarlo por Instagram.
  contacto: {
    email: "",
    whatsapp: "", // con prefijo y sin signos: 34600000000
    instagram: "lacacharreriapub",
  },

  redes: [{ nombre: "Instagram: @lacacharreriapub", url: "https://www.instagram.com/lacacharreriapub/" }],
};
