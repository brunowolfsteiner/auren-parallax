# Auren Studio

Web de Auren Studio con efecto parallax dirigido por el scroll, en español e inglés.

**Ver online:** https://auren-parallax.pages.dev

## Estructura

- `auren/`: el sitio listo para publicar (HTML, CSS y JavaScript, sin compilación).
  - `app.js`: escenas y movimiento. Los ritmos están en la constante `RITMO`.
  - `olas.js`: las ondas del logo, en WebGL2.
- `fuente/`: textos (`textos.py`), íconos y logo (`sprite.svg`) y el generador de las páginas (`generar.py`).

## Verlo en la computadora

```
python -m http.server 5291 --directory auren
```

Después, abrir http://localhost:5291

## Cambiar textos

Los HTML se generan: no se editan a mano. Editar `fuente/textos.py` y correr:

```
python fuente/generar.py
```

## Terceros

- [Lenis](https://github.com/darkroomengineering/lenis) (scroll suave), licencia MIT.
- Satoshi, de Indian Type Foundry, distribuida por [Fontshare](https://www.fontshare.com/fonts/satoshi) con su propia licencia.

La marca, los textos y las imágenes pertenecen a Auren Studio y a los dueños de cada proyecto mostrado.
