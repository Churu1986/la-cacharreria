# La Cacharrería Pub · Jaén

Archivo gráfico público de referencia para La Cacharrería: identidad visual, carteles, imágenes de ambiente y campañas de comunicación.

- **Local:** La Cacharrería Pub.
- **Ubicación:** Calle Rioja, 4 · Jaén, España.
- **Instagram:** [@lacacharreriapub](https://www.instagram.com/lacacharreriapub/).
- **Concepto de marca:** el tardeo y la noche del Boulevard.

## Material gráfico

| Colección | Contenido |
|---|---|
| [Diarios](carteles/diarios/) | Tardeo, días de la semana, fin de semana y noche |
| [Horarios](carteles/horarios/) | Carteles de apertura y horarios especiales |
| [Navidad 2026](carteles/navidad-2026/) | Tardebuena, Nochebuena, Nochevieja y diseños navideños |
| [Programación](carteles/programacion/) | Ejemplos de programación semanal |
| [Obrigado](carteles/obrigado/) | Fiesta temática y especial de Navidad |
| [Conciertos](carteles/conciertos/) | Cartelería de música en directo |
| [Empleo](carteles/empleo/) | Ejemplo de anuncio público de selección |
| [Guía visual](marca/GUIA-VISUAL.md) | Referencias para futuras piezas |

Las piezas son un archivo de campañas y ejemplos de diseño. Las fechas, horarios y promociones de cada cartel corresponden a su campaña; no deben interpretarse automáticamente como vigentes. Consulta el perfil oficial para la información actual.

Los logotipos, fotografías e imágenes de terceros conservan los derechos de sus respectivos titulares. Este repositorio no concede licencias de reutilización de marcas o material de terceros.

## Web

HTML, CSS y JavaScript sin compilación: sirve la carpeta con cualquier servidor estático, por ejemplo `python3 -m http.server`.

- **Contenido:** todo se edita en `js/contenido.js`. Lo que esté vacío sale marcado como pendiente.
- **Imágenes:** `img/` contiene copias reducidas y recortes de `carteles/`. El logo (`img/logo.svg`) está vectorizado a partir de un cartel; si aparece el archivo original, sustitúyelo.
- **Botellas:** las fotos de `img/botellas/` vienen de Wikimedia Commons, recortadas. Autor y licencia de cada una están en `js/contenido.js` y salen en el pie; no quites esos créditos.
- **Antes de publicar:** confirma los eventos, y quita la línea `noindex` de `index.html`.

La estructura toma como referencia javimorenodj.com; el diseño, los dibujos y los sonidos son propios. Las tipografías (Gloock y Jost) tienen licencia OFL, incluida en `fonts/`.
