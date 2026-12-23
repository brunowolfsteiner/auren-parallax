/* Ondas liquidas: franjas con el dibujo del logo que crecen hasta fundirse y tapar la pantalla.
   Un solo shader para la entrada (se condensan en el logo) y para el pase de Proyectos a Descubre. */
window.Olas = function () {
  const cv = document.createElement('canvas'); cv.className = 'olas-gl'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const vs = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
  const fs = `#version 300 es
precision highp float;
uniform vec2 R;uniform float t,p,logo,lod,borde;uniform vec3 C;uniform sampler2D T;out vec4 o;
float smax(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
void main(){
  vec2 uv=gl_FragCoord.xy/R,u=gl_FragCoord.xy/R.y;
  float v=u.y*8.+.42*sin(u.x*3.1+t*.35)+.18*sin(u.x*7.3-t*.5);
  float h=fract(sin(floor(v)*91.7)*437.5);
  float franja=.5-.5*cos(6.2832*v);
  float trazo=.5+.5*cos(6.2832*(u.x*(1.1+h*1.5)+h*7.+t*.07));
  float F=franja*(.52+.48*trazo);
  float demora=mix(uv.y,1.-clamp(length((uv-.5)*vec2(1.5,1.9)),0.,1.),borde);
  float g=F-mix(1.35,-.08,clamp(p*1.7-demora*.7,0.,1.));
  if(logo>0.){
    vec2 e=exp2(lod)*.5/R;
    float L=(textureLod(T,uv+e,lod).r+textureLod(T,uv-e,lod).r+textureLod(T,uv+vec2(e.x,-e.y),lod).r+textureLod(T,uv+vec2(-e.x,e.y),lod).r)*.25;
    g=smax(g,L*logo-.5,.3);
  }
  float w=max(fwidth(g),.0015),al=smoothstep(-w,w,g);
  o=vec4(C*al,al);
}`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('Olas:', gl.getProgramInfoLog(pr)); return null; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), un = {}; ['R', 't', 'p', 'logo', 'lod', 'borde', 'C'].forEach(n => un[n] = U(n));
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  let esc = 1;
  return {
    cv,
    medir(w, h) { esc = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(w * esc); cv.height = Math.round(h * esc); gl.viewport(0, 0, cv.width, cv.height); },
    /* el logo como textura, ubicado igual que el SVG: centro (x, y) y escala k */
    ponerLogo(trazos, x, y, k) {
      const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
      const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fff';
      trazos.forEach(([d, dx, dy]) => { g.setTransform(k * esc, 0, 0, k * esc, (x + (dx - 566) * k) * esc, (y + (dy - 368) * k) * esc); g.fill(new Path2D(d)); });
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    },
    dibujar({ p, t = 0, logo = 0, lod = 0, borde = 0, color }) {
      gl.uniform2f(un.R, cv.width, cv.height); gl.uniform1f(un.t, t); gl.uniform1f(un.p, p); gl.uniform1f(un.logo, logo);
      gl.uniform1f(un.lod, lod); gl.uniform1f(un.borde, borde); gl.uniform3f(un.C, ...color.map(v => v / 255));
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
};
