"""Arma auren/index.html, auren/en/index.html y las páginas de privacidad desde textos.py."""
import json, os
from html import escape as h
from textos import T, MAIL
AQUI = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.join(AQUI, '..', 'auren')
SPRITE = open(os.path.join(AQUI, 'sprite.svg'), encoding='utf8').read()
WEB = 'https://auren-parallax.pages.dev/'
FLECHA = '<svg class="fl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M5 19 19 5M7.5 5H19v11.5"/></svg>'
ICONO = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23223841'/%3E%3Cpath d='M7 11q5-3 9 0t9 0M7 17q5-3 9 0t9 0M7 23q5-3 9 0t9 0' fill='none' stroke='%23e4e4e4' stroke-width='2.6'/%3E%3C/svg%3E"

def cabeza(t, r, titulo, desc, ruta, extra=''):
    return f'''<!doctype html>
<html lang="{t['lang']}" class="quieto">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{h(titulo)}</title>
<meta name="description" content="{h(desc)}">
<meta name="theme-color" content="#223841">
<meta property="og:type" content="website"><meta property="og:title" content="{h(t['og_t'])}"><meta property="og:description" content="{h(t['og_d'])}">
<meta property="og:image" content="{WEB}assets/compartir.jpg"><meta property="og:url" content="{WEB}{ruta}"><meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{WEB}{ruta}">
{extra}<link rel="icon" href="{ICONO}">
<link rel="preload" as="font" type="font/woff2" href="{r}fonts/satoshi-700.woff2" crossorigin>
<link rel="stylesheet" href="{r}estilos.css">
<noscript><style>.logo-svg,.uno .camara>*,.dos .camara>*,.abrir{{display:none!important}}.mundo{{background:url({r}assets/compuesta.webp) 50% 58%/cover!important}}.portada{{text-shadow:0 1px 24px #0a141c}}.barra{{position:absolute}}.enlaces{{display:flex!important}}</style></noscript>
</head>
'''

def capa(r, clase, archivo, w, hh):
    return f'<div class="capa {clase}"><img src="{r}assets/{archivo}.webp" width="{w}" height="{hh}" alt=""></div>'

def paisaje(r, agua=True):
    c = capa(r,'pico','pico',1512,2688)+'<div class="niebla"></div>'+capa(r,'valle','valle',1536,860)+capa(r,'loma-i','loma-izq',689,392)+capa(r,'loma-d','loma-der',786,463)
    return c + (capa(r,'agua','agua',1536,1101) if agua else '')

def foto(r, o, n, tam='', perezosa=True):
    z = ' loading="lazy"' if perezosa else ''
    return f'<picture><source media="(max-width:700px)" srcset="{r}assets/{o["img"]}-{n}-m.webp"><img src="{r}assets/{o["img"]}-{n}-e.webp" alt="{h(o["alt"][n-1])}"{z} decoding="async"></picture>'

def ficha(r, o, i):
    v = f'<img src="{r}assets/{o["img"]}-1-m.webp" width="760" height="860" alt="{h(o["alt"][0])}">' if o['img'] else f'<span class="sin-foto" aria-hidden="true"><svg viewBox="0 0 313 336"><use href="#olas" transform="translate(-807 -134)"/></svg><b>{h(o["n"]).replace(" ","<br>")}</b></span>'
    return f'''<article class="obra-f o{i}" data-obra="{o['id']}">
        <div class="ventana"><div class="cara frente">{v}</div></div>
        <div class="datos"><h3>{h(o['n'])}</h3><p class="f">{h(o['f'])}</p><p>{h(o['d'])}</p><a class="enlace" href="#{o['id']}">{h(o['l'])} {FLECHA}</a></div>
      </article>'''

def detalle(t, r, o):
    fotos = f'<div class="capturas">{foto(r,o,2)}{foto(r,o,3)}</div>' if o['img'] else ''
    ext = f'<a class="enlace" href="{o["url"]}" target="_blank" rel="noopener">{o["v"]} {FLECHA}</a>' if o['url'] else ''
    return f'''<dialog class="detalle" id="d-{o['id']}" aria-labelledby="t-{o['id']}"><div class="hoja">
  <form method="dialog"><button class="volver"><svg class="fl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M20 12H4.5M11 5l-7 7 7 7"/></svg>{h(t['volver'])}</button></form>
  <div class="hoja-t"><p class="nombre">{h(o['n'])}</p><h2 id="t-{o['id']}">{h(o['t'])}</h2></div>
  <div class="hoja-p"><p>{h(o['p'])}</p><p>{h(o['r'])}</p><p class="credito">{h(o['c'])}</p>{ext}</div>
  {fotos}
  <a class="pildora" href="#contacto">{h(t['tu'])}</a>
</div></dialog>'''

def fila(q, a, grupo, abierta=False, i=''):
    return f'<details name="{grupo}"{" open" if abierta else ""}{i}><summary><span>{h(q)}</span><i aria-hidden="true"></i></summary><p>{h(a)}</p></details>'

def pagina(l):
    t = T[l]; r = '' if l == 'es' else '../'; otra = 'en/index.html' if l == 'es' else '../index.html'
    dest = ['proyectos','estudio','servicios','equipo']
    links = ''.join(f'<a href="#{d}">{h(n)}</a>' for d, n in zip(dest, t['menu']))
    alt = f'<link rel="alternate" hreflang="es" href="{WEB}"><link rel="alternate" hreflang="en" href="{WEB}en/"><link rel="preload" as="image" href="{r}assets/pico.webp"><link rel="preload" as="image" href="{r}assets/agua.webp">\n'
    p = t['preg']; o = t['obras']
    persona = lambda i, g: f'''<article class="persona c{i}"><svg class="onda" viewBox="0 0 313 336" aria-hidden="true"><use href="#olas" transform="translate(-807 -134)"/></svg><h3>{h(g[0])}<br>{h(g[1])}</h3><div><p class="rol">{h(g[2])}</p><p>{h(g[3])}</p></div></article>'''
    return cabeza(t, r, t['titulo'], t['desc'], '' if l=='es' else 'en/', alt) + f'''<body>
{SPRITE}
<a class="saltar" href="#proyectos">{h(t['saltar'])}</a>
<svg class="logo-svg" aria-hidden="true">
  <defs><clipPath id="dentro"><path id="lamina-c"/></clipPath></defs>
  <g id="logo-o"><use href="#auren" fill="currentColor"/><use href="#olas" fill="currentColor"/><use href="#studio" class="est"/></g>
  <path id="lamina" fill="#1b2b32"/>
  <g clip-path="url(#dentro)"><g id="logo-c"><use href="#auren" fill="#dfe5e6"/><use href="#olas" fill="#dfe5e6"/><use href="#studio" fill="#fff"/></g></g>
</svg>
<header class="barra">
  <button class="abrir" type="button" aria-expanded="false" aria-controls="menu" aria-label="{h(t['abrir'])}" data-cerrar="{h(t['cerrar'])}"><i></i><i></i></button>
  <nav class="enlaces" aria-label="{h(t['nav'])}">{links}</nav>
  <a class="logo" href="#inicio" aria-label="Auren Studio"></a>
  <div class="acciones"><a class="idioma" href="{otra}" lang="{t['otro_l']}" hreflang="{t['otro_l']}" aria-label="{t['otro_n']}">{t['otro']}</a><a class="hablemos" href="#contacto">{h(t['hablemos'])}</a></div>
  <i class="progreso" aria-hidden="true"></i>
</header>
<div class="menu" id="menu" hidden><nav aria-label="{h(t['nav'])}">{links}</nav><a class="idioma" href="{otra}" lang="{t['otro_l']}" hreflang="{t['otro_l']}">{t['otro_n']}</a></div>

<main>
  <!-- 01 y 02: el paisaje se pliega se parte en tres ventanas iguales y cada una se da vuelta: del otro lado hay un proyecto -->
  <section class="acto uno" id="inicio"><div class="escena">
    <div class="mundo"><div class="camara">{paisaje(r)}</div></div>
    <div class="portada">
      <div class="p-t"><p class="rubro">{h(t['rubro'])}</p><h1><b>{h(t['h1'][0])}</b> <span>{h(t['h1'][1])}</span></h1></div>
      <div class="p-a"><p>{h(t['bajada'])}</p><div class="botones"><a class="pildora" href="#contacto">{h(t['hablemos'])}</a><a class="enlace" href="#proyectos">{h(t['ver'])}</a></div></div>
    </div>
    <div class="proyectos" id="proyectos"><h2>{h(t['proy'])}</h2>
      {''.join(ficha(r,x,i) for i,x in enumerate(o))}
    </div>
  </div></section>
  <div class="siguen"></div>

  <!-- 03 -->
  <section class="acto dos" id="estudio"><div class="escena">
    <div class="mundo noche"><div class="camara">{paisaje(r, False)}</div></div>
    <h2 class="pregunta">{h(p[0])}<b>{h(p[1])}</b>{h(p[2])}</h2>
  </div></section>
  <div class="papel est-texto"><p class="grande">{h(t['est'])}</p></div>

  <!-- 04 -->
  <section class="papel servicios" id="servicios">
    <div class="col"><h2>{h(t['serv'])}</h2><p class="intro">{h(t['serv_i'])}</p>
      <div class="filas">{''.join(fila(a,b,'servicios',i==0,f' data-n="{i}"') for i,(a,b) in enumerate(t['servicios']))}</div>
      <a class="enlace" href="#contacto">{h(t['serv_l'])} {FLECHA}</a></div>
    <div class="lateral" aria-hidden="true"><div class="vista"><img class="fondo" src="{r}assets/compuesta.webp" alt="" loading="lazy"><img class="pieza" src="{r}assets/berc-2-e.webp" alt="" loading="lazy"></div></div>
  </section>

  <!-- 05 -->
  <section class="papel proceso" id="proceso"><h2>{h(t['proc'])}</h2>
    <ol>{''.join(f'<li><h3>{h(a)}</h3><p>{h(b)}</p></li>' for a,b in t['pasos'])}</ol>
  </section>
  <div class="cierre"><div class="panel"><svg class="onda" viewBox="0 0 313 336" aria-hidden="true"><use href="#olas" transform="translate(-807 -134)"/></svg>
    <div class="panel-t"><p class="frase">{h(t['frase'][0])}<br><b>{h(t['frase'][1])}</b></p><p class="aclara">{h(t['aclara'])}</p></div></div></div>

  <!-- 06 -->
  <section class="papel equipo" id="equipo">
    <div class="eq-c"><h2>{h(t['eq'])}</h2><p class="intro">{h(t['eq_i'])}</p></div>
    <div class="personas">{''.join(persona(i,g) for i,g in enumerate(t['gente']))}</div>
    <p class="intro suma">{h(t['eq_f'])}</p>
  </section>

  <!-- 07 -->
  <section class="papel preguntas" id="preguntas"><h2>{h(t['faq'])}</h2>
    <div class="filas">{''.join(fila(a,b,'preguntas',i==0) for i,(a,b) in enumerate(t['faqs']))}</div>
  </section>

  <!-- 08 -->
  <section class="contacto" id="contacto">
    <div class="superficie" aria-hidden="true"><img class="ola-a" src="{r}assets/agua.webp" alt="" loading="lazy"><img class="ola-b" src="{r}assets/agua.webp" alt="" loading="lazy"></div>
    <div class="con-c"><div class="con-t"><h2>{h(t['con'])}</h2><p>{h(t['con_t'])}</p></div>
    <!-- data-destino: dirección de un servicio de envío. Vacío = abre el correo del visitante -->
    <form class="consulta" novalidate data-destino="" data-mail="{MAIL}" data-estados='{h(json.dumps(t['estados'],ensure_ascii=False))}'>
      <label for="nombre">{h(t['nombre'])}</label><input id="nombre" name="nombre" autocomplete="name" required><p class="error" id="e-nombre"></p>
      <label for="email">{h(t['email'])}</label><input id="email" name="email" type="email" autocomplete="email" inputmode="email" required><p class="error" id="e-email"></p>
      <label for="mensaje">{h(t['msj'])}</label><textarea id="mensaje" name="mensaje" rows="4" required aria-describedby="ayuda"></textarea><p class="ayuda" id="ayuda">{h(t['ej'])}</p><p class="error" id="e-mensaje"></p>
      <button class="pildora" type="submit">{h(t['enviar'])}</button>
      <p class="estado" role="status" tabindex="-1"></p>
      <p class="alterna">{h(t['alt_m'])} <a href="mailto:{MAIL}">{MAIL}</a></p>
    </form></div>
  </section>
</main>
<footer class="pie">
  <nav><a href="#proceso">{h(t['pie'][0])}</a><a href="#preguntas">{h(t['pie'][1])}</a><a href="#contacto">{h(t['pie'][2])}</a><a href="privacidad.html">{h(t['pie'][3])}</a><a href="#inicio">{h(t['arriba'])}</a></nav>
  <svg class="gigante" viewBox="8 132 1114 474" aria-hidden="true" fill="currentColor"><use href="#auren"/><use href="#olas"/><use href="#studio"/></svg>
  <p>© Auren Studio</p>
</footer>
{''.join(detalle(t,r,x) for x in o)}
<div class="grano" aria-hidden="true"></div>
<script src="{r}vendor/lenis.min.js"></script>
<script src="{r}olas.js"></script>
<script src="{r}app.js"></script>
</body>
</html>
'''

def privacidad(l):
    t = T[l]; r = '' if l == 'es' else '../'
    cuerpo = ''.join(f'<p>{h(x)}</p>' for x in t['priv_p']).replace(MAIL, f'<a href="mailto:{MAIL}">{MAIL}</a>')
    return cabeza(t, r, t['priv']+' · Auren Studio', t['priv_p'][0], ('' if l=='es' else 'en/')+'privacidad') + f'''<body class="legal">
{SPRITE}
<main class="papel"><a href="index.html" class="marca" aria-label="Auren Studio"><svg viewBox="8 132 1114 474" aria-hidden="true" fill="currentColor"><use href="#auren"/><use href="#olas"/><use href="#studio"/></svg></a>
<h1>{h(t['priv'])}</h1>{cuerpo}<p><a class="enlace" href="index.html">{h(t['inicio'])}</a></p></main>
<div class="grano" aria-hidden="true"></div>
</body>
</html>
'''
for l, d in (('es',''),('en','en')):
    for n, f in (('index.html',pagina),('privacidad.html',privacidad)):
        open(os.path.join(SAL,d,n),'w',encoding='utf8',newline='\n').write(f(l))
print('listo')
