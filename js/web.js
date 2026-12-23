(() => {
  const C = window.CONTENIDO;
  const $ = (id) => document.getElementById(id);
  const raiz = document.documentElement;
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");

  function el(tag, props = {}, ...hijos) {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...hijos);
    return n;
  }
  const pendiente = (texto) => el("span", { className: "pendiente", textContent: "Pendiente: " + texto });
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const aFecha = (s) => new Date(s + "T12:00:00");
  const larga = (s) => aFecha(s).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });

  /* ---------- Color ---------- */
  const botonesModo = document.querySelectorAll(".modos button");
  function ponerModo(modo) {
    raiz.dataset.modo = modo;
    botonesModo.forEach((b) => b.setAttribute("aria-pressed", b.dataset.modo === modo));
  }
  botonesModo.forEach((b) => b.addEventListener("click", () => {
    ponerModo(b.dataset.modo);
    try { localStorage.setItem("modo", b.dataset.modo); } catch { /* sin almacenamiento */ }
  }));
  try {
    const guardado = localStorage.getItem("modo");
    if ([...botonesModo].some((b) => b.dataset.modo === guardado)) ponerModo(guardado);
  } catch { /* sin almacenamiento */ }

  /* ---------- Contenido ---------- */
  const hoy = iso(new Date());
  const eventos = [...C.eventos].sort((a, b) => a.dia.localeCompare(b.dia));
  const proximas = eventos.filter((f) => f.dia >= hoy);
  const siguiente = proximas[0];

  if (siguiente) {
    $("pRotulo").textContent = siguiente.dia === hoy ? "Es hoy" : "Próximo evento";
    $("pSitio").textContent = siguiente.titulo;
    $("pCuando").textContent = larga(siguiente.dia) + (siguiente.hora ? `, ${siguiente.hora}` : "");
  } else {
    $("pSitio").textContent = "Por anunciar";
    $("pCuando").textContent = "Mientras tanto, puedes reservar cualquier día.";
  }

  const frases = [C.nombre, siguiente ? `${siguiente.titulo}, ${larga(siguiente.dia)}` : "Tardeo y noche", "Reservas todos los días", "Toca el botijo", "Haz ruido en la balda"];
  for (let i = 0; i < 8; i++) frases.forEach((f) => $("cinta").append(el("span", { textContent: f })));

  const palabras = (C.presentacion || "Pendiente: aquí va el texto de presentación de La Cacharrería. Cómo es el pub, qué suena y qué se encuentra la gente cuando abrís la puerta.").split(/\s+/)
    .map((p) => el("span", { textContent: p + " " }));
  $("presentacion").append(...palabras);

  const fotos = C.fotos.length ? C.fotos : [1, 2, 3, 4].map((n) => ({ pendiente: n }));
  fotos.forEach((f) => {
    const caja = el("div", { className: "foto-caja" }, f.pendiente ? pendiente("foto " + f.pendiente) : el("img", { src: f.src, alt: f.alt || "" }));
    const figura = el("figure", { className: "foto" }, caja);
    if (f.pie) figura.append(el("figcaption", { textContent: f.pie }));
    $("pista").append(figura);
  });

  if (proximas.length) {
    proximas.forEach((f) => {
      const datos = el("div", {}, el("b", { textContent: f.titulo }), f.hora || "");
      if (f.completo) datos.append(" · Completo");
      else if (f.entradas) datos.append(" · ", el("a", { href: f.entradas, textContent: "Entradas" }));
      const cuando = aFecha(f.dia).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
      $("lista").append(el("div", { className: "cita" }, el("time", { dateTime: f.dia, textContent: cuando }), datos));
    });
  } else {
    $("lista").append(pendiente("eventos confirmados"));
  }

  if (C.redes.length) C.redes.forEach((r) => $("redesLista").append(el("a", { className: "boton", href: r.url, textContent: r.nombre, rel: "me noopener" })));
  else $("redesLista").append(pendiente("enlaces a redes"));

  const { direccion, mapa, horario, carta } = C.local;
  $("direccion").append(direccion ? el("p", { textContent: direccion }) : pendiente("dirección"));
  if (mapa) $("direccion").append(el("a", { className: "boton", href: mapa, textContent: "Cómo llegar" }));
  if (horario.length) horario.forEach((h) => $("horario").append(el("p", {}, el("b", { textContent: h.dias }), " " + h.horas)));
  else $("horario").append(pendiente("horario de apertura"));
  $("carta").append(carta ? el("a", { className: "boton", href: carta, textContent: "Ver la carta" }) : pendiente("carta de copas y comida"));

  document.querySelectorAll("[data-extra]").forEach((a) => {
    const url = C.extras[a.dataset.extra];
    a.append(url ? el("a", { className: "boton", href: url, textContent: "Ver " + a.querySelector("h3").textContent.toLowerCase() }) : pendiente("enlace"));
  });

  if (siguiente && siguiente.dia > hoy) {
    const contar = () => {
      const min = Math.max(0, Math.floor((new Date(siguiente.dia + "T00:00:00") - Date.now()) / 60000));
      $("pCuenta").textContent = `Faltan ${Math.floor(min / 1440)} días, ${Math.floor(min / 60) % 24} h y ${min % 60} min`;
    };
    $("pCuenta").hidden = false;
    contar(); setInterval(contar, 30000);
  }

  const { email, whatsapp } = C.contacto;
  if (email) $("contactoDirecto").append("O escribe a ", el("a", { href: "mailto:" + email, textContent: email }));
  else if (!whatsapp) $("contactoDirecto").append(pendiente("email o WhatsApp de contacto"));
  $("anio").textContent = new Date().getFullYear();

  /* ---------- Calendario ---------- */
  $("calTexto").textContent = "Abrimos el libro de reservas todos los días. Toca el tuyo; los rellenos tienen evento.";
  const inicioMes = new Date(); inicioMes.setDate(1); inicioMes.setHours(12, 0, 0, 0);
  let mes = new Date(inicioMes);

  function pintarMes() {
    $("mesTitulo").textContent = mes.toLocaleDateString("es-ES", { month: "long", year: "numeric" });
    $("mesAntes").disabled = mes <= inicioMes;
    const huecos = (mes.getDay() + 6) % 7;
    const total = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
    const celdas = Array.from({ length: huecos }, () => el("span"));
    for (let n = 1; n <= total; n++) {
      const d = new Date(mes.getFullYear(), mes.getMonth(), n, 12);
      const clave = iso(d);
      const evento = eventos.find((f) => f.dia === clave);
      const clase = evento ? " evento" : "";
      let celda;
      if (clave >= hoy && !evento?.completo && !C.diasCerrados.includes(clave)) {
        celda = el("button", { type: "button", className: "dia pedible" + clase, textContent: n, title: evento?.titulo || "" });
        celda.setAttribute("aria-label", `Reservar el ${larga(clave)}${evento ? ", " + evento.titulo : ""}`);
        celda.addEventListener("click", () => abrirHoja(clave));
      } else {
        celda = el("span", { className: "dia" + clase + (clave < hoy ? " pasado" : ""), textContent: n, title: evento ? evento.titulo + (evento.completo ? ", completo" : "") : "" });
      }
      celdas.push(celda);
    }
    $("dias").replaceChildren(...celdas);
  }
  const moverMes = (n) => { mes = new Date(mes.getFullYear(), mes.getMonth() + n, 1, 12); pintarMes(); };
  $("mesAntes").addEventListener("click", () => moverMes(-1));
  $("mesDespues").addEventListener("click", () => moverMes(1));
  pintarMes();

  /* ---------- Reservar ---------- */
  const hoja = $("hoja"), formulario = $("formulario");
  formulario.dia.min = hoy;
  function abrirHoja(dia) {
    if (dia) formulario.dia.value = dia;
    $("aviso").textContent = "";
    hoja.showModal();
  }
  document.querySelectorAll("[data-pedir]").forEach((b) => b.addEventListener("click", () => abrirHoja()));
  $("cerrar").addEventListener("click", () => hoja.close());
  hoja.addEventListener("click", (e) => { if (e.target === hoja) hoja.close(); });

  function mensaje() {
    const v = formulario;
    return `Hola, soy ${v.nombre.value}. Quiero reservar el ${larga(v.dia.value)} a las ${v.hora.value} para ${v.personas.value}.` + (v.idea.value ? `\n\n${v.idea.value}` : "");
  }
  const envios = [];
  if (whatsapp) envios.push(["Enviar por WhatsApp", () => open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(mensaje())}`, "_blank", "noopener")]);
  if (email) envios.push(["Enviar por email", () => { location.href = `mailto:${email}?subject=${encodeURIComponent("Reserva en " + C.nombre)}&body=${encodeURIComponent(mensaje())}`; }]);
  if (!envios.length) {
    envios.push(["Copiar el mensaje", async () => {
      try { await navigator.clipboard.writeText(mensaje()); $("aviso").textContent = "Copiado. No se ha enviado: falta configurar el contacto."; }
      catch { $("aviso").textContent = "No se ha enviado. Copia este texto: " + mensaje(); }
    }]);
  }
  envios.forEach(([texto, accion]) => {
    const b = el("button", { type: "button", className: "boton fuerte", textContent: texto });
    b.addEventListener("click", () => { if (formulario.reportValidity()) accion(); });
    $("envios").append(b);
  });
  formulario.addEventListener("submit", (e) => { e.preventDefault(); $("envios").firstElementChild.click(); });

  /* ---------- Sonido: todo sintetizado, sin archivos ---------- */
  let audio;
  function ctx() {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume();
    return audio;
  }
  function tono(cuando, { de, a = de, dura, vol, tipo = "sine" }) {
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(de, cuando);
    o.frequency.exponentialRampToValueAtTime(a, cuando + dura);
    g.gain.setValueAtTime(vol, cuando);
    g.gain.exponentialRampToValueAtTime(.001, cuando + dura);
    o.connect(g).connect(audio.destination);
    o.start(cuando); o.stop(cuando + dura);
  }
  let ruidoBuf;
  function ruido(cuando, { corte, dura, vol }) {
    if (!ruidoBuf) {
      ruidoBuf = audio.createBuffer(1, audio.sampleRate / 2, audio.sampleRate);
      const d = ruidoBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
    s.buffer = ruidoBuf; f.type = "highpass"; f.frequency.value = corte;
    g.gain.setValueAtTime(vol, cuando);
    g.gain.exponentialRampToValueAtTime(.001, cuando + dura);
    s.connect(f).connect(g).connect(audio.destination);
    s.start(cuando); s.stop(cuando + dura);
  }

  const trazo = 'stroke="#1D2B2A" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  const CACHARROS = [
    { nombre: "Olla", suena: (t) => tono(t, { de: 150, a: 42, dura: .32, vol: .8 }),
      svg: `<path d="M14 72H4M126 72h10" ${trazo} stroke-width="10"/><path d="M16 54h108v66q0 16-16 16H32q-16 0-16-16z" fill="#12595A" ${trazo}/><path d="M12 54q58-34 116 0z" fill="#7FC2B1" ${trazo}/><circle cx="70" cy="30" r="8" fill="#E9A820" ${trazo}/>` },
    { nombre: "Lata", suena: (t) => { ruido(t, { corte: 1400, dura: .17, vol: .5 }); tono(t, { de: 210, a: 150, dura: .1, vol: .3, tipo: "triangle" }); },
      svg: `<path d="M34 30h72v106H34z" fill="#E9A820" ${trazo}/><path d="M34 62h72v42H34z" fill="#F4EFE1" ${trazo}/><ellipse cx="70" cy="30" rx="36" ry="9" fill="#B9C9C4" ${trazo}/><path d="M50 84h40" ${trazo}/>` },
    { nombre: "Colador", suena: (t) => ruido(t, { corte: 7000, dura: .06, vol: .35 }),
      svg: `<path d="M14 84h112q-4 42-34 52H48Q18 126 14 84z" fill="#B9C9C4" ${trazo}/><path d="M14 84Q6 84 4 74M126 84q8 0 10-10" fill="none" ${trazo}/><g fill="#1D2B2A"><circle cx="46" cy="102" r="4"/><circle cx="70" cy="102" r="4"/><circle cx="94" cy="102" r="4"/><circle cx="58" cy="118" r="4"/><circle cx="82" cy="118" r="4"/></g>` },
    { nombre: "Cafetera", suena: (t) => { tono(t, { de: 830, dura: .3, vol: .16, tipo: "square" }); tono(t, { de: 1245, dura: .22, vol: .1, tipo: "square" }); },
      svg: `<path d="M44 80l-10 56h72L96 80z" fill="#8FA39E" ${trazo}/><path d="M36 26l8 54h52l8-46 14-8z" fill="#D9E3DE" ${trazo}/><path d="M36 26h70l-34-12z" fill="#8FA39E" ${trazo}/><path d="M40 38H20v38" fill="none" stroke="#1D2B2A" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>` },
    { nombre: "Botella", suena: (t) => tono(t, { de: 392, a: 380, dura: .5, vol: .4 }),
      svg: `<path d="M58 14h24v34q22 12 22 36v40q0 12-12 12H48q-12 0-12-12V84q0-24 22-36z" fill="#6DA06F" ${trazo}/><path d="M36 88h68v28H36z" fill="#F4EFE1" ${trazo}/><path d="M56 8h28v12H56z" fill="#D4502A" ${trazo}/>` },
  ];
  function saltar(n) { n.classList.remove("golpe"); void n.offsetWidth; n.classList.add("golpe"); }

  const PASOS = 8;
  let patron = [[1, 0, 0, 0, 1, 0, 0, 0], [0, 0, 1, 0, 0, 0, 1, 0], [1, 1, 1, 1, 1, 1, 1, 1], [0, 0, 0, 1, 0, 0, 0, 0], [1, 0, 0, 0, 0, 1, 0, 0]];
  const objetos = [], casillas = [];
  CACHARROS.forEach((c, f) => {
    const b = el("button", { type: "button", className: "objeto", innerHTML: `<svg viewBox="0 0 140 138" aria-hidden="true">${c.svg}</svg>` });
    b.setAttribute("aria-label", "Tocar: " + c.nombre);
    b.addEventListener("click", () => { c.suena(ctx().currentTime); saltar(b); });
    objetos.push(b); $("objetos").append(b);

    const fila = el("div", { className: "fila" }, el("span", { textContent: c.nombre }));
    casillas.push(Array.from({ length: PASOS }, (_, p) => {
      const k = el("button", { type: "button", className: "paso" });
      k.setAttribute("aria-label", `${c.nombre}, golpe ${p + 1}`);
      k.addEventListener("click", () => { patron[f][p] = patron[f][p] ? 0 : 1; pintarPatron(); });
      fila.append(k);
      return k;
    }));
    $("ritmo").append(fila);
  });
  function pintarPatron() { casillas.forEach((fila, f) => fila.forEach((k, p) => k.setAttribute("aria-pressed", !!patron[f][p]))); }
  pintarPatron();

  let reloj = null, paso = 0, proximoGolpe = 0;
  function programar() {
    while (proximoGolpe < audio.currentTime + .12) {
      const p = paso, espera = Math.max(0, (proximoGolpe - audio.currentTime) * 1000);
      CACHARROS.forEach((c, f) => { if (patron[f][p]) c.suena(proximoGolpe); });
      setTimeout(() => {
        if (!reloj) return;
        casillas.forEach((fila, f) => {
          fila.forEach((k, i) => k.classList.toggle("ahora", i === p));
          if (patron[f][p]) saltar(objetos[f]);
        });
      }, espera);
      proximoGolpe += 30 / $("tempo").value;
      paso = (paso + 1) % PASOS;
    }
  }
  function parar() {
    clearInterval(reloj); reloj = null;
    casillas.flat().forEach((k) => k.classList.remove("ahora"));
    $("tocar").textContent = "Tocar"; $("tocar").setAttribute("aria-pressed", "false");
  }
  $("tocar").addEventListener("click", () => {
    if (reloj) return parar();
    paso = 0; proximoGolpe = ctx().currentTime + .05;
    reloj = setInterval(programar, 30);
    $("tocar").textContent = "Parar"; $("tocar").setAttribute("aria-pressed", "true");
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && reloj) parar(); });
  $("limpiar").addEventListener("click", () => { patron = patron.map((f) => f.map(() => 0)); pintarPatron(); });
  $("azar").addEventListener("click", () => {
    const densidad = [.3, .25, .6, .2, .25];
    patron = patron.map((f, i) => f.map((_, p) => (i === 0 && p === 0) || Math.random() < densidad[i] ? 1 : 0));
    pintarPatron();
  });

  /* ---------- Botijo ---------- */
  $("botijo").addEventListener("click", () => {
    CACHARROS[Math.floor(Math.random() * CACHARROS.length)].suena(ctx().currentTime);
    saltar($("botijo"));
  });
  addEventListener("pointermove", (e) => {
    const r = $("botijo").getBoundingClientRect();
    if (r.bottom < 0) return;
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .4);
    const m = Math.hypot(dx, dy) || 1, k = Math.min(9, m / 30);
    $("pupilas").setAttribute("transform", `translate(${dx / m * k} ${dy / m * k})`);
  }, { passive: true });

  const DICE = {
    quienes: "Sigue bajando, que se enciende.", carrete: "Esto va de lado.", fechas: "Toca un día y reserva.",
    local: "Aquí me encuentras.", extras: "¿Te llevas algo?", contacto: "Venga, escribe.", redes: "Nos vemos por ahí.",
  };
  const compadre = $("compadre"), compadreBoton = compadre.querySelector("button");
  let callar;
  compadreBoton.addEventListener("click", () => {
    CACHARROS[Math.floor(Math.random() * CACHARROS.length)].suena(ctx().currentTime);
    saltar(compadreBoton);
    $("compadreDice").textContent = DICE[compadre.dataset.en] || "";
    clearTimeout(callar);
    callar = setTimeout(() => { $("compadreDice").textContent = ""; }, 3500);
  });

  /* ---------- Escenas al bajar ---------- */
  const avance = (s) => {
    const r = s.getBoundingClientRect(), recorrido = r.height - innerHeight;
    return recorrido > 0 ? Math.min(1, Math.max(0, -r.top / recorrido)) : 1;
  };
  let pedido = false;
  function escenas() {
    pedido = false;
    const pista = $("pista");
    if (quieto.matches) { pista.style.transform = ""; return; }
    const n = avance($("quienes")) * 1.25 * palabras.length;
    palabras.forEach((p, i) => p.classList.toggle("on", i < n));
    pista.style.transform = `translateX(${-avance($("carrete")) * Math.max(0, pista.scrollWidth - raiz.clientWidth)}px)`;
  }
  const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(escenas); } };
  addEventListener("scroll", pedir, { passive: true });
  addEventListener("resize", pedir);
  quieto.addEventListener("change", pedir);
  escenas();

  const enlaces = [...document.querySelectorAll(".menu a")];
  const vigia = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    compadre.hidden = ["inicio", "balda"].includes(e.target.id);
    compadre.dataset.en = e.target.id;
    enlaces.forEach((a) => {
      if (a.hash !== "#" + e.target.id) return a.removeAttribute("aria-current");
      a.setAttribute("aria-current", "true");
      const menu = a.parentElement;
      menu.scrollLeft = a.offsetLeft - (menu.clientWidth - a.offsetWidth) / 2;
    });
  }), { rootMargin: "-45% 0px -50%" });
  document.querySelectorAll("main > section").forEach((s) => vigia.observe(s));
})();
