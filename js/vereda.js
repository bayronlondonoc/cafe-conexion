/* VEREDA · movimiento de la marca
   Corre después de js/main.js (defer). Todo es mejora progresiva: si algo falla, la página se ve
   completa y quieta. Cada parte va envuelta en safe(): un error en una no apaga las demás.

   Partes:
     palabras()   titulares que suben palabra por palabra ........................ [data-palabras]
     entradas()   fotos que se abren como ventana y dibujos de línea que se trazan  [data-revelar] [data-dibujo]
     contar()     cifras que cuentan al aparecer (el número final ya está en el HTML) [data-contar]
     manifiesto() la frase se enciende palabra por palabra mientras se lee ........ [data-manifiesto]
     historia()   escena fija del origen: el scroll dibuja la finca y pasa capítulos [data-historia]
     topo()       curvas de nivel vivas en WebGL que se levantan con el cursor .... canvas[data-topo]
     sello()      el sello de origen gira con el scroll (si CSS no puede solo) ..... .sello__giro
     hora()       la luz de Medellín en este momento ............................... [data-hora]
     camino()     la línea fina de la izquierda que se traza al bajar (pantallas anchas)
     bolsas()     las bolsas de las colecciones se inclinan con el mouse ............ .coleccion__escena
     transicion() recuerda dónde hiciste clic: la página nueva se abre desde ahí */
(function () {
  'use strict';
  var w = window, d = document, html = d.documentElement;
  html.classList.add('vjs', 'vereda-ok');

  var mm = function (q) { return !!(w.matchMedia && w.matchMedia(q).matches); };
  var quieto = mm('(prefers-reduced-motion: reduce)');
  var puntero = mm('(hover: hover) and (pointer: fine)');

  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function safe(nombre, fn) {
    try { fn(); } catch (e) { if (w.console && console.warn) console.warn('[VEREDA] ' + nombre + ':', e); }
  }

  /* Un solo observador para todo lo que «entra» al bajar. */
  var alEntrar = (function () {
    if (!('IntersectionObserver' in w)) return function (el, fn) { fn(el); };
    var fns = new WeakMap();
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var fn = fns.get(e.target);
        if (fn) fn(e.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    return function (el, fn) { fns.set(el, fn); io.observe(el); };
  })();

  /* Scroll: una sola escucha y un solo cuadro por frame para todas las partes que lo usan. */
  var alScroll = [];
  var pedirCuadro = (function () {
    var pedido = false;
    function cuadro() { pedido = false; alScroll.forEach(function (fn) { safe('scroll', fn); }); }
    function pedir() { if (!pedido) { pedido = true; w.requestAnimationFrame(cuadro); } }
    w.addEventListener('scroll', pedir, { passive: true });
    w.addEventListener('resize', pedir);
    return pedir;
  })();

  /* Parte un texto en palabras (respeta <em>, <b> y <br>). La puntuación suelta se pega a la palabra
     anterior para que nunca quede sola al empezar una línea. */
  function partir(el, conInterior) {
    var i = 0, ultima = null;
    function hoja(texto) {
      var s = d.createElement('span');
      s.className = 'pal';
      s.style.setProperty('--i', i++);
      var dentro = s;
      if (conInterior) {
        dentro = d.createElement('span');
        dentro.className = 'pal__in';
        s.appendChild(dentro);
      }
      dentro.textContent = texto;
      ultima = dentro;
      return s;
    }
    (function recorrer(nodo) {
      Array.prototype.slice.call(nodo.childNodes).forEach(function (hijo) {
        if (hijo.nodeType === 3) {
          var frag = d.createDocumentFragment();
          hijo.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(' ')); ultima = null; return; }
            if (ultima && !/[\p{L}\p{N}]/u.test(p)) { ultima.textContent += p; return; }
            frag.appendChild(hoja(p));
          });
          nodo.replaceChild(frag, hijo);
        } else if (hijo.nodeType === 1 && hijo.tagName !== 'BR' && !hijo.classList.contains('pal')) {
          recorrer(hijo);
        } else if (hijo.tagName === 'BR') {
          ultima = null;
        }
      });
    })(el);
    el.style.setProperty('--n', i);
    el.classList.add('partido');
    return i;
  }

  /* ---------- Titulares que suben palabra por palabra ---------- */
  function palabras() {
    $$('[data-palabras]').forEach(function (el) {
      partir(el, true);
      alEntrar(el, function () { el.classList.add('dentro'); });
    });
  }

  /* ---------- Fotos que se abren y dibujos que se trazan ---------- */
  function entradas() {
    $$('[data-revelar], [data-dibujo]').forEach(function (el) {
      alEntrar(el, function () { el.classList.add('dentro'); });
    });
  }

  /* ---------- Cifras que cuentan ----------
     Formato colombiano (1.750). Con data-contar="año" no lleva punto de miles. */
  function contar() {
    function miles(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
    $$('[data-contar]').forEach(function (el) {
      var final = parseInt(String(el.textContent).replace(/\D/g, ''), 10);
      if (!final) return;
      var desde = parseInt(el.getAttribute('data-desde') || '0', 10);
      var conPunto = el.getAttribute('data-contar') !== 'año';
      function pintar(v) { el.textContent = conPunto ? miles(v) : String(v); }
      pintar(desde);
      alEntrar(el, function () {
        var t0 = w.performance.now(), dur = quieto ? 500 : 1900;
        (function paso() {
          var k = clamp((w.performance.now() - t0) / dur, 0, 1);
          pintar(Math.round(desde + (final - desde) * (1 - Math.pow(1 - k, 4))));
          if (k < 1) w.requestAnimationFrame(paso);
        })();
      });
    });
  }

  /* ---------- Manifiesto ----------
     --p va de 0 a 1 mientras la frase sube por la pantalla; el CSS enciende cada palabra. */
  function manifiesto() {
    $$('[data-manifiesto]').forEach(function (sec) {
      var frase = $('[data-frase]', sec) || sec;
      partir(frase, false);
      function medir() {
        var r = frase.getBoundingClientRect(), vh = w.innerHeight;
        if (r.bottom < -vh || r.top > vh * 2) return;
        var p = clamp((vh * 0.9 - r.top) / (vh * 0.62), 0, 1);
        sec.style.setProperty('--p', p.toFixed(3));
      }
      alScroll.push(medir);
      medir();
    });
  }

  /* ---------- Historia del origen ----------
     La sección mide 4,3 pantallas; la escena queda fija y --p (0 → 1) dibuja cada trazo según
     su rango (--a, --b). Cada cuarto del recorrido es un capítulo: 1998, 1.750, Hoy y Aquí. */
  var etapaHistoria = 0;
  function historia() {
    var sec = $('[data-historia]');
    if (!sec) return;
    sec.classList.add('historia--viva');
    function medir() {
      var r = sec.getBoundingClientRect(), vh = w.innerHeight;
      var recorrido = r.height - vh;
      if (recorrido <= 0) return;
      if (r.bottom < -vh || r.top > vh * 1.5) return;
      var p = clamp(-r.top / recorrido, 0, 1);
      sec.style.setProperty('--p', p.toFixed(4));
      var e = Math.min(4, Math.floor(p * 4) + 1);
      if (e !== etapaHistoria) {
        etapaHistoria = e;
        sec.setAttribute('data-etapa', e);
        if (camino.alCambiar) camino.alCambiar();
      }
    }
    alScroll.push(medir);
    medir();
  }

  /* ---------- Curvas de nivel vivas (WebGL) ----------
     Un relieve de ruido fractal que se mueve muy despacio; cada 5 curvas, una más marcada, y la
     curva de los 1.750 m en Panela. Con el cursor encima, la montaña se levanta ahí.
     Sin WebGL queda el dibujo quieto de CSS. Fuera de pantalla, o con la pestaña oculta, se pausa. */
  function topo() {
    $$('canvas[data-topo]').forEach(function (canvas) {
      var caja = canvas.parentNode;
      var gl = null, v2 = true;
      var opciones = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' };
      try { gl = canvas.getContext('webgl2', opciones); } catch (e) {}
      if (!gl) {
        v2 = false;
        try { gl = canvas.getContext('webgl', opciones) || canvas.getContext('experimental-webgl', opciones); } catch (e) {}
        if (!gl || !gl.getExtension('OES_standard_derivatives')) return;
      }

      var cuerpo = [
        'uniform vec2 u_res; uniform float u_t; uniform vec3 u_raton; uniform float u_escala;',
        'uniform vec3 u_linea; uniform vec3 u_indice; uniform vec3 u_marca; uniform float u_alfa;',
        'float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
        'float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);',
        '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }',
        'float fbm(vec2 p){ float v = 0.0, a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);',
        '  for (int i = 0; i < 5; i++) { v += a * ruido(p); p = m * p; a *= 0.5; } return v; }',
        'void main(){',
        '  vec2 uv = gl_FragCoord.xy / u_res.y;',
        '  vec2 q = uv * u_escala + vec2(u_t * 0.011, -u_t * 0.007);',
        '  float h = fbm(q + 0.42 * vec2(fbm(q + vec2(1.7, 9.2) + u_t * 0.006), fbm(q + vec2(8.3, 2.8) - u_t * 0.005)));',
        '  vec2 m = u_raton.xy / u_res.y; float dm = distance(uv, m);',
        '  h += u_raton.z * 0.2 * exp(-dm * dm / 0.016);',
        '  float v = h * 24.0; float fw = max(fwidth(v), 1e-4);',
        '  float linea = 1.0 - smoothstep(0.0, 1.15, abs(fract(v - 0.5) - 0.5) / fw);',
        '  float v5 = v / 5.0;',
        '  float indice = 1.0 - smoothstep(0.0, 1.7, abs(fract(v5 - 0.5) - 0.5) / max(fwidth(v5), 1e-4));',
        '  float marca = 1.0 - smoothstep(0.0, 1.7, abs(v - 13.0) / fw);',
        '  vec3 col = u_linea; float a = linea * 0.4;',
        '  col = mix(col, u_indice, indice); a = max(a, indice * 0.36);',
        '  col = mix(col, u_marca, marca); a = max(a, marca * 0.95);',
        '  a *= u_alfa;',
        '  SALIDA = vec4(col * a, a);',
        '}'
      ].join('\n');
      var fuenteF = v2
        ? '#version 300 es\nprecision highp float;\nout vec4 salida;\n#define SALIDA salida\n' + cuerpo
        : '#extension GL_OES_standard_derivatives : enable\nprecision highp float;\n#define SALIDA gl_FragColor\n' + cuerpo;
      var fuenteV = v2
        ? '#version 300 es\nin vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }'
        : 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';

      function sombreador(tipo, fuente) {
        var s = gl.createShader(tipo);
        gl.shaderSource(s, fuente);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
      }
      var prog = gl.createProgram();
      gl.attachShader(prog, sombreador(gl.VERTEX_SHADER, fuenteV));
      gl.attachShader(prog, sombreador(gl.FRAGMENT_SHADER, fuenteF));
      gl.bindAttribLocation(prog, 0, 'p');
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      var buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      var U = {};
      ['u_res', 'u_t', 'u_raton', 'u_escala', 'u_linea', 'u_indice', 'u_marca', 'u_alfa'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

      function rgb(hex) { var n = parseInt(hex.replace('#', ''), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
      var colores = (canvas.getAttribute('data-topo') || '#7C8C6E,#FAF7F1,#C88A4B').split(',');
      gl.uniform3fv(U.u_linea, rgb(colores[0]));
      gl.uniform3fv(U.u_indice, rgb(colores[1]));
      gl.uniform3fv(U.u_marca, rgb(colores[2]));
      gl.uniform1f(U.u_alfa, parseFloat(canvas.getAttribute('data-topo-alfa') || '1'));
      gl.uniform1f(U.u_escala, parseFloat(canvas.getAttribute('data-topo-escala') || '1.5'));

      // Tamaño: hasta 1,25 px por punto y no más de ~1,3 millones de píxeles.
      var escala = 1, ancho = 0, alto = 0;
      function medir() {
        var cw = canvas.clientWidth, ch = canvas.clientHeight;
        if (!cw || !ch) return false;
        escala = Math.min(w.devicePixelRatio || 1, 1.25, Math.sqrt(1.3e6 / (cw * ch)));
        ancho = Math.max(1, Math.round(cw * escala));
        alto = Math.max(1, Math.round(ch * escala));
        if (canvas.width !== ancho || canvas.height !== alto) {
          canvas.width = ancho; canvas.height = alto;
          gl.viewport(0, 0, ancho, alto);
        }
        gl.uniform2f(U.u_res, ancho, alto);
        return true;
      }

      // Cursor: la colina sigue al mouse con suavidad y se apaga al salir.
      var raton = { x: 0, y: 0, f: 0, tx: 0, ty: 0, tf: 0 };
      if (puntero) {
        caja.addEventListener('pointermove', function (e) {
          var r = canvas.getBoundingClientRect();
          raton.tx = (e.clientX - r.left) * escala;
          raton.ty = (r.bottom - e.clientY) * escala;
          if (!raton.f) { raton.x = raton.tx; raton.y = raton.ty; }
          raton.tf = 1;
          despertar();
        });
        caja.addEventListener('pointerleave', function () { raton.tf = 0; despertar(); });
      }

      var visible = false, corriendo = false, t = 7 + Math.random() * 40, antes = 0;
      function cuadro(ahora) {
        corriendo = false;
        if (!visible || d.hidden) return;
        var dt = antes ? Math.min(0.05, (ahora - antes) / 1000) : 0;
        antes = ahora;
        if (!quieto) t += dt;
        raton.x += (raton.tx - raton.x) * 0.12;
        raton.y += (raton.ty - raton.y) * 0.12;
        raton.f += (raton.tf - raton.f) * 0.06;
        gl.uniform1f(U.u_t, t);
        gl.uniform3f(U.u_raton, raton.x, raton.y, raton.f);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        // Con movimiento reducido solo se redibuja mientras el cursor se asienta.
        var asentado = Math.abs(raton.tf - raton.f) < 0.002 && Math.abs(raton.tx - raton.x) < 0.5;
        if (!quieto || !asentado) pedir();
      }
      function pedir() { if (!corriendo) { corriendo = true; w.requestAnimationFrame(cuadro); } }
      function despertar() { antes = 0; pedir(); }

      if (!medir()) return;
      canvas.parentNode.classList.add('topo-vivo');
      if ('ResizeObserver' in w) new ResizeObserver(function () { if (medir()) despertar(); }).observe(canvas);
      if ('IntersectionObserver' in w) {
        new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) despertar(); }, { rootMargin: '120px 0px' }).observe(canvas);
      } else { visible = true; despertar(); }
      d.addEventListener('visibilitychange', function () { if (!d.hidden) despertar(); });
      canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); visible = false; canvas.parentNode.classList.remove('topo-vivo'); });
    });
  }

  /* ---------- Sello de origen ----------
     Gira con el scroll. Si el navegador tiene animaciones ligadas al scroll, lo hace el CSS. */
  function sello() {
    var giros = $$('.sello__giro');
    if (!giros.length) return;
    if (w.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()')) return;
    alScroll.push(function () {
      var g = (w.scrollY * 0.09).toFixed(2) + 'deg';
      giros.forEach(function (el) { el.style.setProperty('--giro', g); });
    });
  }

  /* ---------- La hora en la Calle 49 ----------
     Hora de Bogotá, el cielo de ese momento y dónde va el sol (o la luna). Solo luz: no dice
     si estamos abiertos, eso lo dirá el horario cuando esté confirmado. */
  function hora() {
    var caja = $('[data-hora]');
    if (!caja) return;
    var reloj = $('time', caja), luz = $('.hora__luz', caja);
    var fmt = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'America/Bogota' });
    var partes = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Bogota' });
    // desde (hora), cielo arriba, cielo abajo, astro, ¿noche?, cómo está la luz
    var CIELOS = [
      [0, '#223A2C', '#182A20', '#EFE7DA', 1, 'Noche en Medellín'],
      [5, '#E8D2BA', '#F4EADC', '#C88A4B', 0, 'Amanece sobre la cordillera'],
      [7, '#FAF7F1', '#EFE7DA', '#C88A4B', 0, 'Luz de la mañana'],
      [11, '#FCFAF5', '#F1EADF', '#C9A227', 0, 'Sol de mediodía'],
      [15, '#F5E8D5', '#EBD5B7', '#C88A4B', 0, 'Luz de la tarde'],
      [17.6, '#EBCCA6', '#DBAB7B', '#B27537', 0, 'Cae la tarde'],
      [18.6, '#2E4B3A', '#223A2C', '#EFE7DA', 1, 'Noche en Medellín']
    ];
    function pintar() {
      var ahora = new Date(), p = {};
      partes.formatToParts(ahora).forEach(function (x) { p[x.type] = x.value; });
      var h = (parseInt(p.hour, 10) % 24) + parseInt(p.minute, 10) / 60;
      var c = CIELOS[0];
      CIELOS.forEach(function (x) { if (h >= x[0]) c = x; });
      caja.style.setProperty('--cielo-1', c[1]);
      caja.style.setProperty('--cielo-2', c[2]);
      caja.style.setProperty('--astro', c[3]);
      caja.classList.toggle('hora--noche', !!c[4]);
      var dia = h >= 6 && h < 18;
      var k = dia ? (h - 6) / 12 : ((h + 6) % 24) / 12;
      caja.style.setProperty('--astro-x', (10 + k * 80).toFixed(1) + '%');
      caja.style.setProperty('--astro-y', (96 - Math.sin(k * Math.PI) * 40).toFixed(1) + '%');
      if (reloj) {
        reloj.textContent = fmt.format(ahora);
        reloj.setAttribute('datetime', p.hour + ':' + p.minute);
      }
      if (luz) luz.textContent = c[5];
    }
    pintar();
    caja.classList.add('hora--lista');
    setInterval(pintar, 30000);
  }

  /* ---------- El camino ----------
     Una línea que serpentea a la izquierda y se traza con el scroll; arriba dice en qué parte vas
     (sale del sobretítulo de cada sección o de data-camino). Solo en pantallas anchas con mouse. */
  function camino() {
    if (!mm('(min-width: 1360px) and (hover: hover)')) return;
    var secciones = $$('main > section, main > div > section');
    if (!secciones.length) return;
    var nav = d.createElement('div');
    nav.className = 'camino';
    nav.setAttribute('aria-hidden', 'true');
    var ruta = 'M15 0C4 80 26 160 15 250S4 420 15 500 26 660 15 750 4 920 15 1000';
    nav.innerHTML = '<span class="camino__etiqueta"></span>' +
      '<svg viewBox="0 0 30 1000" preserveAspectRatio="none"><path class="camino__base" d="' + ruta + '" pathLength="1"/>' +
      '<path class="camino__trazo" d="' + ruta + '" pathLength="1"/></svg>';
    d.body.appendChild(nav);
    var etiqueta = $('.camino__etiqueta', nav), actual = null;

    function nombre(s) {
      if (s.hasAttribute('data-camino')) return s.getAttribute('data-camino');
      var t = $('.sobretitulo', s);
      return t ? t.textContent.replace(/\s+/g, ' ').trim() : '';
    }
    function oscuro(s) {
      if (s.hasAttribute('data-historia')) return etapaHistoria === 4;
      if (s.hasAttribute('data-oscuro')) return true;
      var m = (w.getComputedStyle(s).backgroundColor.match(/[\d.]+/g) || []).map(Number);
      if (m.length < 3 || (m.length > 3 && m[3] < 0.5)) m = (w.getComputedStyle(d.body).backgroundColor.match(/[\d.]+/g) || []).map(Number);
      if (m.length < 3) return false;
      return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255 < 0.42;
    }
    camino.alCambiar = function () {
      if (!actual) return;
      var n = nombre(actual);
      if (n && etiqueta.textContent !== n) {
        etiqueta.style.opacity = 0;
        setTimeout(function () { etiqueta.textContent = n; etiqueta.style.opacity = ''; }, 220);
      }
      nav.classList.toggle('camino--oscuro', oscuro(actual));
    };
    if ('IntersectionObserver' in w) {
      var io = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) { if (e.isIntersecting) { actual = e.target; camino.alCambiar(); } });
      }, { rootMargin: '-48% 0px -51% 0px' });
      secciones.forEach(function (s) { io.observe(s); });
    }
    if (!(w.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()'))) {
      alScroll.push(function () {
        var total = d.documentElement.scrollHeight - w.innerHeight;
        nav.style.setProperty('--avance', total > 0 ? (w.scrollY / total).toFixed(4) : 0);
      });
      pedirCuadro();
    }
  }

  /* ---------- Bolsas que se inclinan con el mouse ---------- */
  function bolsas() {
    if (!puntero) return;
    $$('.coleccion__escena').forEach(function (esc) {
      var b = $('.bolsa', esc);
      if (!b) return;
      esc.addEventListener('pointermove', function (e) {
        var r = esc.getBoundingClientRect();
        b.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 22).toFixed(2) + 'deg');
        b.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 16).toFixed(2) + 'deg');
      });
      esc.addEventListener('pointerleave', function () {
        b.style.setProperty('--ry', '0deg');
        b.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* ---------- El nombre gigante del footer ----------
     Se llena de Panela desde abajo, como una taza, a medida que llegas al final. */
  function gigante() {
    var el = $('.pie__gigante');
    if (!el) return;
    alScroll.push(function () {
      var r = el.getBoundingClientRect(), vh = w.innerHeight;
      if (r.top > vh) return;
      var k = clamp((vh - r.top) / (r.height * 0.8), 0, 1);
      el.style.setProperty('--lleno', (k * 74).toFixed(1) + '%');
    });
  }

  /* ---------- Transición entre páginas ----------
     Guarda dónde se hizo clic; el script del head de la página nueva abre el círculo desde ahí. */
  function transicion() {
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.origin !== w.location.origin || e.defaultPrevented) return;
      try {
        w.sessionStorage.setItem('vereda_vt',
          (e.clientX / w.innerWidth * 100).toFixed(1) + ',' + (e.clientY / w.innerHeight * 100).toFixed(1));
      } catch (er) {}
    }, true);
  }

  function iniciar() {
    safe('palabras', palabras);
    safe('entradas', entradas);
    safe('contar', contar);
    safe('manifiesto', manifiesto);
    safe('historia', historia);
    safe('topo', topo);
    safe('sello', sello);
    safe('hora', hora);
    safe('camino', camino);
    safe('bolsas', bolsas);
    safe('gigante', gigante);
    safe('transicion', transicion);
    pedirCuadro();
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
