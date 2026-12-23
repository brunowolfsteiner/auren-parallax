/* Auren Studio. Todo el movimiento sale de la posición del scroll.
   t = pantallas recorridas dentro de una escena. Para cambiar el ritmo, tocar RITMO. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, raiz = document.documentElement;
  if (!quieto) raiz.classList.replace('quieto', 'vivo');

  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const suave = t => { t = lim(t); return t * t * (3 - 2 * t); };
  const sale = t => 1 - Math.pow(1 - lim(t), 3);
  const tramo = (t, a, b) => lim((t - a) / (b - a));

  // carta: el paisaje se pliega y se parte · gira: cada ventana se da vuelta · largo: pantallas que dura
  const RITMO = {
    ancho: { carta: [.95, 1.85], gira: 1.9, texto: 2.5, ancla: 3.0, sale: [3.4, 4.75], largo: 3.85 },
    alto:  { carta: [.9, 1.7],   gira: 1.75, texto: 2.15, ancla: 2.6, sale: [8, 9],    largo: 2.7 },
  };

  /* Tarjeta con muesca del Figma (Rectangle 3467884). m = cuánto se marca la muesca */
  const carta = (x, y, w, h, r, m = 1, giro = false) => {
    const e = Math.min(w, h) / 1672, k = .5523 * r, n = 195 * e * m, b = y + h, R = x + w;
    const q = (X, Y) => giro ? `${(2 * x + w - X).toFixed(1)} ${(2 * y + h - Y).toFixed(1)}` : `${X.toFixed(1)} ${Y.toFixed(1)}`;
    const p = (px, py) => q(x + px * e * m, b - (1672 - py) * e);
    return `M${q(x, y + r)}C${q(x, y + r - k)} ${q(x + r - k, y)} ${q(x + r, y)}L${q(R - r, y)}C${q(R - r + k, y)} ${q(R, y + r - k)} ${q(R, y + r)}` +
      `L${q(R, b - r)}C${q(R, b - r + k)} ${q(R - r + k, b)} ${q(R - r, b)}L${q(x + n + r, b)}C${q(x + n + r - k, b)} ${q(x + n, b - r + k)} ${q(x + n, b - r)}` +
      `L${q(x + n, b - 571.5 * e)}C${p(195, 1044.1)} ${p(171.1, 990.5)} ${p(129.3, 952.7)}L${p(65.7, 895.3)}C${p(23.9, 857.5)} ${p(0, 803.9)} ${q(x, b - 924.5 * e)}Z`;
  };
  const radio = (w, h) => 199 * Math.min(w, h) / 1672;

  const barra = $('.barra'), progreso = $('.progreso'), svg = $('.logo-svg'), logoO = $('#logo-o'), logoC = $('#logo-c'), lamina = $('#lamina'), laminaC = $('#lamina-c');
  const uno = $('.uno'), dos = $('.dos'), mundo = $('.uno .mundo'), camara = $('.uno .camara'), portada = $('.portada');
  const proyectos = $('.proyectos'), hProy = $('.proyectos h2'), fichas = $$('.obra-f'), siguen = $('.siguen');
  const mundo2 = $('.dos .mundo'), camara2 = $('.dos .camara'), pregunta = $('.pregunta'), estTexto = $('.est-texto');
  const cierre = $('.cierre'), panel = $('.panel'), personas = $$('.persona'), vista = $('.vista'), contacto = $('.contacto'), olaA = $('.ola-a'), olaB = $('.ola-b'), gigante = $('.gigante');
  const capas = r => ['pico', 'niebla', 'valle', 'loma-i', 'loma-d', 'agua'].map(c => $('.' + c, r));
  const [pico, niebla, valle, lomaI, lomaD, agua] = capas(uno), [pico2, niebla2, valle2, lomaI2, lomaD2] = capas(dos);

  // texto que se enciende con el scroll, por palabra
  const partir = el => {
    if (quieto) return [];
    const salida = [];
    const anda = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(w => { if (!w.trim()) return f.append(w); const s = document.createElement('span'); s.textContent = w; salida.push(s); f.append(s); });
        c.replaceWith(f);
      } else anda(c);
    });
    anda(el); return salida;
  };
  const encender = (ls, p, min = .12) => { const n = ls.length, c = lim(p) * (n + 3); ls.forEach((l, i) => { l.style.opacity = lim((c - i) / 3, min).toFixed(3); }); };
  const lProy = partir(hProy), lPreg = partir(pregunta), lEst = partir($('.grande'));

  let W, H, ancho, R, geo, c0, ventanas, hT, olas = null, lenis = null, antes = null;
  const intro = { ms: 0, vel: 1, total: 2000, fin: quieto || scrollY > 10 || !!location.hash };
  const raton = { x: 0, y: 0, tx: 0, ty: 0 };

  function medir() {
    const esc = $('.uno .escena');
    W = raiz.clientWidth; H = quieto ? innerHeight : esc.clientHeight; ancho = W > 900 && W / H > 1; R = RITMO[ancho ? 'ancho' : 'alto'];
    const A = ancho ? 1.06 : Math.max(1.35, .66 * H / W);   // ancho del paisaje, en pantallas
    const w = A * W, sy = ancho ? .66 : 1, hv = w * 860 / 1536 * sy, mar = (ancho ? .505 : .485) * H;
    geo = { w, sy, hv, mar, x: (W - w) / 2, picoY: (ancho ? .245 : .205) * H - .175 * w * 2688 / 1512, valleY: mar - .035 * H - .49 * hv };
    [[pico, 1], [valle, 1], [lomaI, 689 / 1536], [lomaD, 786 / 1536], [agua, 1]].forEach(([e, k]) => { e.style.width = w * k + 'px'; });
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px'; svg.style.width = W + 'px';
    if (quieto) return;

    [[pico2, 1.1], [valle2, 1.1], [lomaI2, .8], [lomaD2, .9]].forEach(([e, k]) => { e.style.width = w * k + 'px'; });
    uno.style.height = (R.largo + 1) * H + 'px'; dos.style.height = 3.5 * H + 'px';
    // Proyectos: tres ventanas iguales. En escritorio van en fila; en celular, apiladas
    const m = ancho ? Math.min(64, Math.max(20, W * .04)) : 20 + Math.max(0, (W - 560) * .12), y0 = H * (ancho ? .125 : .1), aire = Math.max(18, W * .022);
    hProy.style.cssText = `left:${m}px;top:${y0}px;width:${W - 2 * m}px;font-size:${ancho ? Math.min(W * .05, H * .085) : Math.min(W * .115, H * .062)}px`;
    if (ancho) proyectos.append(...fichas); else siguen.append(fichas[1], fichas[2]);
    fichas.forEach(f => { f.style.cssText = f.firstElementChild.style.cssText = f.lastElementChild.style.cssText = ''; });
    const w1 = ancho ? (W - 2 * m - 2 * aire) / 3 : W - 2 * m, enFila = ancho ? fichas : [fichas[0]];
    enFila.forEach(f => { f.style.width = w1 + 'px'; });
    const y = y0 + hProy.offsetHeight + H * .03, h1 = Math.max(H * .28, Math.min(w1 * (ancho ? 1.05 : 1), H * .955 - y - Math.max(...enFila.map(f => f.lastElementChild.offsetHeight))));
    ventanas = enFila.map((f, i) => ({ x: m + i * (w1 + aire), y, w: w1, h: h1 }));
    c0 = { x: m, y, w: W - 2 * m, h: h1 };
    // el dorso de cada ventana es su pedazo del paisaje, tal como queda al plegarse
    volar(LEJOS, 0); camara.style.transform = plegada(1);
    fichas.forEach((f, i) => {
      const v = f.firstElementChild, c = ventanas[i] || { x: c0.x + (i === 1 ? -.04 : .04) * W, y: c0.y, w: w1, h: h1 }, d = $('.dorso', v) || v.appendChild(document.createElement('div'));
      if (ventanas[i]) f.style.cssText = `left:${c.x}px;top:${c.y}px;width:${c.w}px`;
      v.style.height = c.h + 'px'; d.className = 'cara dorso'; d.setAttribute('aria-hidden', 'true');
      const lamina = document.createElement('div'), copia = camara.cloneNode(true); [...copia.children].forEach(e => { e.style.translate = ''; }); lamina.className = 'lamina'; lamina.style.cssText = `width:${W}px;height:${H}px;left:${-c.x}px;top:${-c.y}px`; lamina.append(copia); d.replaceChildren(lamina);
      [...v.children].forEach(e => { e.style.clipPath = `path("${carta(0, 0, c.w, c.h, radio(c.w, c.h), 1, i !== 1)}")`; });
    });
    personas.forEach((p, i) => { const w = p.offsetWidth, h = p.offsetHeight; p.style.clipPath = `path("${carta(0, 0, w, h, radio(w, h), 1, i === 1)}")`; });
    if (olas) olas.medir(W, H);
  }

  /* Cámara: cada capa tiene una profundidad; al avanzar, las cercanas crecen y se van más rápido */
  const FUGA = { x: .5, y: .33 }, LEJOS = 2.05;
  const plegada = z => {   // dónde queda la cámara cuando la escena se achica hasta c0
    const x = c0.x * z, y = c0.y * z, w = mix(W, c0.w, z), h = mix(H, c0.h, z), k = mix(1, Math.max(c0.w / W, c0.h / H) * (ancho ? 1.02 : 1.18), z), fy = mix(.5, ancho ? .47 : .5, z);
    return `translate3d(${(x + w / 2 - W / 2 * k).toFixed(1)}px,${(y + h / 2 - H * fy * k).toFixed(1)}px,0) scale(${k.toFixed(4)})`;
  };
  // da vuelta una ventana: e = 0 muestra el paisaje, e = 1 el proyecto
  const girar = (f, e, sentido, antes, despues = '') => {
    const v = f.firstElementChild, g = Math.sin(Math.PI * e), im = $('.frente img', v);
    v.style.transform = `perspective(1500px) ${antes} translateZ(${(-g * 140).toFixed(1)}px) rotateY(${(sentido * 180 * (1 - e)).toFixed(2)}deg) rotateZ(${(sentido * -5 * g).toFixed(2)}deg) ${despues}`;
    if (im) im.style.transform = `scale(${(1.3 - .24 * e).toFixed(4)}) translate3d(${(-raton.x * 12).toFixed(1)}px,${(-raton.y * 8).toFixed(1)}px,0)`;
  };
  function volar(c, cerca = 1) {
    const vx = FUGA.x * W, vy = FUGA.y * H, g = geo;
    const pone = (el, x, y, d, sy = 1, tope = 9, cae = 0) => {
      const s = Math.min(tope, d / Math.max(.12, d - c)), mx = raton.x * W * .05 / d * cerca, my = raton.y * H * .045 / d * cerca;
      el.style.transform = `translate3d(${(vx + (x - vx) * s + mx).toFixed(1)}px,${(vy + (y - vy) * s + my + cae).toFixed(1)}px,0) scale(${s.toFixed(4)},${(s * sy).toFixed(4)})`;
    };
    const cae = Math.pow(lim(c, 0, 2), 2) * H * .16;
    pone(pico, g.x, g.picoY, 4.5);
    niebla.style.transform = `translate3d(${(raton.x * 30 * cerca - c * W * .05).toFixed(1)}px,${(H * .3 - c * H * .05).toFixed(1)}px,0)`;
    pone(valle, g.x, g.valleY, 3.6, g.sy);
    pone(lomaI, g.x, g.valleY + g.hv * 430 / 860, 2.3, g.sy, 5, cae * .6);
    pone(lomaD, g.x + g.w * 750 / 1536, g.valleY + g.hv * 282 / 860, 2.15, g.sy, 5, cae * .6);
    pone(agua, g.x, g.mar - .02 * g.w, 1.7, 1, ancho ? 3.4 : 2.5, ancho ? cae * 2.2 : 0);
  }

  function dibujarUno(t) {
    const a = intro.fin ? 1 : tramo(intro.ms, 250, 1950);           // entrada: el paisaje se arma desde lejos
    const c = mix(0, LEJOS, Math.pow(tramo(t, 0, R.carta[1]), 1.1)), z = suave(tramo(t, ...R.carta));
    volar(c + (1 - sale(a)) * .55, 1 - z);
    if (a < 1) { const b = (1 - sale(a)) * H; agua.style.translate = `0 ${b * .5}px`; lomaI.style.translate = lomaD.style.translate = `0 ${b * .34}px`; valle.style.translate = `0 ${b * .2}px`; pico.style.translate = `0 ${b * .1}px`; }
    else if (agua.style.translate) [agua, lomaI, lomaD, valle, pico].forEach(e => { e.style.translate = ''; });

    // portada: título y acciones a la vista desde el inicio
    const f = suave(tramo(t, .12, .62));
    portada.style.opacity = (sale(tramo(a, .3, .75)) * (1 - f)).toFixed(3);
    portada.style.visibility = f < 1 ? 'visible' : 'hidden';
    portada.style.transform = `translate3d(0,${((1 - sale(tramo(a, .3, 1))) * 70 - f * H * .22).toFixed(1)}px,0)`;

    // la escena se pliega, gira y se parte en las ventanas
    const x = c0.x * z, y = c0.y * z, w = mix(W, c0.w, z), h = mix(H, c0.h, z), g = Math.sin(Math.PI * z), parte = suave(tramo(z, .5, 1)), listas = t >= R.carta[1];
    const s = suave(tramo(t, ...R.sale)), n = ventanas.length;
    mundo.style.visibility = listas ? 'hidden' : 'visible';
    if (!listas) {
      const paso = (w - (c0.w - n * ventanas[0].w) * parte) / n, aire = n > 1 ? (w - paso * n) / (n - 1) : 0, solape = parte ? 0 : 1;
      mundo.style.clipPath = z > 0 ? `path("${ventanas.map((_, i) => carta(x + i * (paso + aire), y, paso + solape, h, radio(ventanas[0].w, c0.h) * Math.max(parte, .001), Math.max(parte, .001), i !== 1)).join('')}")` : 'none';
      mundo.style.setProperty('--z', z.toFixed(3));   // el cielo toma color para que se lea el recorte
      mundo.style.transformOrigin = `${x + w / 2}px ${y + h / 2}px`;
      mundo.style.transform = z > 0 ? `perspective(1300px) translate3d(0,0,${(-g * 200).toFixed(1)}px) rotateY(${(-30 * g).toFixed(2)}deg) rotateX(${(13 * g).toFixed(2)}deg) rotate(${(-4 * g).toFixed(2)}deg)` : 'none';
      camara.style.transform = plegada(z);
    }

    // cada ventana se da vuelta y muestra un proyecto; después se van separando
    const tx = 1 - tramo(t, R.sale[0], R.sale[0] + .4);
    ventanas.forEach((v, i) => {
      const f = fichas[i], e = suave(tramo(t, R.gira + i * .17, R.gira + .62 + i * .17)), l = i - (n - 1) / 2, d = f.lastElementChild, o = suave(tramo(t, R.texto + i * .13, R.texto + .3 + i * .13)) * tx;
      f.style.opacity = listas ? 1 : 0;   // sin visibility: el teclado tiene que poder llegar
      if (listas) girar(f, e, i % 2 ? -1 : 1, `translate3d(${(l * s * W * .05 + raton.x * 14 * e).toFixed(1)}px,${(-s * H * [.42, .72, .55][i] + raton.y * 10 * e).toFixed(1)}px,0)`, `rotateX(${(s * 20).toFixed(2)}deg) rotateY(${(-l * s * 60).toFixed(2)}deg)`);
      d.style.opacity = o.toFixed(3); d.style.transform = `translate3d(0,${((1 - o) * 26).toFixed(1)}px,0)`;
    });
    encender(lProy, tramo(t, R.texto - .3, R.texto + .3), 0); hProy.style.opacity = 1 - tramo(t, ...R.sale) * 2;
    proyectos.classList.toggle('listo', t > R.texto && tx > .3);
    dibujarLogo(menuAbierto ? 1 : t, a);
  }

  /* Un solo logo: arranca en la lámina azul, queda sobre el paisaje y pasa a la barra */
  function dibujarLogo(t, a) {
    const chico = ancho ? 108 : 84, grande = ancho ? Math.min(W * .2, H * .36) : W * .5, inicio = Math.min(W * (ancho ? .3 : .62), 460);
    const p = suave(tramo(t, .1, .7)), e = suave(tramo(a, .05, .75)), yb = (ancho ? 64 : 60) / 2;
    const w = mix(mix(inicio, grande, e), chico, p), y = mix(mix(H / 2, yb * 2 + (ancho ? .012 : .02) * H + grande * .215, e), yb + 1, p), k = w / 1112;
    const tr = `translate(${W / 2} ${y.toFixed(1)}) scale(${k.toFixed(5)}) translate(-566 -368)`;
    logoO.setAttribute('transform', tr); logoC.setAttribute('transform', tr);
    const ver = a < 1; lamina.style.display = logoC.parentNode.style.display = ver ? '' : 'none';
    if (ver) {
      // la lámina se pliega: de pantalla completa a tarjeta, gira y se va
      const b = sale(tramo(a, 0, .5)), v = Math.pow(tramo(a, .22, .86), 2), l = Math.min(W, H) * (ancho ? .74 : .8);
      const lw = mix(W * 1.02, l, b), lh = mix(H * 1.02, l, b), d = carta(-lw / 2, -lh / 2, lw, lh, radio(l, l) * b, Math.max(b, .001));
      const tl = `translate(${W / 2} ${H / 2 - v * (H * .5 + l * .85)}) rotate(${-15 * b - 8 * v})`;
      [lamina, laminaC].forEach(n => { n.setAttribute('d', d); n.setAttribute('transform', tl); });
    }
  }

  /* 03: la montaña vuelve como una ventana inclinada que se agranda; la pregunta se enciende y el papel la tapa */
  function dibujarDos(P) {
    const e = suave(tramo(P, -.62, .12)), l = suave(tramo(P, -1.25, -.1)), w = mix(W * (ancho ? .7 : .84), W, e), h = mix(H * (ancho ? .62 : .5), H, e), x = (W - w) / 2, y = (H - h) * .3 * (1 - e);
    const tapa = tramo(P, 1.45, 2.3);
    mundo2.style.visibility = tapa < 1 ? 'visible' : 'hidden';
    mundo2.style.clipPath = e < 1 ? `path("${carta(x, y, w, h, radio(w, h) * (1 - e), Math.max(1 - e, .001), true)}")` : 'none';
    mundo2.style.transformOrigin = `50% ${y + h / 2}px`;
    mundo2.style.transform = e < 1 ? `perspective(1300px) rotateX(${(-34 * (1 - l) - 8 * (1 - e)).toFixed(2)}deg) rotateY(${(16 * (1 - e)).toFixed(2)}deg) rotate(${(-7 * (1 - e)).toFixed(2)}deg)` : 'none';
    const p = lim((P + 1) / 3.2), g = geo, s = 1 + p * .22, pone = (el, x, y, d, k = 1, sy = g.sy) => { el.style.transform = `translate3d(${(x + raton.x * W * .05 / d).toFixed(1)}px,${(y + raton.y * H * .04 / d).toFixed(1)}px,0) scale(${k},${k * sy})`; };
    camara2.style.transformOrigin = '50% 40%'; camara2.style.transform = `scale(${s.toFixed(4)})`;
    pone(pico2, g.x - g.w * .1, mix(.2, -.02, p) * H - .175 * g.w * 1.1 * 1.778, 6, 1, 1);
    niebla2.style.transform = `translate3d(0,${(mix(.75, .28, p) * H).toFixed(1)}px,0)`;
    pone(valle2, g.x - g.w * .05, mix(1.05, .27, p) * H - (ancho ? 0 : g.hv * .1), 3);
    pone(lomaI2, g.x - g.w * .04, mix(1.75, .56, p) * H, 1.8); pone(lomaD2, g.x + g.w * .34, mix(1.95, .52, p) * H, 1.5);
    encender(lPreg, tramo(P, .02, .95), .1);
    pregunta.style.opacity = (tramo(P, -.35, .05) * (1 - tramo(P, 1.75, 2.0))).toFixed(3);
    pregunta.style.transform = `translate3d(0,${(mix(.16, -.1, tramo(P, -.3, 2)) * H).toFixed(1)}px,0)`;
    if (olas) {
      const on = tapa > 0 && P < 3.6; olas.cv.style.display = on ? 'block' : 'none';
      if (on) olas.dibujar({ p: tapa, t: P * 4, color: [192, 192, 192] });
    } else mundo2.style.opacity = 1 - tapa;
  }

  const aParte = el => { const r = el.getBoundingClientRect(); return (r.top + r.height / 2 - innerHeight / 2) / innerHeight; };
  const cerca = (el, m = .4) => { const r = el.getBoundingClientRect(); return r.top < innerHeight * (1 + m) && r.bottom > -innerHeight * m; };
  let cP = 0;
  function dibujarResto() {
    if (siguen.children.length && cerca(siguen)) [...siguen.children].forEach((f, i) => {
      const a = 1 - f.getBoundingClientRect().top / innerHeight;
      girar(f, suave(tramo(a, .22, .82)), i ? 1 : -1, `translate3d(0,${((1 - sale(tramo(a, 0, .7))) * 70).toFixed(1)}px,0)`);
    });
    if (cerca(estTexto)) { const r = lEst[0].getBoundingClientRect(); encender(lEst, tramo(1 - r.top / innerHeight, .22, .85), .22); }
    if (ancho && cerca(vista, 1)) {
      const r = vista.parentNode.getBoundingClientRect(), e = sale(tramo(1 - r.top / innerHeight, .05, .85));
      vista.style.transform = `perspective(1300px) translate3d(${raton.x * -16}px,${(1 - e) * 120}px,0) rotateY(${(-80 * (1 - e) + raton.x * 5).toFixed(2)}deg) rotateX(${(-raton.y * 5).toFixed(2)}deg)`;
    }
    const rc = cierre.getBoundingClientRect(); cP = -rc.top / H;
    if (cerca(cierre)) {
      const e = suave(tramo(cP, -.72, .1)), s = suave(tramo(cP, 1.12, 2.0)), z = e * (1 - s), w = mix(W * (ancho ? .62 : .84), W, z), h = mix(H * .66, H, z), x = (W - w) / 2, y = (H - h) / 2 * (1 - z);
      panel.style.clipPath = z < 1 ? `path("${carta(x, y, w, h, radio(w, h) * (1 - z), Math.max(1 - z, .001), s > 0)}")` : 'none';
      panel.style.transform = z < 1 ? `perspective(1400px) rotateX(${(-24 * (1 - e) + s * 22).toFixed(2)}deg) rotate(${(6 * (1 - e) + s * 5).toFixed(2)}deg)` : 'none';
      $('.onda', panel).style.transform = `translate3d(${(cP * -40 + raton.x * 40).toFixed(1)}px,${(mix(.2, -.25, tramo(cP, -1, 2)) * H).toFixed(1)}px,0)`;
      $('.panel-t', panel).style.transform = `translate3d(0,${(mix(.12, -.06, tramo(cP, -.7, 1.8)) * H).toFixed(1)}px,0)`;
    }
    personas.forEach((p, i) => {
      if (!cerca(p)) return;
      const r = p.parentNode.getBoundingClientRect(), top = r.top + p.offsetTop - p.parentNode.offsetTop, e = sale(tramo(1 - top / innerHeight, .02 + (ancho ? i * .12 : 0), .72)), s = i ? 1 : -1;
      p.style.transform = `perspective(1500px) translate3d(0,${((1 - e) * 90).toFixed(1)}px,0) rotateY(${(s * 62 * (1 - e) + raton.x * 3).toFixed(2)}deg) rotate(${(s * 4 * (1 - e)).toFixed(2)}deg)`;
      $('.onda', p).style.transform = `translate3d(${(raton.x * 24).toFixed(1)}px,${(lim(aParte(p), -1, 1) * p.offsetHeight * .22).toFixed(1)}px,0)`;
    });
    // el agua sube y tapa el papel
    const w = contacto.getBoundingClientRect().top / innerHeight;
    if (w < 1.5) {
      const a = lim(w, -.6, 1.2);
      olaA.style.transform = `translate3d(${(a * -5).toFixed(2)}%,${((a * .1 - .13) * H).toFixed(1)}px,0) scaleX(-1)`;
      olaB.style.transform = `translate3d(${(a * 3).toFixed(2)}%,${(a * .22 * H).toFixed(1)}px,0)`;
      const g = gigante.getBoundingClientRect(), e = tramo(1 - g.top / innerHeight, -.1, .5);
      gigante.style.transform = `translate3d(0,${((1 - sale(e)) * 34).toFixed(2)}%,0)`;
    }
  }

  const secciones = ['proyectos', 'estudio', 'servicios', 'equipo'], links = $$('.enlaces a');
  function dibujarBarra(P2) {
    const yb = 32, c = contacto.getBoundingClientRect().top + (ancho ? Math.min(W * .1, H * .15) : W * .3), t = quieto ? 0 : -uno.getBoundingClientRect().top / H;
    const enDos = quieto ? cerca(dos, 0) && dos.getBoundingClientRect().top < yb && dos.getBoundingClientRect().bottom > yb : P2 > -.04 && P2 < 2.0;
    const rc = cierre.getBoundingClientRect(), enCierre = quieto ? rc.top < yb && rc.bottom > yb : cP > .02 && cP < 1.32, enAgua = c < yb;
    const clara = enDos || enCierre || enAgua || menuAbierto;
    barra.classList.toggle('clara', clara);
    const ultimo = quieto ? scrollY > H * .8 : t > R.largo + .01 && P2 < -.04;
    barra.classList.toggle('solida', !menuAbierto && (quieto ? ultimo : ultimo && !enDos || P2 >= 2 && !enCierre));
    logoO.style.color = clara ? '#f3f5f5' : '#2a444e';
    logoO.lastElementChild.style.fill = clara || (quieto ? scrollY <= H * .3 : t < .45) ? '#f3f5f5' : '#2a444e';
    progreso.style.transform = `scaleX(${lim(scrollY / Math.max(1, raiz.scrollHeight - innerHeight)).toFixed(4)})`;
    const y = scrollY + innerHeight * .4; let act = -1;
    secciones.forEach((s, i) => { if ((i === 1 ? dos.getBoundingClientRect().top + scrollY - H * .3 : destino(s) - 4) <= (i < 2 ? scrollY + 5 : y)) act = i; });
    if (enAgua || $('#preguntas').getBoundingClientRect().top < innerHeight * .4) act = -1;
    links.forEach((l, i) => i === act ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
  }

  function destino(id) {
    const top = el => el.getBoundingClientRect().top + scrollY;
    if (id === 'inicio') return 0;
    if (!quieto && id === 'proyectos') return Math.round(top(uno) + R.ancla * H);
    if (!quieto && id === 'estudio') return Math.round(top(dos) + 1.0 * H);
    const el = document.getElementById(id); if (!el) return scrollY;
    if (id === 'contacto') return Math.round(top($('.con-t')) - 100);
    return Math.round(top(el) + (quieto ? -64 : 0));
  }
  function ir(id, foco) {
    const y = destino(id);
    if (lenis) lenis.scrollTo(y, { duration: 1.5, force: true }); else scrollTo(0, y);
    if (foco) { const el = id === 'inicio' ? $('.logo') : $('h2', document.getElementById(id)) || document.getElementById(id); el.setAttribute('tabindex', el.tabIndex < 0 ? '-1' : '0'); el.focus({ preventScroll: true }); el.style.outline = 'none'; }
  }

  function cuadro() {
    const t = -uno.getBoundingClientRect().top / H, P = -dos.getBoundingClientRect().top / H;
    if (quieto) { dibujarLogo(menuAbierto || scrollY > H * .3 ? 1 : 0, 1); return dibujarBarra(P); }
    if (t < R.largo + 1.1) dibujarUno(Math.max(0, t)); else dibujarLogo(1, 1);
    if (P > -1.4 && P < 4) dibujarDos(P);
    dibujarResto(); dibujarBarra(P);
  }

  /* ---------- menú, idioma, anclas ---------- */
  const menu = $('#menu'), abrir = $('.abrir'), rotulo = abrir.getAttribute('aria-label'); let menuAbierto = false;
  const alternar = v => {
    menuAbierto = v; menu.hidden = !v; abrir.setAttribute('aria-expanded', v); abrir.setAttribute('aria-label', v ? abrir.dataset.cerrar : rotulo);
    $$('main,footer').forEach(e => { e.inert = v; }); if (lenis) v ? lenis.stop() : lenis.start(); antes = null; if (quieto) cuadro();
  };
  abrir.addEventListener('click', () => alternar(!menuAbierto));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menuAbierto) { alternar(false); abrir.focus(); } });
  $$('.idioma').forEach(a => a.addEventListener('click', () => {   // cambiar de idioma conserva la sección
    let id = 'inicio'; ['proyectos', 'estudio', 'servicios', 'proceso', 'equipo', 'preguntas', 'contacto'].forEach(s => { if (destino(s) <= scrollY + innerHeight * .45) id = s; });
    a.href = a.getAttribute('href').split('#')[0] + (id === 'inicio' ? '' : '#' + id);
  }));

  /* ---------- detalle de proyecto ---------- */
  const detalles = Object.fromEntries($$('.detalle').map(d => [d.id.slice(2), d])); let origen = null;
  const mostrar = (id, desde) => {
    const d = detalles[id]; if (!d || d.open) return; origen = desde || null; d.showModal(); d.scrollTop = 0; if (lenis) lenis.stop();
    if (!quieto && desde) {   // la ventana del proyecto se agranda hasta llenar la pantalla
      const r = $('.ventana', desde.closest('.obra-f')).getBoundingClientRect();
      d.animate([{ clipPath: `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px round 36px)` }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 750, easing: 'cubic-bezier(.76,0,.24,1)' });
      $$('.hoja>*', d).forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 260 + i * 70, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
    }
  };
  const esconder = () => Object.values(detalles).forEach(d => d.open && d.close());
  Object.values(detalles).forEach(d => d.addEventListener('close', () => {
    if (lenis && !menuAbierto) lenis.start();
    if (detalles[location.hash.slice(1)] === d) history.state && history.state.detalle ? history.back() : history.replaceState(null, '', location.pathname + location.search);
    if (origen) origen.focus({ preventScroll: true }); origen = null;
  }));
  addEventListener('popstate', () => { const id = location.hash.slice(1); detalles[id] ? mostrar(id) : esconder(); });

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return;
    const id = a.getAttribute('href').slice(1); e.preventDefault();
    if (detalles[id]) { history.pushState({ detalle: id }, '', '#' + id); return mostrar(id, a); }
    const d = a.closest('dialog'); if (d) { origen = null; history.replaceState(null, '', '#' + id); d.close(); if (lenis) lenis.start(); }
    if (menuAbierto) alternar(false);
    if (location.hash.slice(1) !== id) history.pushState(null, '', id === 'inicio' ? location.pathname + location.search : '#' + id);
    ir(id, true);
  });
  // toda la ficha abre el detalle, también la foto
  fichas.forEach(f => f.addEventListener('click', e => e.target.closest('a') || $('.enlace', f).click()));
  // quien navega con teclado llega a los proyectos aunque la escena esté más arriba
  if (!quieto) proyectos.addEventListener('focusin', () => { const y = destino('proyectos'); if (Math.abs(scrollY - y) > H * .4) lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); });

  /* ---------- servicios: cada fila abierta baja la vista del paisaje a otra profundidad ---------- */
  const ALTURAS = [-9, -21, -31, -39, -47, -58];
  $$('.servicios details').forEach(d => d.addEventListener('toggle', () => { if (d.open) { vista.style.setProperty('--y', ALTURAS[+d.dataset.n] + '%'); vista.classList.toggle('web', d.dataset.n === '4'); } antes = null; }));

  /* ---------- consulta ---------- */
  const form = $('.consulta'), estado = $('.estado'), E = JSON.parse(form.dataset.estados), boton = $('button', form), campos = ['nombre', 'email', 'mensaje'].map(n => form.elements[n]);
  const vale = c => c.name === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.value.trim()) : !!c.value.trim();
  const marca = c => {
    const ok = vale(c), e = $('#e-' + c.name); e.textContent = ok ? '' : E[c.name]; ok ? c.removeAttribute('aria-invalid') : c.setAttribute('aria-invalid', 'true');
    c.setAttribute('aria-describedby', (c.name === 'mensaje' ? 'ayuda ' : '') + (ok ? '' : e.id)); return ok;
  };
  campos.forEach(c => c.addEventListener('input', () => c.hasAttribute('aria-invalid') && marca(c)));
  const texto = boton.textContent;
  form.addEventListener('submit', async e => {
    e.preventDefault(); estado.textContent = '';
    const mal = campos.filter(c => !marca(c)); if (mal.length) return mal[0].focus();
    const [n, m, p] = campos.map(c => c.value.trim());
    if (!form.dataset.destino) {
      location.href = `mailto:${form.dataset.mail}?subject=${encodeURIComponent(E.asunto + n)}&body=${encodeURIComponent(p + '\n\n' + n + '\n' + m)}`;
      estado.textContent = E.correo; return;
    }
    boton.disabled = true; boton.textContent = E.enviando;
    try {   // el éxito solo se muestra si el servidor lo confirma
      const r = await fetch(form.dataset.destino, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ nombre: n, email: m, mensaje: p }) });
      if (!r.ok) throw r.status; form.reset(); boton.textContent = texto; estado.textContent = E.ok + ' ' + E.sigue; estado.focus();
    } catch { boton.textContent = E.otra; estado.textContent = E.error; estado.focus(); }
    boton.disabled = false;
  });

  /* ---------- arranque ---------- */
  const abrirHash = () => { const id = location.hash.slice(1); if (detalles[id]) { scrollTo(0, destino('proyectos')); mostrar(id); } else if (id && document.getElementById(id)) scrollTo(0, destino(id)); };
  medir();
  if (quieto) {
    const q = () => { medir(); volar(0, 0); const g = geo, p = (e, x, y, k, sy = g.sy) => { e.style.width = g.w * k + 'px'; e.style.transform = `translate(${x}px,${y}px) scale(1,${sy})`; };
      p(pico2, g.x, .12 * H - .31 * g.w, 1, 1); p(valle2, g.x, .36 * H, 1); p(lomaI2, g.x, .62 * H, .8); p(lomaD2, g.x + g.w * .34, .58 * H, .9); niebla2.style.transform = `translateY(${.3 * H}px)`; cuadro(); };
    q(); addEventListener('resize', q); document.fonts.ready.then(() => { q(); abrirHash(); }); addEventListener('scroll', cuadro, { passive: true }); return;
  }
  olas = window.Olas ? Olas() : null; if (olas) { $('.dos .escena').append(olas.cv); olas.medir(W, H); }
  lenis = window.Lenis ? new Lenis({ lerp: .09 }) : null;
  if (location.hash) history.scrollRestoration = 'manual';
  // si la persona quiere avanzar, la entrada se apura; nunca frena el scroll
  if (!intro.fin) ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(ev => addEventListener(ev, () => { intro.vel = 3; }, { passive: true, once: true }));
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) addEventListener('pointermove', e => { raton.tx = e.clientX / innerWidth - .5; raton.ty = e.clientY / innerHeight - .5; }, { passive: true });
  const listo = () => { intro.fin = true; $$('main img').forEach(f => { f.loading = 'eager'; f.decode().catch(() => {}); }); };   // fotos listas antes de llegar
  const bucle = ms => {
    if (!intro.fin) { intro.ms += Math.min(120, ms - (intro.antes || ms)) * intro.vel; intro.antes = ms; if (intro.ms >= intro.total) listo(); antes = null; }
    lenis && lenis.raf(ms);
    raton.x += (raton.tx - raton.x) * .06; raton.y += (raton.ty - raton.y) * .06;
    const clave = `${scrollY.toFixed(1)}|${raton.x.toFixed(4)}|${raton.y.toFixed(4)}`;
    if (clave !== antes) { antes = clave; cuadro(); }
    requestAnimationFrame(bucle);
  };
  let w0 = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== w0 || ancho) { w0 = innerWidth; medir(); antes = null; } });
  document.fonts.ready.then(() => { medir(); abrirHash(); antes = null; if (intro.fin) listo(); });
  requestAnimationFrame(bucle);
})();
