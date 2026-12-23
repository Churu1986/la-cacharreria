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

  /* ---------- Ambiente: tardeo o noche ---------- */
  const botonesModo = document.querySelectorAll(".modos button");
  function ponerModo(modo, guardar) {
    raiz.dataset.modo = modo;
    botonesModo.forEach((b) => b.setAttribute("aria-pressed", b.dataset.modo === modo));
    if (guardar) try { localStorage.setItem("ambiente", modo); } catch { /* sin almacenamiento */ }
  }
  botonesModo.forEach((b) => b.addEventListener("click", () => ponerModo(b.dataset.modo, true)));
  let guardado = null;
  try { guardado = localStorage.getItem("ambiente"); } catch { /* sin almacenamiento */ }
  const hora = new Date().getHours();
  ponerModo(guardado === "tardeo" || guardado === "noche" ? guardado : hora >= 21 || hora < 7 ? "noche" : "tardeo");

  /* ---------- Contenido ---------- */
  const hoy = iso(new Date());
  const eventos = [...C.eventos].sort((a, b) => a.dia.localeCompare(b.dia));
  const proximas = eventos.filter((f) => f.dia >= hoy);
  const siguiente = proximas[0];

  if (siguiente) {
    $("pRotulo").textContent = siguiente.dia === hoy ? "Es hoy" : "Próximo evento";
    $("pSitio").textContent = siguiente.titulo;
    $("pCuando").textContent = larga(siguiente.dia) + (siguiente.hora ? `, desde las ${siguiente.hora}` : "");
  } else {
    $("pSitio").textContent = "Por anunciar";
    $("pCuando").textContent = "Mientras tanto, puedes reservar cualquier día.";
  }

  const frases = [C.nombre, siguiente ? `${siguiente.titulo}, ${larga(siguiente.dia)}` : "Tardeo y noche", "Reservas todos los días", "Calle Rioja, 4, Jaén", "@lacacharreriapub", "Tira de la lámpara"];
  for (let i = 0; i < 8; i++) frases.forEach((f) => $("cinta").append(el("span", { textContent: f })));

  const palabras = (C.presentacion || "Pendiente: texto de presentación.").split(/\s+/)
    .map((p) => el("span", { textContent: p + " " }));
  $("presentacion").append(...palabras);

  function figura(f) {
    const n = el("figure", { className: "foto" }, el("div", { className: "foto-caja" }, el("img", { src: f.src, alt: f.alt || "" })));
    if (f.pie) n.append(el("figcaption", { textContent: f.pie }));
    return n;
  }
  $("pista").append(...C.semana.map(figura), ...C.fotos.map(figura));
  if (!C.fotos.length) $("pista").append(el("figure", { className: "foto pide" }, el("div", { className: "foto-caja" }, pendiente("fotos reales del local y de sus noches"))));

  if (proximas.length) {
    proximas.forEach((f) => {
      const cuando = aFecha(f.dia).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
      const datos = el("div", {}, el("time", { dateTime: f.dia, textContent: cuando }), el("b", { textContent: f.titulo }));
      datos.append([f.hora && `Desde las ${f.hora}`, f.nota, f.completo && "Completo"].filter(Boolean).join(". "));
      if (f.entradas && !f.completo) datos.append(" ", el("a", { href: f.entradas, textContent: "Entradas" }));
      const imagen = f.cartel ? el("img", { src: f.cartel, alt: "", loading: "lazy" }) : el("span", { className: "cita-hueco", textContent: aFecha(f.dia).getDate(), role: "presentation" });
      $("lista").append(el("div", { className: "cita" }, imagen, datos));
    });
  } else {
    $("lista").append(pendiente("eventos confirmados"));
  }

  if (C.redes.length) C.redes.forEach((r) => $("redesLista").append(el("a", { className: "boton", href: r.url, textContent: r.nombre, target: "_blank", rel: "me noopener" })));
  else $("redesLista").append(pendiente("enlaces a redes"));

  const { direccion, mapa, carta } = C.local;
  $("direccion").append(direccion ? el("p", { textContent: direccion }) : pendiente("dirección"));
  if (mapa) $("direccion").append(el("a", { className: "boton", href: mapa, textContent: "Cómo llegar" }));

  /* Horario: cada noche cuenta como del día en que se abre. */
  const { abre, cierra, ampliacion, diasEspeciales } = C.local;
  const hh = (h) => String(h).padStart(2, "0") + ":00";
  const extra = (dia) => ampliacion && dia >= ampliacion.desde && dia <= ampliacion.hasta ? ampliacion.horas : 0;
  const partes = () => Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  function pintarAbierto() {
    const p = partes(), h = +p.hour + p.minute / 60;
    const d = aFecha(`${p.year}-${p.month}-${p.day}`);
    if (h < 12) d.setDate(d.getDate() - 1); // de madrugada sigue siendo la noche anterior
    const dia = iso(d), cierre = cierra[d.getDay()] + extra(dia);
    let texto, si = false;
    if (diasEspeciales.includes(dia)) texto = "Horario especial: mira los eventos";
    else if (C.diasCerrados.includes(dia)) texto = "Cerrado";
    else if (h >= abre || h < cierre) { si = true; texto = `Abierto ahora, hasta las ${hh(cierre)}`; }
    else texto = `Cerrado ahora, abrimos a las ${hh(abre)}`;
    document.querySelectorAll("[data-abierto]").forEach((n) => { n.textContent = texto; n.classList.toggle("si", si); });
  }
  pintarAbierto(); setInterval(pintarAbierto, 60000);
  const tramos = (mas) => [["Domingo a jueves", cierra[0]], ["Viernes y sábado", cierra[5]]].map(([dias, c]) => el("p", { className: "horas" }, el("b", { textContent: dias }), ` ${hh(abre)} a ${hh(c + mas)}`));
  $("horario").append(...tramos(0));
  if (ampliacion && hoy <= ampliacion.hasta) {
    const corta = (f) => aFecha(f).toLocaleDateString("es-ES", { day: "numeric", month: "long" });
    $("horario").append(el("div", { className: "ampliado" }, el("b", { textContent: `Del ${corta(ampliacion.desde)} al ${corta(ampliacion.hasta)}, ${ampliacion.horas} horas más` }), ...tramos(ampliacion.horas)));
  }
  $("carta").append(carta ? el("a", { className: "boton", href: carta, textContent: "Ver la carta" }) : pendiente("carta de copas y comida"));

  document.querySelectorAll("[data-extra]").forEach((a) => {
    const url = C.extras[a.dataset.extra];
    a.append(url ? el("a", { className: "boton", href: url, textContent: "Ver " + a.querySelector("h3").textContent.toLowerCase() }) : pendiente("enlace"));
  });

  if (siguiente && siguiente.dia > hoy) {
    const contar = () => {
      const min = Math.max(0, Math.floor((new Date(siguiente.dia + "T" + (siguiente.hora || "00:00")) - Date.now()) / 60000));
      const dias = Math.floor(min / 1440);
      $("pCuenta").textContent = `Faltan ${dias ? dias + (dias === 1 ? " día, " : " días, ") : ""}${Math.floor(min / 60) % 24} h y ${min % 60} min`;
    };
    $("pCuenta").hidden = false;
    contar(); setInterval(contar, 30000);
  }

  const { email, whatsapp, instagram } = C.contacto;
  const enlaceInstagram = () => el("a", { href: `https://www.instagram.com/${instagram}/`, target: "_blank", rel: "noopener", textContent: "@" + instagram });
  if (email) $("contactoDirecto").append("O escribe a ", el("a", { href: "mailto:" + email, textContent: email }));
  else if (!whatsapp) $("contactoDirecto").append(pendiente("WhatsApp o email para reservas"));
  $("anio").textContent = new Date().getFullYear();

  /* ---------- Calendario ---------- */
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
      const delDia = eventos.filter((f) => f.dia === clave);
      const evento = delDia.map((f) => f.titulo).join(" y ");
      const completo = delDia.some((f) => f.completo);
      const clase = evento ? " evento" : "";
      let celda;
      if (clave >= hoy && !completo && !C.diasCerrados.includes(clave)) {
        celda = el("button", { type: "button", className: "dia pedible" + clase, textContent: n, title: evento });
        celda.setAttribute("aria-label", `Reservar el ${larga(clave)}${evento ? ", " + evento : ""}`);
        celda.addEventListener("click", () => abrirHoja(clave));
      } else {
        celda = el("span", { className: "dia" + clase + (clave < hoy ? " pasado" : ""), textContent: n, title: evento + (completo ? ", completo" : "") });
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
      const texto = mensaje(), aviso = $("aviso");
      let copiado = true;
      try { await navigator.clipboard.writeText(texto); } catch { copiado = false; }
      aviso.replaceChildren(copiado ? "Copiado, pero aún no enviado. " : "Aún no enviado. Copia este texto: " + texto + " ");
      if (instagram) aviso.append("Pégalo en un mensaje directo a ", enlaceInstagram(), ".");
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

  const trazo = 'stroke="var(--tinta)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  /* Botellas dibujadas para el pub. No imitan ninguna marca: las oficiales entran por C.botellas. */
  const CACHARROS = [
    { nombre: "Ginebra", cara: [70, 88], suena: (t) => tono(t, { de: 150, a: 42, dura: .32, vol: .8 }),
      svg: `<path d="M60 18h20v24q34 12 34 48 0 46-44 46T26 90q0-36 34-48z" fill="#7FA06A" ${trazo}/><path d="M57 4h26v16H57z" fill="#6B2F12" ${trazo}/><circle cx="70" cy="92" r="29" fill="#F8EBD3" ${trazo}/><path d="M70 58q-16-2-20-14 14 0 20 14 6-14 20-14-4 12-20 14z" fill="#3F6237"/>` },
    { nombre: "Ron dorado", cara: [70, 92], suena: (t) => { ruido(t, { corte: 1400, dura: .17, vol: .5 }); tono(t, { de: 210, a: 150, dura: .1, vol: .3, tipo: "triangle" }); },
      svg: `<path d="M59 18h22l3 26q28 24 26 92H30q-2-68 26-92z" fill="#E08A1E" ${trazo}/><path d="M56 4h28v16H56z" fill="#F8EBD3" ${trazo}/><path d="M38 116a32 36 0 0 1 64 0z" fill="#F8EBD3" ${trazo}/><path d="M70 70v-14M54 74l-7-10M86 74l7-10" ${trazo}/>` },
    { nombre: "Whisky", cara: [70, 100], suena: (t) => ruido(t, { corte: 7000, dura: .06, vol: .35 }),
      svg: `<path d="M56 34h28v18h26l10 14v56l-10 14H30l-10-14V66l10-14h26z" fill="#B4531A" ${trazo}/><circle cx="70" cy="20" r="15" fill="#6B2F12" ${trazo}/><path d="M34 82h72v38H34z" fill="#F8EBD3" ${trazo}/><path d="M34 66h72" ${trazo}/>` },
    { nombre: "Vodka", cara: [70, 92], suena: (t) => { tono(t, { de: 830, dura: .3, vol: .16, tipo: "square" }); tono(t, { de: 1245, dura: .22, vol: .1, tipo: "square" }); },
      svg: `<path d="M60 18h20l6 24 24 30-8 64H38l-8-64 24-30z" fill="#9C8ADB" ${trazo}/><path d="M54 42h32M30 72h80M54 42l16 30 16-30M38 136l-8-64 40 0" fill="none" stroke="#F8EBD3" stroke-width="3" stroke-linejoin="round"/><path d="M57 4h26v16H57z" fill="#F2A516" ${trazo}/><path d="M40 78h60l-4 36H44z" fill="#F8EBD3" ${trazo}/>` },
    { nombre: "Ginebra seca", cara: [70, 96], suena: (t) => tono(t, { de: 392, a: 380, dura: .5, vol: .4 }),
      svg: `<path d="M62 18h16l28 118H34z" fill="#2F8C86" ${trazo}/><path d="M58 4h24v16H58z" fill="#F8EBD3" ${trazo}/><path d="M49 74h42l10 42H39z" fill="#F8EBD3" ${trazo}/><path d="M57 60a13 12 0 0 1 26 0z" fill="#F2A516" ${trazo}/>` },
    { nombre: "Ron añejo", cara: [70, 100], suena: (t) => { tono(t, { de: 90, a: 70, dura: .28, vol: .5, tipo: "triangle" }); ruido(t, { corte: 3000, dura: .1, vol: .15 }); },
      svg: `<path d="M61 16h18v42q24 4 24 26v40q0 12-12 12H49q-12 0-12-12V84q0-22 24-26z" fill="#6E1F2B" ${trazo}/><path d="M57 2h26v16H57z" fill="#F2A516" ${trazo}/><path d="M37 84h66v34H37z" fill="#F8EBD3" ${trazo}/><path d="M74 62a9 9 0 1 0 4 14 8 8 0 0 1-4-14z" fill="#F2A516"/>` },
  ];
  /* Cada botella es un personaje: cuerpo, cara, brazos y pies. */
  const dibujar = (c) => {
    const [x, y] = c.cara;
    const ojo = (cx) => `<circle cx="${cx}" cy="${y}" r="9.5" fill="#FFFDF6" stroke="#2B150A" stroke-width="3"/><circle class="pupila" cx="${cx}" cy="${y}" r="4.5" fill="#2B150A"/>`;
    return `<svg class="personaje" viewBox="0 0 140 176" aria-hidden="true">
      <g class="pie-i"><path d="M54 134v32H40" fill="none" ${trazo.replace('"5"', '"6"')}/></g><g class="pie-d"><path d="M86 134v32h14" fill="none" ${trazo.replace('"5"', '"6"')}/></g>
      <g class="cuerpo"><path class="brazo-i" d="M34 98Q14 96 8 76" fill="none" ${trazo.replace('"5"', '"6"')}/><path class="brazo-d" d="M106 98q20-2 26-22" fill="none" ${trazo.replace('"5"', '"6"')}/>
      ${c.svg}<g class="parpados">${ojo(x - 12)}${ojo(x + 12)}</g><path class="boca" d="M${x - 8} ${y + 14}q8 9 16 0" fill="none" stroke="#2B150A" stroke-width="4" stroke-linecap="round"/></g></svg>`;
  };
  function saltar(n) { n.classList.remove("golpe"); void n.offsetWidth; n.classList.add("golpe"); }

  C.botellas.filter((b) => b.imagen && b.credito).forEach(({ marca, credito: c }) => {
    const enlace = (href, texto) => el("a", { href, textContent: texto, target: "_blank", rel: "noopener" });
    $("creditos").hidden = false;
    $("creditos").querySelector("ul").append(el("li", {}, `${marca}: foto de ${c.autor}, `, enlace(c.fuente, "original"), ", ", enlace(c.enlace, c.licencia), ". Recortada, con la misma licencia."));
  });
  $("marcas").textContent = C.botellas.map((b) => b.marca).join(" · ");
  const PASOS = 8;
  let patron = [[1, 0, 0, 0, 1, 0, 0, 0], [0, 0, 1, 0, 0, 0, 1, 0], [1, 1, 1, 1, 1, 1, 1, 1], [0, 0, 0, 1, 0, 0, 0, 0], [1, 0, 0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0, 0, 1]];
  const objetos = [], casillas = [];
  CACHARROS.forEach((c, f) => {
    const crear = (donde) => {
      const b = el("button", { type: "button", className: "objeto", innerHTML: dibujar(c) });
      b.style.setProperty("--i", f);
      const { marca, imagen } = C.botellas[f] || {};
      if (C.botellas.some((o) => o.imagen)) { // junto a fotos reales, sin cara, brazos ni pies
        b.classList.add("sobria");
        if (!imagen) b.querySelector("svg").setAttribute("viewBox", "0 -38 140 176");
      }
      if (imagen) { // foto oficial: se mueve entera, sin cara ni retoques
        const foto = document.createElementNS("http://www.w3.org/2000/svg", "image");
        Object.entries({ href: imagen, x: 15, y: 0, width: 110, height: 172, preserveAspectRatio: "xMidYMax meet" }).forEach(([k, v]) => foto.setAttribute(k, v));
        const cuerpo = b.querySelector(".cuerpo");
        cuerpo.replaceChildren(foto);
        b.querySelector("svg").replaceChildren(cuerpo);
      }
      b.setAttribute("aria-label", "Tocar: " + (imagen ? marca : c.nombre));
      b.addEventListener("click", () => { c.suena(ctx().currentTime); saltar(b); });
      $(donde).append(b);
      return b;
    };
    crear("cuadrilla");
    objetos.push(crear("objetos"));

    const fila = el("div", { className: "fila" }, el("span", { textContent: C.botellas[f]?.imagen ? C.botellas[f].marca : c.nombre }));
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
    const densidad = [.3, .25, .6, .2, .25, .2];
    patron = patron.map((f, i) => f.map((_, p) => (i === 0 && p === 0) || Math.random() < densidad[i] ? 1 : 0));
    pintarPatron();
  });

  /* ---------- Lámpara ---------- */
  $("lampara").addEventListener("click", () => {
    tono(ctx().currentTime, { de: 1800, a: 300, dura: .04, vol: .25, tipo: "square" });
    saltar($("lampara"));
    ponerModo(raiz.dataset.modo === "noche" ? "tardeo" : "noche", true);
  });

  /* ---------- Portada en movimiento ---------- */
  const letras = [...document.querySelectorAll("#gigante .letra")].map((fuera) => ({ fuera, dentro: fuera.firstElementChild, x: 0, y: 0 }));

  const svg = (html) => { const n = document.createElementNS("http://www.w3.org/2000/svg", "g"); n.innerHTML = html; return n; };
  let mosaico = "";
  for (let y = -48; y <= 48; y += 12) for (let x = -48; x <= 48; x += 12) {
    if (Math.hypot(x, y) > 49) continue;
    const tono = ["#F8EBD3", "#F2A516", "#C9BFF0", "#5B4A9A", "#E07BD0"][Math.abs(x * 7 + y * 3) / 12 % 5];
    mosaico += `<rect class="espejo" x="${60 + x - 5}" y="${152 + y - 5}" width="10" height="10" fill="${tono}" style="--d:${-((x * 5 + y * 11 + 900) % 16) / 10}"/>`;
  }
  $("espejos").append(svg(mosaico));
  $("luna").querySelector("g").append(svg(mosaico));

  const luces = $("luces"), pincel = luces.getContext("2d"), portada = $("inicio");
  const motas = Array.from({ length: 46 }, (_, i) => ({ x: Math.random(), y: Math.random(), v: .4 + Math.random(), t: 2 + Math.random() * 4, c: ["#F2A516", "#C04AD0", "#6A5AE0", "#FFD98A"][i % 4] }));
  const pupilas = [...document.querySelectorAll(".pupila")];
  let ancho = 0, alto = 0, raton = null, enPortada = true, fotograma = 0;
  function medir() {
    const r = portada.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio);
    ancho = r.width; alto = r.height;
    luces.width = ancho * dpr; luces.height = alto * dpr;
    pincel.setTransform(dpr, 0, 0, dpr, 0, 0);
    const dibujo = $("gigante").getBoundingClientRect(), escala = dibujo.width / 517;
    letras.forEach((l) => {
      const c = l.fuera.getBBox();
      l.x = dibujo.left - r.left + (c.x + c.width / 2) * escala;
      l.y = dibujo.top - r.top + (c.y + c.height / 2) * escala;
    });
  }
  function bailar(ms) {
    fotograma = 0;
    if (!enPortada || document.hidden || quieto.matches) return;
    const t = ms / 1000, noche = raiz.dataset.modo === "noche", fuerza = 4;
    letras.forEach((l, i) => {
      let y = Math.sin(t * (noche ? 5.6 : 2.2) - i * .55) * fuerza * (noche ? .75 : .45), giro = Math.sin(t * 1.7 + i) * (noche ? 4 : 2);
      if (raton) {
        const dx = raton.x - l.x, cerca = Math.max(0, 1 - Math.hypot(dx, raton.y - l.y) / (ancho * .14));
        y -= cerca * fuerza * 3; giro += cerca * Math.sign(dx) * -14;
      }
      l.dentro.style.transform = `translateY(${y.toFixed(1)}px) rotate(${giro.toFixed(1)}deg)`;
    });
    pincel.clearRect(0, 0, ancho, alto);
    motas.forEach((m, i) => {
      let x, y, r;
      if (noche) { // reflejos de la bola girando por la sala
        const a = t * .35 * (i % 2 ? 1 : -1) + i * 2.4;
        x = ancho * (.5 + Math.cos(a) * (.15 + m.x * .5)); y = alto * (.4 + Math.sin(a) * (.1 + m.y * .4)); r = m.t * 2.6;
        pincel.globalAlpha = .28 + .22 * Math.sin(t * 3 + i);
      } else { // polvo dorado a contraluz
        x = (m.x * ancho + Math.sin(t * m.v + i) * 24); y = (1 - ((t * m.v * .03 + m.y) % 1)) * alto; r = m.t * .8;
        pincel.globalAlpha = .35 + .3 * Math.sin(t * 2 + i);
      }
      pincel.fillStyle = noche ? m.c : "#D9820E";
      pincel.beginPath(); pincel.ellipse(x, y, r * (noche ? 1.6 : 1), r, .5, 0, 7); pincel.fill();
    });
    fotograma = requestAnimationFrame(bailar);
  }
  const arrancar = () => { if (!fotograma) fotograma = requestAnimationFrame(bailar); };
  new ResizeObserver(medir).observe(portada);
  document.fonts.ready.then(medir);
  new IntersectionObserver(([e]) => { enPortada = e.isIntersecting; arrancar(); }).observe(portada);
  document.addEventListener("visibilitychange", arrancar);
  quieto.addEventListener("change", arrancar);
  portada.addEventListener("pointermove", (e) => {
    const r = portada.getBoundingClientRect();
    raton = { x: e.clientX - r.left, y: e.clientY - r.top };
  }, { passive: true });
  portada.addEventListener("pointerleave", () => { raton = null; });
  addEventListener("pointermove", (e) => pupilas.forEach((p) => {
    const r = p.ownerSVGElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .55), m = Math.hypot(dx, dy) || 1;
    p.setAttribute("transform", `translate(${(dx / m * 4).toFixed(1)} ${(dy / m * 4).toFixed(1)})`);
  }), { passive: true });

  /* ---------- Del tardeo a la noche: la calle ---------- */
  let casas = "", x0 = -40;
  [120, 160, 96, 142, 110, 176, 104, 150, 122, 90, 168].forEach((h, i) => {
    const w = 100 + (i * 37) % 40;
    casas += `<path d="M${x0} 220V${220 - h}h${w}V220z" fill="${i % 2 ? "#2A1512" : "#36190F"}"/>`;
    for (let y = 220 - h + 16; y < 190; y += 30) for (let x = x0 + 16; x < x0 + w - 18; x += 28) casas += `<rect class="ventana" x="${x}" y="${y}" width="14" height="18"/>`;
    x0 += w;
  });
  $("calle").append(svg(casas));
  const ventanas = [...document.querySelectorAll(".ventana")].map((v, i) => [v, .25 + (i * 37 % 60) / 100]);
  $("estrellas").append(svg(Array.from({ length: 60 }, (_, i) => `<ellipse class="espejo" cx="${i * 397 % 1000}" cy="${i * 211 % 760}" rx="1.6" ry="2.6" fill="#F8EBD3" style="--d:${-(i % 16) / 10}"/>`).join("")));
  const CIELOS = [[163, 67, 26], [92, 28, 44], [18, 9, 22]];
  const mezcla = (p) => { const i = p < .5 ? 0 : 1, k = p * 2 - i; return CIELOS[i].map((v, j) => Math.round(v + (CIELOS[i + 1][j] - v) * k)); };

  /* ---------- Escenas al bajar ---------- */
  const avance = (s) => {
    const r = s.getBoundingClientRect(), recorrido = r.height - innerHeight;
    return recorrido > 0 ? Math.min(1, Math.max(0, -r.top / recorrido)) : 1;
  };
  const calleFija = document.querySelector(".quienes-fijo"), figuras = [...document.querySelectorAll(".foto")];
  let pedido = false;
  function escenas() {
    pedido = false;
    const pista = $("pista");
    const c = $("contacto").getBoundingClientRect();
    const lleno = quieto.matches ? 1 : Math.min(1, Math.max(0, (innerHeight - c.top) / (innerHeight * .9)));
    $("liquido").setAttribute("transform", `translate(0 ${98 - lleno * 74})`);
    if (quieto.matches) {
      pista.style.transform = ""; figuras.forEach((f) => { f.style.transform = ""; });
      calleFija.style.background = ""; return;
    }
    const p = avance($("quienes"));
    palabras.forEach((s, i) => s.classList.toggle("on", i < p * 1.25 * palabras.length));
    calleFija.style.background = `rgb(${mezcla(p)})`;
    $("sol").style.transform = `translateY(${p * 95}vh)`;
    $("luna").style.transform = `translateY(${-105 + Math.min(1, Math.max(0, (p - .5) / .35)) * 105}%)`;
    $("cielo").style.opacity = Math.max(0, p * 2 - 1);
    ventanas.forEach(([v, cuando]) => v.classList.toggle("on", p > cuando));

    const q = $("carrete").getBoundingClientRect();
    if (q.top < innerHeight && q.bottom > 0) {
      const giro = avance($("carrete")), recorrido = Math.max(0, pista.scrollWidth - raiz.clientWidth);
      pista.style.transform = `translateX(${-giro * recorrido}px)`;
      figuras.forEach((f) => {
        const d = Math.max(-1, Math.min(1, (f.offsetLeft + f.offsetWidth / 2 - giro * recorrido - innerWidth / 2) / (innerWidth / 2)));
        f.style.transform = `rotate(${(d * 5).toFixed(2)}deg) translateY(${(d * d * 36).toFixed(1)}px) scale(${(1 - d * d * .12).toFixed(3)})`;
      });
    }
  }
  const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(escenas); } };
  addEventListener("scroll", pedir, { passive: true });
  addEventListener("resize", pedir);
  quieto.addEventListener("change", pedir);
  escenas();

  raiz.classList.add("anima");
  const aparece = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("visto"); aparece.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8%" });
  document.querySelectorAll("main .ancho h2, .carrete h2, .calendario, .cita, .local-rejilla > div, .extra, .fila, .redes-lista .boton").forEach((n) => { n.classList.add("asoma"); aparece.observe(n); });

  const enlaces = [...document.querySelectorAll(".menu a")];
  const vigia = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    $("flotante").hidden = ["inicio", "barra", "contacto", "redes"].includes(e.target.id);
    enlaces.forEach((a) => {
      if (a.hash !== "#" + e.target.id) return a.removeAttribute("aria-current");
      a.setAttribute("aria-current", "true");
      const menu = a.parentElement;
      menu.scrollLeft = a.offsetLeft - (menu.clientWidth - a.offsetWidth) / 2;
    });
  }), { rootMargin: "-45% 0px -50%" });
  document.querySelectorAll("main > section").forEach((s) => vigia.observe(s));
})();
