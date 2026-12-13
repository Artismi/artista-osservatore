module.exports=[85125,97068,a=>{"use strict";let b=`#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`,c=`#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;
out vec4 o;
uniform vec2 uRes;      // dimensione dell'uscita in pixel
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec4 unpre(vec4 c) { return c.a > 0.0 ? vec4(c.rgb / c.a, c.a) : vec4(0.0); }
vec4 pre(vec4 c) { return vec4(c.rgb * c.a, c.a); }
vec4 over(vec4 top, vec4 bot) { return top + bot * (1.0 - top.a); }
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), f.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
vec3 rgb2hsv(vec3 c) {
  vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
  vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y); float e = 1.0e-10;
  return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
}
vec3 hsv2rgb(vec3 c) { vec3 p = abs(fract(c.xxx + vec3(1.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0); return c.z * mix(vec3(1.0), clamp(p - 1.0, 0.0, 1.0), c.y); }
// modi di fusione su colori NON premoltiplicati: b = sotto, s = sopra
vec3 blend(vec3 b, vec3 s, float m) {
  if (m < 0.5) return s;                                              // normale
  if (m < 1.5) return b * s;                                          // moltiplica
  if (m < 2.5) return 1.0 - (1.0 - b) * (1.0 - s);                    // schermo
  if (m < 3.5) return mix(2.0 * b * s, 1.0 - 2.0 * (1.0 - b) * (1.0 - s), step(0.5, b)); // sovrapponi
  if (m < 4.5) return mix(2.0 * b * s + b * b * (1.0 - 2.0 * s), sqrt(b) * (2.0 * s - 1.0) + 2.0 * b * (1.0 - s), step(0.5, s)); // luce soffusa
  if (m < 5.5) return min(b + s, 1.0);                                // aggiungi
  if (m < 6.5) return b / max(1.0 - s, 1e-3);                         // colore scherma
  return hsv2rgb(vec3(rgb2hsv(s).xy, rgb2hsv(b).z));                  // colore
}
`,d=null,e=new Map,f=new Set,g=!1;class h{canvas;gl;floatOK;progs=new Map;pool=[];live=new Set;vao;static get(){if(g)return null;if(d&&!d.gl.isContextLost())return d;try{d=new h}catch(a){console.warn("[fx] WebGL2 non disponibile",a),g=!0,d=null}return d}constructor(){this.canvas=document.createElement("canvas"),this.canvas.width=this.canvas.height=2;const a=this.canvas.getContext("webgl2",{premultipliedAlpha:!0,alpha:!0,antialias:!1,preserveDrawingBuffer:!0});if(!a)throw Error("webgl2");this.gl=a,this.floatOK=!!a.getExtension("EXT_color_buffer_float"),a.getExtension("OES_texture_float_linear");const b=a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,b),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),a.STATIC_DRAW),this.vao=a.createVertexArray(),a.bindVertexArray(this.vao),a.enableVertexAttribArray(0),a.vertexAttribPointer(0,2,a.FLOAT,!1,0,0),a.disable(a.BLEND),this.canvas.addEventListener("webglcontextlost",()=>{d=null})}tex(a,b,c=this.floatOK?"rgba16f":"rgba8"){"rgba8"===c||this.floatOK||(c="rgba8");let d=this.pool.findIndex(d=>d.w===a&&d.h===b&&d.fmt===c);if(d>=0){let a=this.pool.splice(d,1)[0];return this.live.add(a),a}let e=this.gl,f=e.createTexture();e.bindTexture(e.TEXTURE_2D,f);let[g,h]="rgba32f"===c?[e.RGBA32F,e.FLOAT]:"rgba16f"===c?[e.RGBA16F,e.HALF_FLOAT]:[e.RGBA8,e.UNSIGNED_BYTE];e.texImage2D(e.TEXTURE_2D,0,g,a,b,0,e.RGBA,h,null);let i="rgba32f"===c?e.NEAREST:e.LINEAR;e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let j=e.createFramebuffer();e.bindFramebuffer(e.FRAMEBUFFER,j),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,f,0);let k={t:f,f:j,w:a,h:b,fmt:c};return this.live.add(k),k}release(...a){for(let b of a)b&&this.live.delete(b)&&this.pool.push(b);for(;this.pool.length>48;){let a=this.pool.shift();this.gl.deleteTexture(a.t),this.gl.deleteFramebuffer(a.f)}}releaseAll(){this.release(...this.live)}canvasTex(a,b){let c=e.get(a);if(!c?.tex){let d=b(),f=this.gl,g=f.createTexture();f.bindTexture(f.TEXTURE_2D,g),f.pixelStorei(f.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),f.texImage2D(f.TEXTURE_2D,0,f.RGBA8,f.RGBA,f.UNSIGNED_BYTE,d),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MIN_FILTER,f.LINEAR),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MAG_FILTER,f.LINEAR),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_S,f.CLAMP_TO_EDGE),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_T,f.CLAMP_TO_EDGE),c={tex:{t:g,f:null,w:d.width,h:d.height,fmt:"rgba8"}},e.set(a,c)}return c.tex}image(a){let b=e.get(a);if(!b){b={tex:null},e.set(a,b);let c=b,d=new Image;d.crossOrigin="anonymous",d.onload=()=>{let a=this.gl,b=a.createTexture();a.bindTexture(a.TEXTURE_2D,b),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,a.RGBA,a.UNSIGNED_BYTE,d),a.generateMipmap(a.TEXTURE_2D),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR_MIPMAP_LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.MIRRORED_REPEAT),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.MIRRORED_REPEAT),c.tex={t:b,f:null,w:d.width,h:d.height,fmt:"rgba8"},f.forEach(a=>a())},d.src=a}return b.tex}upload(a,b,c){let d=this.gl,e=this.tex(b,c,"rgba8");return d.bindTexture(d.TEXTURE_2D,e.t),d.pixelStorei(d.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),d.pixelStorei(d.UNPACK_FLIP_Y_WEBGL,!1),d.texImage2D(d.TEXTURE_2D,0,d.RGBA8,b,c,0,d.RGBA,d.UNSIGNED_BYTE,a),e}program(a,c){let d=this.progs.get(a);if(d)return d;let e=this.gl,f=(b,c)=>{let d=e.createShader(b);if(e.shaderSource(d,c),e.compileShader(d),!e.getShaderParameter(d,e.COMPILE_STATUS))throw Error(`[fx] shader "${a}": ${e.getShaderInfoLog(d)}`);return d},g=e.createProgram();if(e.attachShader(g,f(e.VERTEX_SHADER,b)),e.attachShader(g,f(e.FRAGMENT_SHADER,c)),e.bindAttribLocation(g,0,"aPos"),e.linkProgram(g),!e.getProgramParameter(g,e.LINK_STATUS))throw Error(`[fx] link "${a}": ${e.getProgramInfoLog(g)}`);let h=new Map,i=e.getProgramParameter(g,e.ACTIVE_UNIFORMS);for(let a=0;a<i;a++){let b=e.getActiveUniform(g,a);h.set(b.name.replace(/\[0\]$/,""),{loc:e.getUniformLocation(g,b.name),type:b.type})}let j={p:g,u:h};return this.progs.set(a,j),j}run(a,b,c,d={},e){let f=this.gl,g=this.program(a,b);f.useProgram(g.p),f.bindVertexArray(this.vao);let[h,i]=c?[c.w,c.h]:e;f.bindFramebuffer(f.FRAMEBUFFER,c?c.f:null),f.viewport(0,0,h,i);let j=0;for(let[a,b]of Object.entries({uRes:[h,i],...d})){let c=g.u.get(a);c&&("object"!=typeof b||Array.isArray(b)?"number"==typeof b?c.type===f.INT||c.type===f.BOOL?f.uniform1i(c.loc,b):f.uniform1f(c.loc,b):2===b.length?f.uniform2fv(c.loc,b):3===b.length?f.uniform3fv(c.loc,b):4===b.length?f.uniform4fv(c.loc,b):f.uniform1fv(c.loc,b):(f.activeTexture(f.TEXTURE0+j),f.bindTexture(f.TEXTURE_2D,b.t),f.uniform1i(c.loc,j++)))}f.drawArrays(f.TRIANGLE_STRIP,0,4),f.activeTexture(f.TEXTURE0)}pass(a,b,c,d,e,f){let g=this.tex(c,d,f);return this.run(a,b,g,e),g}blur(a,b){let c=[],d=a,e=1;for(;b*e>6&&d.w>4&&d.h>4;){let a=this.pass("down",i,Math.max(1,Math.ceil(d.w/2)),Math.max(1,Math.ceil(d.h/2)),{uSrc:d,uTexel:[1/d.w,1/d.h]});c.push(a),d=a,e*=.5}let f=Math.max(.01,b*e/2.2),g=this.pass("gauss",k,d.w,d.h,{uSrc:d,uDir:[1/d.w,0],uSigma:f}),h=this.pass("gauss",k,d.w,d.h,{uSrc:g,uDir:[0,1/d.h],uSigma:f});this.release(g);let l=h;for(let b=c.length-2;b>=-1;b--){let d=b>=0?c[b]:a,e=this.pass("up",j,d.w,d.h,{uSrc:l,uHalf:[.5/l.w,.5/l.h]});this.release(l),l=e}return this.release(...c),l}sdf(a,b){if(!this.floatOK)return null;let{w:c,h:d}=a,e=this.pass("jfaInit",l,c,d,{uSrc:a},"rgba32f"),f=1;for(;f<Math.min(Math.max(c,d),Math.max(2,b));)f*=2;for(;f>=1;f=Math.floor(f/2)){let a=this.pass("jfaStep",m,c,d,{uSeed:e,uStep:f},"rgba32f");this.release(e),e=a}let g=this.pass("jfaStep",m,c,d,{uSeed:e,uStep:1},"rgba32f");this.release(e);let h=this.pass("jfaDist",n,c,d,{uSeed:g,uSrc:a});return this.release(g),h}present(a,b){(this.canvas.width<a.w||this.canvas.height<a.h)&&(this.canvas.width=Math.max(this.canvas.width,a.w),this.canvas.height=Math.max(this.canvas.height,a.h)),this.run("present",o,null,{uSrc:a},[a.w,a.h]),b.width=a.w,b.height=a.h;let c=b.getContext("2d");c.clearRect(0,0,a.w,a.h),c.drawImage(this.canvas,0,this.canvas.height-a.h,a.w,a.h,0,0,a.w,a.h)}}let i=c+`
uniform sampler2D uSrc; uniform vec2 uTexel;
void main() {
  vec2 uv = vUv;
  o = (texture(uSrc, uv) * 4.0
     + texture(uSrc, uv + vec2(-1.0, -1.0) * uTexel) + texture(uSrc, uv + vec2(1.0, -1.0) * uTexel)
     + texture(uSrc, uv + vec2(-1.0, 1.0) * uTexel) + texture(uSrc, uv + vec2(1.0, 1.0) * uTexel)) / 8.0;
}`,j=c+`
uniform sampler2D uSrc; uniform vec2 uHalf;
void main() {
  vec2 uv = vUv; vec2 h = uHalf;
  vec4 s = texture(uSrc, uv + vec2(-2.0 * h.x, 0.0)) + texture(uSrc, uv + vec2(2.0 * h.x, 0.0))
         + texture(uSrc, uv + vec2(0.0, -2.0 * h.y)) + texture(uSrc, uv + vec2(0.0, 2.0 * h.y));
  s += 2.0 * (texture(uSrc, uv + vec2(-h.x, h.y)) + texture(uSrc, uv + vec2(h.x, h.y))
            + texture(uSrc, uv + vec2(-h.x, -h.y)) + texture(uSrc, uv + vec2(h.x, -h.y)));
  o = s / 12.0;
}`,k=c+`
uniform sampler2D uSrc; uniform vec2 uDir; uniform float uSigma;
void main() {
  if (uSigma < 0.35) { o = texture(uSrc, vUv); return; }
  vec4 acc = vec4(0.0); float ws = 0.0;
  for (int i = -14; i <= 14; i++) {
    float x = float(i);
    float w = exp(-x * x / (2.0 * uSigma * uSigma));
    acc += texture(uSrc, vUv + uDir * x) * w; ws += w;
  }
  o = acc / ws;
}`,l=c+`
uniform sampler2D uSrc;
float A(ivec2 q) { ivec2 sz = textureSize(uSrc, 0); return texelFetch(uSrc, clamp(q, ivec2(0), sz - 1), 0).a; }
void main() {
  vec2 p = gl_FragCoord.xy; ivec2 ip = ivec2(p);
  float a = A(ip);
  bool inside = a >= 0.5;
  bool edge = (a > 0.02 && a < 0.98)
    || (A(ip + ivec2(1, 0)) >= 0.5) != inside || (A(ip - ivec2(1, 0)) >= 0.5) != inside
    || (A(ip + ivec2(0, 1)) >= 0.5) != inside || (A(ip - ivec2(0, 1)) >= 0.5) != inside;
  if (!edge) { o = vec4(-1.0); return; }
  // punto del bordo con precisione sub-pixel: dove la copertura vale 0.5 lungo il gradiente
  vec2 g = vec2(A(ip + ivec2(1, 0)) - A(ip - ivec2(1, 0)), A(ip + ivec2(0, 1)) - A(ip - ivec2(0, 1))) * 0.5
         + vec2(A(ip + ivec2(1, 1)) - A(ip + ivec2(-1, 1)) + A(ip + ivec2(1, -1)) - A(ip + ivec2(-1, -1)),
                A(ip + ivec2(1, 1)) - A(ip + ivec2(1, -1)) + A(ip + ivec2(-1, 1)) - A(ip + ivec2(-1, -1))) * 0.25;
  float gl = length(g);
  vec2 e = gl > 1e-4 ? p + g / gl * clamp((0.5 - a) / max(gl, 0.25), -1.0, 1.0) : p;
  o = vec4(e, e);
}`,m=c+`
uniform sampler2D uSeed; uniform float uStep;
void main() {
  vec2 p = gl_FragCoord.xy;
  ivec2 sz = textureSize(uSeed, 0);
  vec4 best = texelFetch(uSeed, ivec2(p), 0);
  float dIn = best.x < 0.0 ? 1e9 : distance(p, best.xy);
  float dOut = best.z < 0.0 ? 1e9 : distance(p, best.zw);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    ivec2 q = ivec2(p) + ivec2(x, y) * int(uStep);
    if (q.x < 0 || q.y < 0 || q.x >= sz.x || q.y >= sz.y) continue;
    vec4 s = texelFetch(uSeed, q, 0);
    if (s.x >= 0.0) { float d = distance(p, s.xy); if (d < dIn) { dIn = d; best.xy = s.xy; } }
    if (s.z >= 0.0) { float d = distance(p, s.zw); if (d < dOut) { dOut = d; best.zw = s.zw; } }
  }
  o = best;
}`,n=c+`
uniform sampler2D uSeed; uniform sampler2D uSrc;
void main() {
  vec2 p = gl_FragCoord.xy;
  vec4 s = texelFetch(uSeed, ivec2(p), 0);
  float a = texelFetch(uSrc, ivec2(p), 0).a;
  // distanza dal bordo vero (sub-pixel), negativa dentro: curve lisce, niente faccette
  float d = s.x < 0.0 ? 1e4 : distance(p, s.xy);
  d = a >= 0.5 ? -d : d;
  o = vec4(d, a, 0.0, 1.0);
}`,o=c+`
uniform sampler2D uSrc;
void main() { o = clamp(texture(uSrc, vec2(vUv.x, 1.0 - vUv.y)), 0.0, 1.0); }`;a.s(["FxGL",()=>h,"LIB",0,c],97068);let p=c+`
uniform sampler2D uSrc; uniform sampler2D uOrig; uniform sampler2D uSdf;
uniform float uZ, uT, uAmt, uHasSdf;
float sd(vec2 uv) { return uHasSdf > 0.5 ? texture(uSdf, uv).r : 0.5 - texture(uOrig, uv).a; }
vec2 px() { return 1.0 / uRes; }
`,q=c+`uniform sampler2D uSdf; uniform float uE;
void main() { float m = clamp(0.5 - (texture(uSdf, vUv).r + uE), 0.0, 1.0); o = vec4(m); }`,r=c+"uniform sampler2D uSrc; void main() { o = vec4(texture(uSrc, vUv).a); }",s=c+`
uniform sampler2D uSrc, uBlurL, uBlurS;
uniform float uTemp, uTint, uExp, uCon, uHi, uSh, uWh, uBl, uClar, uVib, uSat, uSharp, uFade, uCurve, uBal;
uniform vec2 uGSh, uGMid, uGHi;
uniform float uHslH[8]; uniform float uHslS[8]; uniform float uHslL[8];
const float HUES[8] = float[8](0.0, 30.0, 58.0, 115.0, 180.0, 225.0, 275.0, 320.0);
float curveF(float x, float k) {
  if (k < 0.5) return x;
  if (k < 1.5) return mix(x, smoothstep(0.0, 1.0, x), 0.45);
  if (k < 2.5) return mix(x, smoothstep(0.0, 1.0, smoothstep(0.0, 1.0, x)), 0.5);
  if (k < 3.5) return 0.07 + 0.9 * mix(x, smoothstep(0.0, 1.0, x), 0.25);
  if (k < 4.5) { float s = mix(x, smoothstep(0.0, 1.0, x), 0.35); return 0.045 + s * (x > 0.75 ? 0.9 : 0.93); }
  return x <= 0.6 ? x : 0.6 + 0.4 * (1.0 - exp(-(x - 0.6) / 0.4 * 1.6)) / (1.0 - exp(-1.6));
}
vec3 tintOf(float hueDeg) { vec3 c = hsv2rgb(vec3(hueDeg / 360.0, 1.0, 1.0)); return c - vec3(luma(c)); }
void main() {
  vec4 s = texture(uSrc, vUv);
  if (s.a <= 0.0) { o = s; return; }
  vec3 c = s.rgb / s.a;
  if (uSharp > 0.0) { vec4 b = texture(uBlurS, vUv); vec3 bc = b.a > 0.0 ? b.rgb / b.a : c; c += (c - bc) * uSharp * 2.2; }
  if (uClar != 0.0) {
    vec4 b = texture(uBlurL, vUv); vec3 bc = b.a > 0.0 ? b.rgb / b.a : c;
    float L = luma(c), BL = luma(bc), mid = 1.0 - abs(L - 0.5) * 2.0;
    c += vec3((L - BL) * uClar * 1.1 * (0.25 + 0.75 * mid));
  }
  c = max(c, 0.0);
  c *= vec3(1.0 + 0.18 * uTemp, 1.0 + 0.03 * uTemp, 1.0 - 0.20 * uTemp);
  c *= vec3(1.0 + 0.07 * uTint, 1.0 - 0.12 * uTint, 1.0 + 0.07 * uTint);
  c *= exp2(uExp * 1.5);
  float k = uCon > 0.0 ? 1.0 + uCon * 1.1 : 1.0 + uCon * 0.7;
  c = (c - 0.5) * k + 0.5;
  float L = luma(clamp(c, 0.0, 1.0));
  c += uSh * 0.4 * (1.0 - smoothstep(0.0, 0.5, L)) * (1.0 - L)
     + uHi * 0.4 * smoothstep(0.5, 1.0, L) * L
     + uBl * 0.22 * (1.0 - smoothstep(0.0, 0.28, L))
     + uWh * 0.22 * smoothstep(0.72, 1.0, L);
  c = clamp(c, 0.0, 1.0);
  c = vec3(curveF(c.r, uCurve), curveF(c.g, uCurve), curveF(c.b, uCurve));
  // mixer per tonalit\xe0: pesi morbidi tra bande vicine, solo sui colori (non sui grigi)
  vec3 hsv = rgb2hsv(c);
  float hd = hsv.x * 360.0, dh = 0.0, ds = 0.0, dl = 0.0;
  for (int i = 0; i < 8; i++) {
    float d = abs(mod(hd - HUES[i] + 180.0, 360.0) - 180.0);
    float w = clamp(1.0 - d / 45.0, 0.0, 1.0); w = w * w * (3.0 - 2.0 * w);
    dh += uHslH[i] * w; ds += uHslS[i] * w; dl += uHslL[i] * w;
  }
  float sw = smoothstep(0.03, 0.3, hsv.y);
  hsv.x = fract(hsv.x + dh * sw * 30.0 / 360.0);
  hsv.y = clamp(hsv.y * (1.0 + ds * sw), 0.0, 1.0);
  c = hsv2rgb(hsv) * (1.0 + dl * sw * 0.45);
  L = luma(c);
  float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b));
  c = mix(vec3(L), c, 1.0 + uVib * (1.0 - (mx - mn)) * 1.4);
  c = mix(vec3(luma(c)), c, 1.0 + uSat);
  // color grading a tre zone (viraggio senza cambiare la luminanza)
  L = clamp(luma(c), 0.0, 1.0);
  float pivot = 0.5 + uBal * 0.25;
  float wS = 1.0 - smoothstep(0.0, pivot, L), wH = smoothstep(pivot, 1.0, L), wM = clamp(1.0 - wS - wH, 0.0, 1.0);
  c += tintOf(uGSh.x) * uGSh.y * 0.42 * wS + tintOf(uGMid.x) * uGMid.y * 0.32 * wM + tintOf(uGHi.x) * uGHi.y * 0.36 * wH;
  c = mix(c, vec3(0.08) + c * 0.86, uFade);
  o = vec4(clamp(c, 0.0, 1.0) * s.a, s.a);
}`,t=c+`uniform sampler2D uSrc; uniform float uTh;
void main() {
  vec4 s = texture(uSrc, vUv); vec3 c = s.a > 0.0 ? s.rgb / s.a : vec3(0.0);
  float m = smoothstep(uTh, 1.0, luma(c)) * s.a;
  o = vec4(vec3(1.0, 0.28, 0.1) * m, m);
}`,u=c+`uniform sampler2D uSrc, uB; uniform float uK;
void main() { vec4 s = texture(uSrc, vUv), h = texture(uB, vUv) * uK; o = clamp(vec4(s.rgb + h.rgb, max(s.a, min(1.0, h.a * 0.8))), 0.0, 1.0); }`,v=c+`uniform sampler2D uSrc; uniform float uVig, uVigF, uGrain, uGrainSize, uZ, uT;
void main() {
  vec4 s = texture(uSrc, vUv);
  if (s.a <= 0.0) { o = s; return; }
  vec3 c = s.rgb / s.a;
  float asp = uRes.x / uRes.y;
  float r = length((vUv - 0.5) * vec2(asp, 1.0)) / length(vec2(asp, 1.0) * 0.5);
  float f = smoothstep(mix(0.6, 0.05, uVigF), 1.05, r);
  if (uVig > 0.0) c *= 1.0 - f * uVig * 0.9; else c = mix(c, vec3(1.0), f * (-uVig) * 0.9);
  float gs = mix(0.7, 3.6, uGrainSize) * uZ;
  vec2 q = gl_FragCoord.xy / max(gs, 0.35) + fract(uT * 7.31) * vec2(91.7, 37.3);
  float n = (vnoise(q) * 2.0 - 1.0) * 0.65 + (vnoise(q * 2.13 + 5.2) * 2.0 - 1.0) * 0.35;
  float L = luma(c);
  c += n * uGrain * 0.24 * (0.25 + 3.0 * L * (1.0 - L));
  o = vec4(clamp(c, 0.0, 1.0) * s.a, s.a);
}`,w=c+`uniform sampler2D uSrc, uM; uniform vec2 uOff; uniform vec3 uCol; uniform float uOp;
void main() { float a = texture(uM, vUv - uOff).a * uOp; o = over(texture(uSrc, vUv), vec4(uCol * a, a)); }`,x=c+`uniform sampler2D uSrc, uM; uniform vec2 uOff; uniform vec3 uCol; uniform float uOp;
void main() {
  vec4 s = texture(uSrc, vUv);
  if (s.a <= 0.0) { o = s; return; }
  float k = (1.0 - texture(uM, vUv - uOff).a) * uOp;
  vec3 c = s.rgb / s.a;
  vec3 t = luma(uCol) > 0.5 ? blend(c, uCol, 2.0) : blend(c, uCol, 1.0);
  o = vec4(mix(c, t, k) * s.a, s.a);
}`,y=c+`uniform sampler2D uSrc, uM; uniform vec3 uCol, uCol2; uniform float uTwo, uOp;
void main() {
  float g = texture(uM, vUv).a;
  float a = clamp(g * 1.7, 0.0, 1.0) * uOp;
  vec3 col = uTwo > 0.5 ? mix(uCol2, uCol, smoothstep(0.05, 0.75, g)) : uCol;
  o = over(texture(uSrc, vUv), vec4(col * a, a));
}`,z=p+`uniform vec3 uCol; uniform float uOp, uCenter, uChoke, uSize;
void main() {
  vec4 s = texture(uSrc, vUv);
  if (s.a <= 0.0) { o = s; return; }
  float di = -sd(vUv);
  float g = uCenter > 0.5 ? smoothstep(uChoke, uChoke + uSize, di) : 1.0 - smoothstep(uChoke, uChoke + uSize, di);
  vec3 c = s.rgb / s.a;
  o = vec4(mix(c, blend(c, uCol, 2.0), g * uOp) * s.a, s.a);
}`,A=p+`uniform float uSize, uStyle, uTech;
float prof(float x) { x = clamp(x, 0.0, 1.0); return uTech > 0.5 ? x : sin(x * 1.5708); }
void main() {
  float d = sd(vUv), di = -d, h;
  if (uStyle < 0.5) h = d < 0.0 ? prof(di / uSize) : 0.0;
  else if (uStyle < 1.5) h = d > 0.0 ? 1.0 - prof(d / uSize) : 1.0;
  else if (uStyle < 2.5) h = prof((di + uSize * 0.5) / uSize);
  else h = d < 0.0 ? 1.0 - prof(di / uSize) : 1.0 - prof(d / uSize);
  o = vec4(h, h, h, 1.0);
}`,B=p+`uniform sampler2D uH; uniform float uSize, uStyle, uDepth, uAng, uAlt, uGloss, uHiOp, uShOp; uniform vec3 uHi, uShC;
void main() {
  vec4 s = texture(uSrc, vUv);
  vec2 e = px() * 1.5;
  float hx = (texture(uH, vUv + vec2(e.x, 0.0)).r - texture(uH, vUv - vec2(e.x, 0.0)).r) / 1.5;
  float hy = (texture(uH, vUv + vec2(0.0, e.y)).r - texture(uH, vUv - vec2(0.0, e.y)).r) / 1.5;
  float D = uSize * 0.5 * uDepth;
  vec3 n = normalize(vec3(-hx * D, -hy * D, 1.0));
  vec3 L = normalize(vec3(cos(uAng) * cos(uAlt), -sin(uAng) * cos(uAlt), sin(uAlt)));
  float sh0 = L.z, sl = dot(n, L);
  float hl = max(sl - sh0, 0.0) / (1.0 - sh0 + 1e-3);
  float dk = max(sh0 - sl, 0.0) / (sh0 + 1e-3);
  hl = mix(hl, 0.5 - 0.5 * cos(hl * 9.4248), uGloss);
  dk = mix(dk, 0.5 - 0.5 * cos(dk * 6.2832), uGloss * 0.6);
  float d = sd(vUv);
  bool inner = uStyle < 0.5 || uStyle > 1.5;
  vec4 res = s;
  if (s.a > 0.0 && (inner || uStyle < 1.5)) {
    vec3 c = s.rgb / s.a;
    c = mix(c, blend(c, uHi, 2.0), clamp(hl * uHiOp, 0.0, 1.0));
    c = mix(c, blend(c, uShC, 1.0), clamp(dk * uShOp, 0.0, 1.0));
    res = vec4(c * s.a, s.a);
  }
  // smusso esterno, rilievo e cuscino disegnano anche fuori dalla forma
  if (uStyle > 0.5 && d > 0.0 && d < uSize) {
    float ah = clamp(hl * uHiOp, 0.0, 1.0) * 0.75, ad = clamp(dk * uShOp, 0.0, 1.0) * 0.75;
    vec4 lay = ah > ad ? vec4(uHi * ah, ah) : vec4(uShC * ad, ad);
    res = over(res, lay);
  }
  o = res;
}`,C=p+`uniform float uPos, uSize, uGrad, uGAng, uOp; uniform vec3 uCol, uCol2;
void main() {
  vec4 s = texture(uSrc, vUv);
  float d = sd(vUv), w = uSize;
  vec3 col = uCol;
  if (uGrad > 0.5) { vec2 dir = vec2(cos(uGAng), sin(uGAng)); col = mix(uCol, uCol2, clamp(dot(vUv - 0.5, dir) + 0.5, 0.0, 1.0)); }
  if (uPos < 0.5) {           // esterno: sotto il riempimento, cos\xec il bordo interno resta pulito
    float cov = clamp(w - d + 0.5, 0.0, 1.0) * uOp;
    o = over(s, vec4(col * cov, cov));
  } else {
    float e1 = uPos < 1.5 ? -w * 0.5 : -w, e2 = uPos < 1.5 ? w * 0.5 : 0.0;
    float cov = clamp(e2 - d + 0.5, 0.0, 1.0) * clamp(d - e1 + 0.5, 0.0, 1.0) * uOp;
    if (uPos > 1.5) cov *= s.a;
    o = over(vec4(col * cov, cov), s);
  }
}`,D=c+`uniform sampler2D uSrc, uB; uniform vec2 uOff; uniform vec3 uCol; uniform float uOp, uInv;
void main() {
  vec4 s = texture(uSrc, vUv);
  if (s.a <= 0.0) { o = s; return; }
  float v = abs(texture(uB, vUv + uOff).a - texture(uB, vUv - uOff).a);
  v = uInv > 0.5 ? 1.0 - v : v;
  vec3 c = s.rgb / s.a;
  vec3 t = luma(uCol) > 0.5 ? blend(c, uCol, 2.0) : blend(c, uCol, 1.0);
  o = vec4(mix(c, t, clamp(v * 1.4, 0.0, 1.0) * uOp) * s.a, s.a);
}`,E=p+`uniform vec3 uCol; uniform float uMode, uOp;
void main() { vec4 s = texture(uSrc, vUv); if (s.a <= 0.0) { o = s; return; } vec3 c = s.rgb / s.a; o = vec4(mix(c, blend(c, uCol, uMode), uOp) * s.a, s.a); }`,F=p+`uniform vec3 uC1, uC2, uC3; uniform float uThree, uType, uAng, uScale, uMode, uOp;
void main() {
  vec4 s = texture(uSrc, vUv); if (s.a <= 0.0) { o = s; return; }
  vec2 p = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  vec2 dir = vec2(cos(uAng), sin(uAng));
  float t;
  if (uType < 0.5) t = dot(vUv - 0.5, dir) / uScale + 0.5;
  else if (uType < 1.5) t = length(p) / (0.6 * uScale);
  else if (uType < 2.5) t = 1.0 - abs(dot(vUv - 0.5, dir)) * 2.0 / uScale;
  else t = fract(atan(p.y, p.x) / 6.2832 + uAng / 6.2832);
  t = clamp(t, 0.0, 1.0);
  vec3 g = uThree > 0.5 ? (t < 0.5 ? mix(uC1, uC2, t * 2.0) : mix(uC2, uC3, t * 2.0 - 1.0)) : mix(uC1, uC2, t);
  vec3 c = s.rgb / s.a;
  o = vec4(mix(c, blend(c, g, uMode), uOp) * s.a, s.a);
}`,G=p+`uniform float uKind, uScale, uMode, uOp;
void main() {
  vec4 s = texture(uSrc, vUv); if (s.a <= 0.0) { o = s; return; }
  vec2 q = gl_FragCoord.xy / (uZ * uScale);
  float v;
  if (uKind < 0.5) v = 0.5 + (hash12(floor(q * 1.5)) - 0.5) * 0.9;
  else if (uKind < 1.5) { float f = fbm(q * vec2(0.012, 0.05)) * 0.6 + fbm(q * 0.08) * 0.4; v = 0.62 + (f - 0.5) * 0.55 + (hash12(floor(q)) - 0.5) * 0.08; }
  else if (uKind < 2.5) { float w = sin(q.x * 1.3) * sin(q.y * 1.3); v = 0.55 + w * 0.12 + (fbm(q * 0.15) - 0.5) * 0.3; }
  else if (uKind < 3.5) { v = 0.5 + (fbm(q * 0.05) - 0.5) * 0.7 + (fbm(q * 0.6) - 0.5) * 0.25; v -= step(0.985, hash12(floor(q * 0.5))) * 0.35; }
  else { float l = smoothstep(0.985, 1.0, vnoise(vec2(q.x * 0.02 + q.y * 0.2, q.y * 0.004) * 6.0)); v = 0.5 + l * 0.5 + (fbm(q * 0.08) - 0.5) * 0.15; }
  vec3 c = s.rgb / s.a;
  o = vec4(mix(c, clamp(blend(c, vec3(v), uMode), 0.0, 1.0), uOp) * s.a, s.a);
}`,H=p+`uniform sampler2D uB1, uB2, uB3; uniform vec3 uCol; uniform float uInt, uTube, uFlick, uEdge;
void main() {
  vec4 s = texture(uSrc, vUv);
  float fl = 1.0;
  if (uFlick > 0.0) { float tt = floor(uT * 14.0); fl = 1.0 - step(1.0 - uFlick * 0.35, hash12(vec2(tt, 3.7))) * 0.55; }
  float g = (texture(uB1, vUv).a * 0.9 + texture(uB2, vUv).a * 0.65 + texture(uB3, vUv).a * 0.45) * uInt * 1.35 * fl;
  g = clamp(g, 0.0, 1.0);
  vec4 glow = vec4(uCol * g, g);
  float A = s.a;
  float e = 1.0 - smoothstep(0.0, uEdge, -sd(vUv));
  vec3 core = mix(uCol, vec3(1.0), uTube * fl);
  vec3 fill = mix(core, uCol, e * 0.8);
  vec4 res = over(vec4(fill * A, A), glow);
  o = mix(s, res, uAmt);
}`,I=p+`uniform int uCount; uniform vec2 uOff; uniform float uUse, uFade; uniform vec3 uCol;
void main() {
  vec4 acc = vec4(0.0);
  for (int i = 10; i >= 1; i--) {
    if (i > uCount) continue;
    vec4 e = texture(uOrig, vUv - uOff * float(i));
    float k = 1.0 - uFade * float(i) / float(uCount + 1);
    vec3 col = uUse > 0.5 ? uCol : (e.a > 0.0 ? e.rgb / e.a : vec3(0.0));
    float a = e.a * k;
    acc = over(vec4(col * a, a), acc);
  }
  vec4 s = texture(uSrc, vUv);
  o = mix(s, over(s, acc), uAmt);
}`,J=p+`uniform float uW;
void main() {
  vec4 s = texture(uSrc, vUv);
  float d = sd(vUv);
  float band = clamp(d + uW + 0.5, 0.0, 1.0) * clamp(0.5 - d, 0.0, 1.0);
  vec3 c = s.a > 0.0 ? s.rgb / s.a : vec3(0.0);
  o = mix(s, vec4(c * band * s.a, band * s.a), uAmt);
}`,K=p+`uniform float uW; uniform vec2 uOff; uniform vec3 uCol;
void main() {
  vec4 s = texture(uSrc, vUv);
  float d = sd(vUv);
  float band = clamp(d + uW + 0.5, 0.0, 1.0) * clamp(0.5 - d, 0.0, 1.0) * s.a;
  vec3 c = s.a > 0.0 ? s.rgb / s.a : vec3(0.0);
  float a2 = texture(uOrig, vUv - uOff).a;
  o = mix(s, over(vec4(c * band, band), vec4(uCol * a2, a2)), uAmt);
}`,L=p+`uniform vec2 uDir; uniform vec3 uCol; uniform float uOp, uFade;
void main() {
  float acc = 0.0;
  for (int k = 1; k <= 128; k++) {
    float f = float(k) / 128.0;
    acc = max(acc, texture(uOrig, vUv - uDir * f).a * (1.0 - uFade * f));
  }
  float a = acc * uOp;
  vec4 s = texture(uSrc, vUv);
  o = mix(s, over(s, vec4(uCol * a, a)), uAmt);
}`,M=p+`uniform vec2 uDir; uniform vec3 uCol, uC2, uC3, uC4; uniform float uShade, uBands;
void main() {
  // la copia pi\xf9 vicina che copre davvero il pixel: fermarsi al primo bordo
  // sfumato (alfa bassa) dava un volume pallido e a righe
  float best = 0.0, bf = 0.0;
  for (int k = 1; k <= 96; k++) {
    float f = float(k) / 96.0;
    float a = texture(uOrig, vUv - uDir * f).a;
    if (a > best + 0.01) { best = a; bf = f; }
    if (best > 0.97) break;
  }
  vec3 col = uCol * (1.0 - uShade * 0.55 * bf) + vec3(0.06) * (1.0 - bf);
  if (uBands > 0.5) {
    // strisce di colore lungo il volume, con un filo scuro tra una fascia e l'altra
    float b = bf * uBands; int bi = int(floor(b)) % 4;
    vec3 bc = bi == 0 ? uCol : bi == 1 ? uC2 : bi == 2 ? uC3 : uC4;
    float edge = smoothstep(0.0, 0.08, fract(b)) * smoothstep(1.0, 0.92, fract(b));
    col = bc * mix(0.25, 1.0, edge) * (1.0 - uShade * 0.25 * bf);
  }
  vec4 lay = vec4(col * best, best);
  vec4 s = texture(uSrc, vUv);
  o = mix(s, over(s, lay), uAmt);
}`,N=p+`uniform float uPow, uSplit, uSlices, uNoise;
void main() {
  float t = floor(uT * 12.0) + 1.0;
  float row = floor(vUv.y * uSlices + hash12(vec2(t, 3.0)) * 2.0);
  float r1 = hash12(vec2(row, t));
  float shift = r1 > 1.0 - uPow * 0.6 ? (hash12(vec2(t, row * 1.7)) - 0.5) * uPow * 0.12 : 0.0;
  vec2 uv = vUv + vec2(shift, 0.0);
  vec2 blk = floor(vUv * vec2(6.0, uSlices * 0.5));
  if (hash12(blk + t) > 1.0 - uPow * 0.15) uv.x += (hash12(blk * 3.1 + t) - 0.5) * 0.08 * uPow;
  float sp = uSplit * 0.025;
  vec4 r = texture(uSrc, uv + vec2(sp, 0.0)), g = texture(uSrc, uv), b = texture(uSrc, uv - vec2(sp * 0.7, sp * 0.25));
  vec4 res = vec4(r.r, g.g, b.b, max(g.a, max(r.a, b.a)));
  vec2 cell = floor(gl_FragCoord.xy / (3.0 * uZ));
  if (hash12(cell + t * 1.3) < uNoise * 0.05) res.rgb = vec3(hash12(cell * 2.1 + t)) * res.a;
  res.rgb *= 1.0 - 0.14 * uPow * step(0.5, fract(gl_FragCoord.y / (2.0 * uZ)));
  o = mix(texture(uSrc, vUv), res, uAmt);
}`,O=c+`uniform sampler2D uSrc; uniform float uTh;
void main() { vec4 s = texture(uSrc, vUv); vec3 c = s.a > 0.0 ? s.rgb / s.a : vec3(0.0); float m = smoothstep(uTh, uTh + 0.25, luma(c)) * s.a; o = vec4(c * m, m); }`,P=p+`uniform sampler2D uB1, uB2; uniform float uInt, uWarm;
void main() {
  vec4 s = texture(uSrc, vUv);
  vec4 b = (texture(uB1, vUv) * 0.6 + texture(uB2, vUv) * 0.8) * uInt * 1.6;
  vec3 tint = mix(vec3(1.0), uWarm > 0.0 ? vec3(1.0, 0.82, 0.58) : vec3(0.62, 0.8, 1.0), abs(uWarm));
  vec4 res = vec4(min(s.rgb + b.rgb * tint, 1.0), clamp(max(s.a, b.a * 0.9), 0.0, 1.0));
  o = mix(s, res, uAmt);
}`,Q=p+`uniform vec3 uC1, uC2; uniform float uPos, uSize, uSpeed;
void main() {
  vec4 s = texture(uSrc, vUv); if (s.a <= 0.0) { o = s; return; }
  float t = uT * 0.15 * (uSpeed > 0.0 ? 1.0 : 0.0);
  vec2 asp = vec2(uRes.x / uRes.y, 1.0);
  vec2 p1 = vec2(uPos + 0.12 * sin(t), 0.15 + 0.1 * cos(t * 1.3));
  vec2 p2 = vec2(1.0 - uPos * 0.6, 0.85 + 0.08 * sin(t * 0.7));
  float r = uSize * 0.9;
  float l1 = exp(-pow(length((vUv - p1) * asp) / r, 2.0) * 2.2);
  float l2 = exp(-pow(length((vUv - p2) * asp) / (r * 0.8), 2.0) * 2.6);
  vec3 light = uC1 * l1 + uC2 * l2 * 0.8;
  vec3 c = s.rgb / s.a;
  o = mix(s, vec4(blend(c, clamp(light, 0.0, 1.0), 2.0) * s.a, s.a), uAmt);
}`,R=p+`uniform float uMode, uShape, uSize, uAng, uPaperOn; uniform vec3 uInk, uPaper;
vec4 cellSample(vec2 pp, float ang, float cell, out vec2 f) {
  mat2 R = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)), Rt = mat2(cos(ang), sin(ang), -sin(ang), cos(ang));
  vec2 p = R * pp; vec2 cc = (floor(p / cell) + 0.5) * cell; f = p - cc;
  return texture(uSrc, clamp((Rt * cc) / uRes, 0.0, 1.0));
}
float dotCov(vec2 f, float cell, float v) {
  float aa = 1.0 / cell; v = clamp(v, 0.0, 1.0);
  if (uShape < 0.5) return smoothstep(sqrt(v) * 0.72 + aa, sqrt(v) * 0.72 - aa, length(f) / cell);
  if (uShape < 1.5) return smoothstep(sqrt(v) * 0.5 + aa, sqrt(v) * 0.5 - aa, max(abs(f.x), abs(f.y)) / cell);
  return smoothstep(v * 0.5 + aa, v * 0.5 - aa, abs(f.y) / cell);
}
void main() {
  vec4 s = texture(uSrc, vUv);
  vec2 pp = vUv * uRes;
  float cell = max(uSize * uZ, 2.0);
  vec4 res;
  if (uMode > 1.5) {
    vec2 f; vec4 sc; vec3 cc; float kk;
    vec3 col = uPaperOn > 0.5 ? uPaper : vec3(1.0);
    float cov = 0.0;
    // quadricromia: quattro retini ad angoli diversi, inchiostri sottrattivi
    sc = cellSample(pp, radians(15.0), cell, f); cc = sc.a > 0.0 ? sc.rgb / sc.a : vec3(1.0); kk = 1.0 - max(cc.r, max(cc.g, cc.b));
    float cC = dotCov(f, cell, (1.0 - cc.r - kk) / max(1.0 - kk, 1e-3) * sc.a);
    sc = cellSample(pp, radians(75.0), cell, f); cc = sc.a > 0.0 ? sc.rgb / sc.a : vec3(1.0); kk = 1.0 - max(cc.r, max(cc.g, cc.b));
    float cM = dotCov(f, cell, (1.0 - cc.g - kk) / max(1.0 - kk, 1e-3) * sc.a);
    sc = cellSample(pp, radians(0.0), cell, f); cc = sc.a > 0.0 ? sc.rgb / sc.a : vec3(1.0); kk = 1.0 - max(cc.r, max(cc.g, cc.b));
    float cY = dotCov(f, cell, (1.0 - cc.b - kk) / max(1.0 - kk, 1e-3) * sc.a);
    sc = cellSample(pp, radians(45.0), cell, f); cc = sc.a > 0.0 ? sc.rgb / sc.a : vec3(1.0);
    float cK = dotCov(f, cell, (1.0 - max(cc.r, max(cc.g, cc.b))) * sc.a);
    col *= mix(vec3(1.0), vec3(0.0, 0.68, 0.94), cC) * mix(vec3(1.0), vec3(0.93, 0.0, 0.55), cM) * mix(vec3(1.0), vec3(1.0, 0.95, 0.0), cY) * mix(vec3(1.0), vec3(0.12), cK);
    cov = max(max(cC, cM), max(cY, cK));
    float a = uPaperOn > 0.5 ? s.a : cov * s.a;
    res = vec4(col * a, a);
  } else {
    vec2 f; vec4 sc = cellSample(pp, uAng, cell, f);
    vec3 cc = sc.a > 0.0 ? sc.rgb / sc.a : vec3(1.0);
    float v = uMode < 0.5 ? (1.0 - luma(cc)) : clamp(1.15 - luma(cc) * 0.85, 0.0, 1.0);
    float cov = dotCov(f, cell, v * sc.a);
    vec3 ink = uMode < 0.5 ? uInk : cc;
    if (uPaperOn > 0.5) res = vec4(mix(uPaper, ink, cov) * s.a, s.a);
    else { float a = cov * max(s.a, sc.a); res = vec4(ink * a, a); }
  }
  o = mix(s, res, uAmt);
}`,S=p+`uniform vec3 uInk1, uInk2, uPaper; uniform float uScreen, uSize, uReg1, uReg2, uLoad, uWear;
float sep(vec3 c, vec3 ink) { vec3 k = 1.0 - ink; return clamp(dot(1.0 - c, k) / max(dot(k, k), 1e-3), 0.0, 1.0); }
float b2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float b4(vec2 a) { return b2(0.5 * a) * 0.25 + b2(a); }
float b8(vec2 a) { return b4(0.5 * a) * 0.25 + b2(a); }
float screenT(vec2 p, float ang) {
  if (uScreen < 0.5) {
    // trama della matrice Riso: ordinata ma "sporcata" da macchie morbide, mai rumore pixel per pixel
    vec2 c = floor(p / max(uSize * uZ, 1.0));
    return clamp(b8(c) * 0.6 + vnoise(c * 0.37) * 0.25 + hash12(c) * 0.15, 0.0, 1.0);
  }
  mat2 R = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  float cell = max(uSize * uZ * 2.5, 2.0);
  vec2 q = R * p; vec2 f = fract(q / cell) - 0.5;
  return clamp(length(f) * 1.41, 0.0, 1.0);
}
void main() {
  vec4 s = texture(uSrc, vUv);
  vec2 p = vUv * uRes;
  vec2 o1 = vec2(-0.7, 0.45) * uReg1 * uZ / uRes, o2 = vec2(0.6, -0.5) * uReg2 * uZ / uRes;
  vec4 s1 = texture(uSrc, vUv - o1), s2 = texture(uSrc, vUv - o2);
  vec3 c1 = s1.a > 0.0 ? s1.rgb / s1.a : vec3(1.0), c2 = s2.a > 0.0 ? s2.rgb / s2.a : vec3(1.0);
  float v1 = pow(sep(c1, uInk1), 1.35) * s1.a * 0.92, v2 = pow(sep(c2, uInk2), 1.35) * s2.a * 0.92;
  // inchiostro steso in modo irregolare + carta che non lo prende tutto
  float wear = mix(1.0, 0.55 + 0.45 * fbm(p / (60.0 * uZ)), uWear) * mix(1.0, 0.8 + 0.2 * hash12(floor(p / max(uZ, 0.5))), uWear);
  float t1 = screenT(p, radians(15.0)), t2 = screenT(p + 31.7, radians(75.0));
  float k1 = smoothstep(t1 - 0.06, t1 + 0.06, v1 * uLoad * 1.15 * wear) * 0.94;
  float k2 = smoothstep(t2 - 0.06, t2 + 0.06, v2 * uLoad * 1.15 * wear) * 0.94;
  vec3 col = uPaper * mix(vec3(1.0), uInk1, k1) * mix(vec3(1.0), uInk2, k2);
  col *= 1.0 - (fbm(p / (9.0 * uZ)) - 0.5) * 0.06;
  float a = max(s.a, max(s1.a, s2.a));
  o = mix(s, vec4(col * a, a), uAmt);
}`,T=p+`uniform vec3 uDark, uLight; uniform float uPattern, uSize, uCon, uFour;
float b2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float b4(vec2 a) { return b2(0.5 * a) * 0.25 + b2(a); }
float b8(vec2 a) { return b4(0.5 * a) * 0.25 + b2(a); }
void main() {
  vec4 s = texture(uSrc, vUv);
  float cs = max(uSize * uZ, 1.0);
  vec2 cell = floor(gl_FragCoord.xy / cs);
  vec2 uv = (cell + 0.5) * cs / uRes;
  vec4 sc = texture(uSrc, vec2(uv.x, uv.y));
  vec3 c = sc.a > 0.0 ? sc.rgb / sc.a : vec3(1.0);
  float L = clamp((luma(c) - 0.5) * (1.0 + uCon) + 0.5, 0.0, 1.0);
  float th = uPattern < 0.5 ? b4(cell) : uPattern < 1.5 ? b8(cell) : hash12(cell);
  vec3 col;
  if (uFour > 0.5) { float q = L * 3.0, base = floor(q); float lv = min(base + step(th, q - base), 3.0); col = mix(uDark, uLight, lv / 3.0); }
  else col = step(th, L) > 0.5 ? uLight : uDark;
  float a = step(0.5, sc.a);
  o = mix(s, vec4(col * a, a), uAmt);
}`,U=p+`uniform vec3 uC1, uC2, uC3; uniform float uTh, uRough, uOffset;
void main() {
  vec4 s = texture(uSrc, vUv);
  vec2 p = vUv * uRes;
  float n = (fbm(p / (7.0 * uZ)) - 0.5) * uRough * 0.35;
  vec2 off = vec2(0.8, -0.5) * uOffset * uZ / uRes;
  vec4 sa = texture(uSrc, vUv - off), sb = texture(uSrc, vUv + off);
  float La = sa.a > 0.0 ? luma(sa.rgb / sa.a) : 1.0, Lb = sb.a > 0.0 ? luma(sb.rgb / sb.a) : 1.0;
  vec3 col = uC3;
  if (Lb < uTh + 0.18 + n && sb.a > 0.5) col = mix(col, uC2, 0.97);
  if (La < uTh - 0.18 + n && sa.a > 0.5) col = col * 0.25 + uC1 * 0.75;
  col *= 1.0 - (hash12(floor(p / max(uZ, 0.5))) - 0.5) * 0.05;
  float a = max(s.a, max(sa.a, sb.a) * 0.98);
  o = mix(s, vec4(col * a, a), uAmt);
}`,V=p+`uniform vec3 uC1, uC2, uC3; uniform float uThree, uCon;
void main() {
  vec4 s = texture(uSrc, vUv); if (s.a <= 0.0) { o = s; return; }
  vec3 c = s.rgb / s.a;
  float t = clamp((luma(c) - 0.5) * (1.0 + uCon) + 0.5, 0.0, 1.0);
  t = smoothstep(0.0, 1.0, t) * 0.6 + t * 0.4;
  vec3 g = uThree > 0.5 ? (t < 0.5 ? mix(uC1, uC2, t * 2.0) : mix(uC2, uC3, t * 2.0 - 1.0)) : mix(uC1, uC2, t);
  o = mix(s, vec4(g * s.a, s.a), uAmt);
}`,W=p+`uniform float uLevels, uDither, uSat;
float b2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float b4(vec2 a) { return b2(0.5 * a) * 0.25 + b2(a); }
void main() {
  vec4 s = texture(uSrc, vUv); if (s.a <= 0.0) { o = s; return; }
  vec3 c = s.rgb / s.a;
  c = mix(vec3(luma(c)), c, 1.0 + uSat);
  float d = uDither > 0.5 ? (b4(gl_FragCoord.xy / max(uZ, 1.0)) - 0.5) / (uLevels - 1.0) : 0.0;
  vec3 p = floor(clamp(c + d, 0.0, 1.0) * (uLevels - 1.0) + 0.5) / (uLevels - 1.0);
  o = mix(s, vec4(p * s.a, s.a), uAmt);
}`,X=p+`uniform sampler2D uB; uniform float uPos, uWidth, uFeather, uAng;
void main() {
  vec2 n = vec2(-sin(uAng), cos(uAng));
  float d = abs(dot(vUv - vec2(0.5, uPos), n));
  float m = smoothstep(uWidth * 0.5, uWidth * 0.5 + uFeather, d);
  o = mix(texture(uSrc, vUv), mix(texture(uSrc, vUv), texture(uB, vUv), m), uAmt);
}`,Y=p+`uniform vec2 uDir;
void main() {
  vec4 acc = vec4(0.0);
  for (int i = 0; i < 40; i++) acc += texture(uSrc, vUv + uDir * (float(i) / 39.0 - 0.5));
  o = mix(texture(uSrc, vUv), acc / 40.0, uAmt);
}`,Z=p+`uniform float uK; uniform vec2 uC;
void main() {
  vec4 acc = vec4(0.0);
  for (int i = 0; i < 40; i++) acc += texture(uSrc, uC + (vUv - uC) * (1.0 - uK * 0.45 * float(i) / 39.0));
  o = mix(texture(uSrc, vUv), acc / 40.0, uAmt);
}`,$=p+`uniform float uAmp, uLen, uAng, uSpeed;
void main() {
  vec2 pp = vUv * uRes;
  vec2 dir = vec2(cos(uAng), sin(uAng)), perp = vec2(-dir.y, dir.x);
  float ph = dot(pp, dir) / (uLen * uZ) * 6.2832 + uT * 3.0 * step(0.001, uSpeed);
  vec2 uv = vUv + perp * sin(ph) * uAmp * uZ / uRes;
  o = mix(texture(uSrc, vUv), texture(uSrc, uv), uAmt);
}`,_=p+`uniform float uAmp, uLen, uSpeed;
void main() {
  vec2 pp = vUv * uRes, c = 0.5 * uRes;
  float r = length(pp - c);
  float d = sin(r / (uLen * uZ) * 6.2832 - uT * 3.0 * step(0.001, uSpeed)) * uAmp * uZ * smoothstep(0.0, 30.0 * uZ, r);
  vec2 uv = vUv + normalize(pp - c + 1e-4) * d / uRes;
  o = mix(texture(uSrc, vUv), texture(uSrc, uv), uAmt);
}`,aa=p+`uniform float uAng, uR;
void main() {
  vec2 asp = vec2(uRes.x / uRes.y, 1.0);
  vec2 p = (vUv - 0.5) * asp;
  float R = uR * 0.5 * min(asp.x, 1.0) * 2.0;
  float r = length(p);
  vec2 q = p;
  if (r < R) { float a = uAng * pow(1.0 - r / R, 2.0); q = mat2(cos(a), -sin(a), sin(a), cos(a)) * p; }
  o = mix(texture(uSrc, vUv), texture(uSrc, q / asp + 0.5), uAmt);
}`,ab=p+`uniform float uK, uR;
void main() {
  vec2 asp = vec2(uRes.x / uRes.y, 1.0);
  vec2 p = (vUv - 0.5) * asp;
  float R = uR * 0.5 * max(asp.x, 1.0);
  float r = length(p);
  vec2 q = p;
  if (r < R && r > 0.0) { float e = uK >= 0.0 ? 1.0 + uK : 1.0 / (1.0 - uK); q = normalize(p) * R * pow(r / R, e); }
  o = mix(texture(uSrc, vUv), texture(uSrc, q / asp + 0.5), uAmt);
}`,ac=p+`uniform float uShape, uSize, uGap;
void main() {
  float cs = max(uSize * uZ, 1.0);
  vec2 pp = vUv * uRes;
  vec2 center; float edge;
  if (uShape < 0.5) {
    vec2 cell = floor(pp / cs); center = (cell + 0.5) * cs;
    vec2 f = abs(pp - center) / cs; edge = max(f.x, f.y) * 2.0;
  } else {
    vec2 r = vec2(1.0, 1.732) * cs;
    vec2 a = mod(pp, r) - r * 0.5, b = mod(pp - r * 0.5, r) - r * 0.5;
    vec2 g = dot(a, a) < dot(b, b) ? a : b;
    center = pp - g;
    vec2 q = abs(g) / cs; edge = max(q.x * 0.866 + q.y * 0.5, q.y) * 2.0 / 0.866;
  }
  vec4 c = texture(uSrc, center / uRes);
  float keep = 1.0 - smoothstep(1.0 - uGap - 1.0 / cs, 1.0 - uGap, edge);
  if (uGap <= 0.0) keep = 1.0;
  o = mix(texture(uSrc, vUv), c * keep, uAmt);
}`,ad=p+`uniform float uPx, uDist, uRadial;
void main() {
  vec2 d = vUv - 0.5;
  vec2 uv = 0.5 + d * (1.0 + uDist * dot(d, d) * 1.5);
  vec2 dir = uRadial > 0.5 ? (length(d) > 0.0 ? normalize(d) * (0.35 + length(d) * 1.3) : vec2(0.0)) : vec2(1.0, 0.0);
  vec2 off = dir * uPx * uZ / uRes;
  vec4 r = texture(uSrc, uv + off), g = texture(uSrc, uv), b = texture(uSrc, uv - off);
  o = mix(texture(uSrc, vUv), vec4(r.r, g.g, b.b, max(g.a, max(r.a, b.a))), uAmt);
}`,ae=p+`uniform float uPow, uBleed, uLines;
vec3 yiq(vec3 c) { return mat3(0.299, 0.596, 0.211, 0.587, -0.274, -0.523, 0.114, -0.322, 0.312) * c; }
vec3 rgbq(vec3 c) { return mat3(1.0, 1.0, 1.0, 0.956, -0.272, -1.106, 0.621, -0.647, 1.703) * c; }
void main() {
  vec2 uv = vUv;
  float line = floor(gl_FragCoord.y / max(uZ, 0.5));
  float tt = floor(uT * 24.0);
  uv.x += (hash12(vec2(line, tt)) - 0.5) * 0.004 * uPow;
  float bd = abs(fract(uv.y - uT * 0.11 - 0.3) - 0.5);
  float band = 1.0 - smoothstep(0.0, 0.035, bd);
  uv.x += band * 0.012 * uPow * sin(uv.y * 160.0 + uT * 15.0);
  vec4 s = texture(uSrc, uv);
  vec3 Y = yiq(s.a > 0.0 ? s.rgb / s.a : vec3(0.0));
  // il colore (I, Q) sbava in orizzontale molto pi\xf9 della luminanza
  vec2 iq = vec2(0.0); float ws = 0.0;
  for (int i = -8; i <= 8; i++) {
    vec4 t = texture(uSrc, uv + vec2(float(i) * uBleed * 0.0035, 0.0));
    vec3 q = yiq(t.a > 0.0 ? t.rgb / t.a : vec3(0.0));
    float w = exp(-float(i * i) / 18.0) * t.a; iq += q.yz * w; ws += w;
  }
  if (ws > 0.0) Y.yz = iq / ws * 0.85;
  vec3 c = rgbq(Y);
  c *= 1.0 - uLines * 0.25 * (0.5 + 0.5 * sin(gl_FragCoord.y / max(uZ, 0.5) * 1.6));
  c += (hash12(vec2(line * 0.37, tt)) - 0.5) * 0.12 * uPow;
  c = mix(c, vec3(luma(c)), 0.12 * uPow);
  float a = s.a;
  o = mix(texture(uSrc, vUv), vec4(clamp(c, 0.0, 1.0) * a, a), uAmt);
}`,af=p+`uniform sampler2D uB; uniform float uScan, uMask, uCurve, uGlow, uFlick;
void main() {
  vec2 d = vUv - 0.5;
  vec2 uv = 0.5 + d * (1.0 + uCurve * 0.35 * dot(d, d) * 4.0);
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) { o = mix(texture(uSrc, vUv), vec4(0.0), uAmt); return; }
  vec4 s = texture(uSrc, uv);
  vec3 c = s.a > 0.0 ? s.rgb / s.a : vec3(0.0);
  vec4 b = texture(uB, uv); vec3 bc = b.a > 0.0 ? b.rgb / b.a : vec3(0.0);
  c = blend(c, bc * uGlow, 2.0);
  float y = gl_FragCoord.y / max(uZ * 1.5, 0.5);
  c *= 1.0 - uScan * 0.45 * (0.5 - 0.5 * cos(y * 6.2832));
  float m = mod(floor(gl_FragCoord.x / max(uZ, 0.5)), 3.0);
  vec3 mask = m < 1.0 ? vec3(1.0, 0.7, 0.7) : m < 2.0 ? vec3(0.7, 1.0, 0.7) : vec3(0.7, 0.7, 1.0);
  c *= mix(vec3(1.0), mask * 1.15, uMask);
  c *= 1.0 - uFlick * 0.08 * hash12(vec2(floor(uT * 30.0), 1.0));
  float v = smoothstep(0.75, 0.35, length(d * vec2(1.0, 1.1)) * (0.6 + uCurve));
  c *= mix(1.0, v, uCurve);
  o = mix(texture(uSrc, vUv), vec4(clamp(c, 0.0, 1.0) * s.a, s.a), uAmt);
}`,ag=c+`
uniform sampler2D uSrc; uniform sampler2D uS3;
uniform float uDepth, uBevel, uRx, uRy, uPersp, uMat, uShape, uUseCol, uEnv, uLightA, uRough, uZ;
uniform vec3 uCol;
float sd2(vec2 q) {
  vec2 uv = q / uRes + 0.5;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) { vec2 e = max(abs(q) - uRes * 0.5, 0.0); return length(e) + 40.0; }
  return texture(uS3, uv).r;
}
float map(vec3 p) {
  float s = sd2(p.xy), hd = uDepth * 0.5;
  if (uShape < 0.5) {
    float b = min(uBevel, hd * 0.95);
    vec2 w = vec2(s + b, abs(p.z) - hd + b);
    return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - b;
  }
  // gonfiato: il profilo sale come un cuscino dal bordo verso l'interno
  float R = max(uBevel * 2.5, 2.0);
  float t = clamp(-s / R, 0.0, 1.0);
  float h = hd * sqrt(t * (2.0 - t));
  return max(s, (abs(p.z) - h) * 0.55);
}
vec3 nrm(vec3 p) {
  vec2 e = vec2(1.0, -1.0) * 1.4;
  return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
}
mat3 rotX(float a) { return mat3(1.0, 0.0, 0.0, 0.0, cos(a), sin(a), 0.0, -sin(a), cos(a)); }
mat3 rotY(float a) { return mat3(cos(a), 0.0, -sin(a), 0.0, 1.0, 0.0, sin(a), 0.0, cos(a)); }
float box(vec3 d, vec3 c, float k) { return exp(-k * max(0.0, 1.0 - dot(d, normalize(c)))); }
// ambienti: lo spazio vista ha y verso il basso e la camera guarda +z (i riflessi frontali tornano verso -z)
vec3 env(vec3 d) {
  float up = -d.y;
  if (uEnv < 0.5) {            // studio fotografico: fondale chiaro, due softbox, pavimento grigio
    vec3 c = mix(vec3(0.16, 0.16, 0.17), vec3(0.92), smoothstep(-0.25, 0.4, up));
    c *= 1.0 - 0.55 * smoothstep(0.06, 0.0, abs(up + 0.02));
    c += vec3(1.0) * box(d, vec3(-0.55, -0.55, -0.62), 40.0) * 2.0;
    c += vec3(0.95, 0.97, 1.0) * box(d, vec3(0.7, -0.25, -0.65), 26.0) * 1.2;
    return c;
  }
  if (uEnv < 1.5) {            // tramonto
    vec3 sky = mix(vec3(1.0, 0.55, 0.25), vec3(0.42, 0.18, 0.52), smoothstep(0.0, 0.9, up));
    vec3 ground = mix(vec3(0.16, 0.06, 0.12), vec3(0.6, 0.25, 0.2), smoothstep(-0.6, 0.0, up));
    vec3 c = up > 0.0 ? sky : ground;
    c += vec3(1.0, 0.85, 0.55) * box(d, vec3(0.2, -0.12, -0.97), 60.0) * 2.5;
    return c;
  }
  if (uEnv < 2.5) {            // notte al neon: fasce magenta e ciano
    vec3 c = mix(vec3(0.05, 0.02, 0.12), vec3(0.35, 0.08, 0.4), smoothstep(-0.2, 0.6, up));
    c += vec3(1.0, 0.15, 0.7) * box(d, vec3(-0.8, -0.3, -0.5), 30.0) * 1.8;
    c += vec3(0.1, 0.9, 1.0) * box(d, vec3(0.8, -0.2, -0.55), 30.0) * 1.6;
    c += vec3(0.5, 0.3, 1.0) * smoothstep(0.03, 0.0, abs(up - 0.25)) * 0.8;
    return c;
  }
  // cielo e terra con orizzonte netto: il cromo classico da copertina anni '80
  vec3 c = mix(vec3(1.0), vec3(0.16, 0.38, 0.86), smoothstep(0.0, 0.8, up));
  if (up < 0.0) c = mix(vec3(0.16, 0.11, 0.08), vec3(0.93, 0.84, 0.72), smoothstep(-0.03, -0.75, up));
  c *= 1.0 - 0.8 * smoothstep(0.035, 0.0, abs(up));          // linea d'orizzonte scura e netta
  c += vec3(1.0, 0.97, 0.9) * box(d, vec3(-0.4, -0.8, -0.45), 80.0) * 3.0;
  return c;
}
vec4 albedo(vec2 q) {
  // sui fianchi si prende il colore del bordo pi\xf9 vicino
  float s = sd2(q);
  if (s > -1.0) {
    vec2 g = vec2(sd2(q + vec2(1.0, 0.0)) - sd2(q - vec2(1.0, 0.0)), sd2(q + vec2(0.0, 1.0)) - sd2(q - vec2(0.0, 1.0)));
    q -= normalize(g + 1e-5) * (s + 1.5);
  }
  vec4 c = texture(uSrc, q / uRes + 0.5);
  return c.a > 0.0 ? vec4(c.rgb / c.a, 1.0) : vec4(0.5, 0.5, 0.5, 1.0);
}
vec4 shade(vec3 p, vec3 rd, mat3 R) {
  vec3 n = R * nrm(p);
  vec3 v = -(R * rd);
  vec3 alb = uUseCol > 0.5 ? uCol : albedo(p.xy).rgb;
  vec3 L = normalize(vec3(cos(uLightA) * 0.65, -0.75, -0.6 + sin(uLightA) * 0.2));
  float dif = max(dot(n, L), 0.0);
  float shin = mix(220.0, 18.0, uRough);
  float spe = pow(max(dot(n, normalize(L + v)), 0.0), shin);
  float fr = 0.04 + 0.96 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
  vec3 r = reflect(-v, n);
  float front = smoothstep(0.55, 0.9, abs(n.z));
  // sulle facce frontali il riflesso scorre lungo l'altezza della lettera: cielo sopra, orizzonte netto, terra sotto
  r.y = mix(r.y, (p.y / (uRes.y * 0.5)) * 1.9 - 0.08, front * 0.85);
  r = normalize(r);
  vec3 ev = env(r);
  vec3 c; float a = 1.0;
  if (uMat < 0.5) c = alb * (0.22 + 0.85 * dif) + spe * 0.9 + ev * fr * 0.55;                         // plastica lucida
  else if (uMat < 1.5) c = ev * mix(vec3(0.62), alb * 1.1, uUseCol * 0.35) + spe * 1.3;              // cromo
  else if (uMat < 2.5) { float l = luma(ev); c = mix(vec3(0.28, 0.14, 0.03), vec3(1.0, 0.86, 0.5), smoothstep(0.05, 0.85, l)) * (0.65 + 0.6 * l) + spe * vec3(1.0, 0.92, 0.65) * 1.2; } // oro: luce, non colore, del riflesso
  else if (uMat < 3.5) {                                                                            // vetro
    vec3 t = env(refract(-v, n, 0.66)) * mix(vec3(1.0), alb, 0.65);
    c = mix(t, ev, fr) + spe * 1.4; a = mix(0.6, 1.0, fr);
  }
  else if (uMat < 4.5) c = alb * (0.32 + 0.72 * dif) + spe * 0.12 + vec3(0.06) * pow(1.0 - max(dot(n, v), 0.0), 2.0); // ceramica opaca
  else if (uMat < 5.5) {                                                                            // olografico
    float h = fract(dot(n, vec3(0.35, 0.55, 0.25)) * 1.6 + fr * 0.8);
    c = mix(ev * 0.5, hsv2rgb(vec3(h, 0.5, 1.0)), 0.7) + spe;
  }
  else c = ev * alb * 1.35 + spe * mix(alb, vec3(1.0), 0.5);                                         // metallo colorato
  return vec4(clamp(c, 0.0, 1.0) * a, a);
}
void main() {
  vec2 q = gl_FragCoord.xy - uRes * 0.5;
  float D = max(uRes.x, uRes.y) * mix(7.0, 1.4, uPersp);
  vec3 ro = vec3(0.0, 0.0, -D), rd = normalize(vec3(q, D));
  mat3 R = rotY(uRy) * rotX(uRx);
  mat3 Ri = transpose(R);
  vec3 o2 = Ri * ro, d2 = Ri * rd;
  float hd = uDepth * 0.5 + 3.0;
  float t0 = 0.0, t1 = D * 2.5;
  if (abs(d2.z) > 1e-4) {
    float ta = (-hd - o2.z) / d2.z, tb = (hd - o2.z) / d2.z;
    t0 = max(min(ta, tb), 0.0); t1 = max(ta, tb);
  }
  float t = t0, md = 1e9, tm = t0;
  bool hit = false;
  for (int i = 0; i < 260; i++) {
    vec3 p = o2 + d2 * t;
    float d = map(p);
    if (d < md) { md = d; tm = t; }
    if (d < 0.15) { hit = true; break; }
    t += max(d * 0.7, 0.25);
    if (t > t1) break;
  }
  if (hit) { o = shade(o2 + d2 * t, d2, R); return; }
  // bordo antialias: il punto in cui il raggio \xe8 passato pi\xf9 vicino alla superficie
  float cov = clamp(0.6 - md, 0.0, 1.0);
  if (cov > 0.0) { vec4 c = shade(o2 + d2 * tm, d2, R); o = c * cov; return; }
  o = vec4(0.0);
}`,ah=c+`
uniform sampler2D uSrc; uniform float uMode, uScale, uWarp, uGrain, uT, uZ, uAmt, uMix;
uniform vec3 uC1, uC2, uC3, uC4;
vec3 pal(float t) { t = fract(t); return t < 0.333 ? mix(uC1, uC2, t * 3.0) : t < 0.666 ? mix(uC2, uC3, t * 3.0 - 1.0) : mix(uC3, uC4, t * 3.0 - 2.0); }
vec2 warp(vec2 p, float k) { return p + k * vec2(fbm(p + vec2(0.0, uT * 0.07)), fbm(p + vec2(5.2, 1.3) - uT * 0.05)); }
void main() {
  vec4 s = texture(uSrc, vUv);
  vec2 asp = vec2(uRes.x / uRes.y, 1.0);
  vec2 p = (vUv - 0.5) * asp / uScale;
  vec3 c;
  if (uMode < 0.5) {                       // gradiente mesh: quattro punti colore che fluttuano
    vec2 q = warp(p * 1.4, uWarp * 0.8);
    vec2 a = vec2(-0.45, -0.35) + 0.08 * sin(uT * 0.3), b = vec2(0.5, -0.3), cc = vec2(-0.35, 0.45), d = vec2(0.45, 0.4) + 0.08 * cos(uT * 0.25);
    float wa = 1.0 / pow(length(q - a) + 0.15, 2.4), wb = 1.0 / pow(length(q - b) + 0.15, 2.4), wc = 1.0 / pow(length(q - cc) + 0.15, 2.4), wd = 1.0 / pow(length(q - d) + 0.15, 2.4);
    c = (uC1 * wa + uC2 * wb + uC3 * wc + uC4 * wd) / (wa + wb + wc + wd);
  } else if (uMode < 1.5) {                // aurora: tende di luce ondulate su fondo scuro
    vec2 q = warp(p * vec2(1.0, 2.2), uWarp * 0.6);
    float b1 = exp(-pow((q.y + 0.25 * sin(q.x * 2.2 + uT * 0.2)) * 3.0, 2.0));
    float b2 = exp(-pow((q.y - 0.3 + 0.2 * sin(q.x * 1.7 - uT * 0.15)) * 3.5, 2.0));
    c = uC4 * 0.9 + uC1 * b1 * 1.1 + uC2 * b2 * 0.9 + uC3 * pow(max(b1, b2), 3.0) * 0.6;
  } else if (uMode < 2.5) {                // marmo liquido: domain warping a due livelli
    vec2 q = p * 2.0;
    vec2 w1 = vec2(fbm(q + uT * 0.05), fbm(q + vec2(5.2, 1.3)));
    vec2 w2 = vec2(fbm(q + 3.0 * uWarp * w1 + vec2(1.7, 9.2)), fbm(q + 3.0 * uWarp * w1 + vec2(8.3, 2.8) + uT * 0.04));
    c = pal(fbm(q + 3.5 * w2) * 1.3);
  } else if (uMode < 3.5) {                // grana sfumata: gradiente morbido + grana forte
    vec2 q = warp(p, uWarp * 0.5);
    float t = smoothstep(-0.7, 0.7, q.x * 0.7 + q.y * 0.9);
    c = mix(mix(uC1, uC2, t), mix(uC3, uC4, t), smoothstep(-0.6, 0.6, q.y - q.x * 0.3));
  } else if (uMode < 4.5) {                // linee topografiche
    float h = fbm(p * 1.6 + uT * 0.03) * 22.0 * (0.5 + uWarp);
    float l = abs(fract(h) - 0.5) / max(fwidth(h), 1e-4);
    float line = 1.0 - smoothstep(0.6, 1.6, l);
    c = mix(mix(uC4, uC3, smoothstep(0.0, 22.0, h)), uC1, line * 0.9);
  } else {                                 // bolle: metaball morbide
    float f = 0.0;
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      vec2 c0 = vec2(sin(fi * 1.7 + uT * 0.2 * (1.0 + fi * 0.1)), cos(fi * 2.3 + uT * 0.17)) * 0.55;
      f += (0.06 + 0.02 * sin(fi)) / dot(p - c0, p - c0);
    }
    float m = smoothstep(0.9, 1.1, f);
    c = mix(mix(uC4, uC3, smoothstep(0.0, 0.9, f)), mix(uC1, uC2, smoothstep(1.0, 3.0, f)), m);
  }
  vec2 g = floor(gl_FragCoord.xy / max(uZ, 0.5));
  c += (hash12(g + fract(uT) * 31.0) - 0.5) * uGrain * 0.35;
  vec3 base = s.a > 0.0 ? s.rgb / s.a : vec3(0.0);
  c = mix(c, blend(base, c, 4.0), uMix);
  o = mix(s, vec4(clamp(c, 0.0, 1.0) * s.a, s.a), uAmt);
}`,ai=c+`uniform sampler2D uA, uB; uniform float uK;
void main() { o = mix(texture(uA, vUv), texture(uB, vUv), uK); }`,aj=p+`uniform float uWear, uScale, uSpeck;
void main() {
  vec4 s = texture(uSrc, vUv);
  if (s.a <= 0.0) { o = s; return; }
  vec2 p = vUv * uRes / (uZ * uScale);
  float n = fbm(p * 0.018) * 0.55 + fbm(p * 0.085 + 7.0) * 0.3 + vnoise(p * 0.6) * 0.15;
  float d = -sd(vUv) / uZ;
  float edge = smoothstep(0.0, 7.0, d);
  float keep = smoothstep(uWear - 0.06, uWear + 0.06, n + edge * 0.22);
  float spk = step(1.0 - uSpeck * 0.12, hash12(floor(p * 0.55)));
  keep *= 1.0 - spk;
  o = mix(s, s * keep, uAmt);
}`,ak=p+`uniform vec3 uThread, uStitch; uniform float uUseColor, uDensity, uInset;
void main() {
  vec4 s = texture(uSrc, vUv);
  if (s.a <= 0.0) { o = s; return; }
  vec2 p = vUv * uRes / uZ;
  vec2 e = px();
  float d = -sd(vUv) / uZ;
  vec2 gr = vec2(sd(vUv + vec2(e.x, 0.0)) - sd(vUv - vec2(e.x, 0.0)), sd(vUv + vec2(0.0, e.y)) - sd(vUv - vec2(0.0, e.y)));
  vec2 tg = normalize(vec2(-gr.y, gr.x) + 1e-5);
  vec3 base = uUseColor > 0.5 ? uThread : s.rgb / s.a;
  float t = (p.x + p.y) * 0.7071;
  float fiber = 0.5 + 0.5 * sin(t * uDensity + vnoise(p * 0.12) * 4.0);
  float grain = vnoise(p * vec2(0.9, 0.25));
  vec3 col = base * (0.72 + 0.22 * fiber + 0.12 * grain);
  col *= 0.78 + 0.32 * smoothstep(0.0, 4.0, d);                 // il filo si arrotonda verso il bordo
  float band = 1.0 - smoothstep(0.7, 1.5, abs(d - uInset));
  float dash = smoothstep(0.35, 0.45, fract(dot(p, tg) / 6.0)) * (1.0 - smoothstep(0.85, 0.95, fract(dot(p, tg) / 6.0)));
  col = mix(col, uStitch, band * dash * 0.95);
  o = mix(s, vec4(col * s.a, s.a), uAmt);
}`,al=p+`uniform vec3 uA, uB; uniform float uCrinkle, uLight, uBevel;
float hgt(vec2 p) { return fbm(p * 0.03) * 0.6 + vnoise(p * 0.2) * 0.4 * uCrinkle; }
void main() {
  vec4 s = texture(uSrc, vUv);
  if (s.a <= 0.0) { o = s; return; }
  vec2 p = vUv * uRes / uZ;
  vec2 e = px();
  float h = hgt(p);
  vec2 g = vec2(hgt(p + vec2(1.0, 0.0)) - h, hgt(p + vec2(0.0, 1.0)) - h) * 26.0;
  float di = -sd(vUv) / uZ;
  vec2 sg = vec2(sd(vUv + vec2(e.x, 0.0)) - sd(vUv - vec2(e.x, 0.0)), sd(vUv + vec2(0.0, e.y)) - sd(vUv - vec2(0.0, e.y)));
  float bev = 1.0 - smoothstep(0.0, uBevel, di);
  vec3 n = normalize(vec3(-g + normalize(sg + 1e-5) * bev * 1.6, 1.0));
  vec3 L = normalize(vec3(cos(uLight), sin(uLight), 0.75));
  float dif = max(dot(n, L), 0.0);
  float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 28.0);
  float band = 0.5 + 0.5 * sin((p.x * 0.6 + p.y) * 0.012 + dif * 3.0);
  vec3 col = mix(uA, uB, clamp(dif * 0.75 + band * 0.35, 0.0, 1.0)) + spec * 0.85;
  o = mix(s, vec4(col * s.a, s.a), uAmt);
}`,am=p+`uniform sampler2D uMat, uNrm, uH, uHb; uniform float uHasMat, uMode, uDepth, uSize, uLight, uScale, uMicro, uScene;
uniform vec3 uInk, uFoilA, uFoilB, uTint;
// rilievo morbido: la forma sfocata, come la carta che si deforma sotto il clich\xe9
float hgt(vec2 uv) { float h = texture(uH, uv).a; return (uMode < 0.5 || uMode > 2.5) ? -h : h; }
void main() {
  vec4 s = texture(uSrc, vUv);
  vec2 p = vUv * uRes / uZ;
  vec2 tuv = p / (1024.0 * uScale);
  vec3 mat = uHasMat > 0.5 ? texture(uMat, tuv).rgb * uTint : uTint * 0.92;
  vec3 nm = uHasMat > 0.5 ? texture(uNrm, tuv).rgb * 2.0 - 1.0 : vec3(0.0, 0.0, 1.0);
  vec3 L = normalize(vec3(cos(uLight), -sin(uLight), 0.9));
  // luce di scena: pi\xf9 luce dal lato della lampada, caduta morbida verso i bordi
  vec2 q = vUv - 0.5;
  float scene = 1.0 + uScene * (dot(normalize(vec2(L.x, -L.y)), q) * 0.35 - dot(q, q) * 0.9);
  if (uMode > 3.5) {
    float micro = 1.0 + dot(nm.xy, L.xy) * uMicro * 0.35;
    o = mix(s, vec4(mat * micro * scene * s.a, s.a), uAmt); return;
  }
  // rilievo: normale dal campo d'altezza (lettera sfocata poco = spigolo netto)
  vec2 e = px() * max(1.0, uSize * uZ * 0.2);
  vec2 g = vec2(hgt(vUv + vec2(e.x, 0.0)) - hgt(vUv - vec2(e.x, 0.0)), hgt(vUv + vec2(0.0, e.y)) - hgt(vUv - vec2(0.0, e.y))) / (2.0 * max(1.0, uSize * uZ * 0.2));
  vec3 n = normalize(vec3(-g * uDepth * uSize * uZ * 1.5, 1.0));
  vec3 nmi = normalize(n + vec3(nm.xy * uMicro * 0.35, 0.0));
  float dif = dot(nmi, L) - L.z;
  float sgn = (uMode < 0.5 || uMode > 2.5) ? -1.0 : 1.0;
  // ombra portata stretta: il bordo della lettera fa ombra dentro (impresso) o fuori (rilievo)
  vec2 ldir = normalize(vec2(L.x, -L.y)) * px() * uSize * uZ * 0.45;
  float inside = texture(uOrig, vUv).a;
  float occl = texture(uH, vUv + ldir * sgn).a;
  float castSh = sgn < 0.0 ? clamp(inside - texture(uOrig, vUv - ldir).a, 0.0, 1.0) * inside
                           : clamp(occl - inside, 0.0, 1.0);
  float halo = texture(uHb, vUv).a;
  // faccia della lettera: il suo colore con la grana del materiale (niente toppe di texture)
  vec3 base = s.a > 0.0 ? s.rgb / s.a : uTint;
  float grain = uHasMat > 0.5 ? 0.9 + 0.2 * luma(texture(uMat, tuv).rgb) : 1.0;
  vec3 face = base * grain * (1.0 + dif * 0.85) * (1.0 - castSh * 0.45 * uDepth);
  if (uMode > 1.5 && uMode < 2.5) {
    float spec = pow(max(dot(reflect(-L, nmi), vec3(0.0, 0.0, 1.0)), 0.0), 26.0);
    float sweep = 0.5 + 0.5 * sin(p.x * 0.004 - p.y * 0.006 + nmi.x * 2.5);
    face = mix(uFoilA, uFoilB, clamp(0.3 + dif * 1.5 + sweep * 0.4, 0.0, 1.0)) * grain + spec * 0.7;
  } else if (uMode > 2.5) {
    float ink = (0.8 + 0.2 * vnoise(p * 0.35)) * smoothstep(0.15, 0.55, vnoise(p * 0.05) * 0.3 + 0.7);
    face = mix(face, uInk * (0.6 + 0.4 * grain) * (1.0 + dif * 0.5), ink);
  }
  face *= scene;
  // attorno: solo luce e ombra trasparenti, cos\xec il rilievo si posa su qualunque fondo
  float zone = clamp(halo * 2.2, 0.0, 1.0) * (1.0 - inside);
  float hiA = clamp(dif * 1.8, 0.0, 1.0) * 0.7 * uDepth * zone;
  float shA = clamp(-dif * 1.8, 0.0, 1.0) * 0.55 * uDepth * zone + castSh * 0.4 * uDepth * (1.0 - inside);
  vec4 around = vec4(vec3(hiA), clamp(hiA + shA, 0.0, 1.0));
  vec4 res = vec4(face * inside, inside) + around * (1.0 - inside);
  o = mix(s, res, uAmt);
}`,an=p+`uniform vec2 uDir; uniform float uFade, uWobble, uGlow, uSpectrum;
// distanza (in frazione della scia) dalla lettera pi\xf9 vicina risalendo controcorrente, con rifinitura
float reach(vec2 uv0, out vec4 hit) {
  float lo = 0.0, hi = -1.0;
  for (int k = 1; k <= 96; k++) {
    float f = float(k) / 96.0;
    if (texture(uOrig, uv0 - uDir * f).a > 0.5) { hi = f; lo = float(k - 1) / 96.0; break; }
  }
  if (hi < 0.0) { hit = vec4(0.0); return 1.0; }
  for (int i = 0; i < 6; i++) { float m = (lo + hi) * 0.5; if (texture(uOrig, uv0 - uDir * m).a > 0.5) hi = m; else lo = m; }
  hit = texture(uSrc, uv0 - uDir * (hi + 1.5 / 96.0));
  return hi;
}
void main() {
  vec4 s = texture(uSrc, vUv);
  vec2 p = vUv * uRes / uZ;
  vec2 perp = normalize(vec2(-uDir.y, uDir.x) + 1e-6);
  float wob = (vnoise(vec2(dot(p, perp) * 0.03, 5.0)) - 0.5) * uWobble;
  vec3 col = vec3(0.0); float a = 0.0;
  // tre campioni affiancati: la scia \xe8 morbida, non a righe
  for (int j = -1; j <= 1; j++) {
    vec2 uv = vUv + perp * px() * (float(j) * 1.5 + wob * 40.0);
    vec4 hit; float f = reach(uv, hit);
    // ogni filo di luce ha la sua lunghezza: scie sottili e irregolari, non colonne piene
    float lane = dot(p, perp);
    float lv = vnoise(vec2(lane * 0.11, 9.0)) * 0.65 + vnoise(vec2(lane * 0.45, 3.0)) * 0.35;
    float fe = f / mix(0.3, 1.0, lv);
    float w = hit.a * pow(max(1.0 - fe, 0.0), uFade) * (0.55 + 0.45 * vnoise(vec2(lane * 0.8, 17.0)));
    vec3 c = hit.a > 0.0 ? hit.rgb / hit.a : vec3(0.0);
    // dispersione: ogni colonna prende una tinta dello spettro che scorre lungo la scia
    float hue = fract(vnoise(vec2(dot(p, perp) * 0.018, 1.0)) * 1.4 + f * 0.35);
    c = mix(c, hsv2rgb(vec3(hue, 0.9, 1.0)), uSpectrum * smoothstep(0.0, 0.25, f));
    c = mix(c, vec3(1.0), uGlow * pow(1.0 - f, 8.0) * 0.7);
    col += c * w; a += w;
  }
  col /= 3.0; a /= 3.0;
  vec4 tr = vec4(col, a);
  o = mix(s, over(s, tr), uAmt);
}`,ao=p+`uniform vec2 uCenter; uniform float uLen, uInt, uMode; uniform vec3 uCol;
void main() {
  vec4 s = texture(uSrc, vUv);
  vec2 dir = uMode < 0.5 ? (vUv - uCenter) : vec2(sign(vUv.x - uCenter.x) * 0.5, 0.0);
  float acc = 0.0, w = 1.0, tot = 0.0;
  for (int k = 0; k < 64; k++) {
    float f = float(k) / 64.0;
    vec2 uv = vUv - dir * f * uLen;
    acc += texture(uOrig, uv).a * w; tot += w;
    w *= 0.965;
  }
  float r = acc / tot;
  float n = 0.7 + 0.3 * vnoise(vec2(atan(vUv.y - uCenter.y, vUv.x - uCenter.x) * 40.0, 1.0));
  // scie orizzontali: ogni riga ha la sua intensit\xe0, come luce che scorre
  float row = vnoise(vec2(3.0, vUv.y * uRes.y / uZ * 0.12)) * 0.6 + vnoise(vec2(9.0, vUv.y * uRes.y / uZ * 0.5)) * 0.4;
  float m = uMode < 0.5 ? n : pow(row, 2.2) * 2.4;
  float dd = max(sd(vUv) / uZ, 0.0);
  float i = clamp(r * uInt * m * 2.2, 0.0, 1.0) * exp(-dd / (uLen * (uMode < 0.5 ? 700.0 : 380.0)));
  vec3 col = mix(uCol, vec3(1.0), pow(i, 2.0) * 0.8);
  vec4 glow = vec4(col * i, i * 0.9);
  // i raggi stanno dietro; sopra, le lettere restano piene (con un lieve alone chiaro)
  vec4 over1 = over(s, glow);
  o = mix(s, vec4(over1.rgb + uCol * i * 0.25 * s.a, over1.a), uAmt);
}`,ap=p+`uniform vec3 uBase; uniform float uUse, uSize, uSpark, uDust;
vec2 cellRnd(vec2 c) { return vec2(hash12(c), hash12(c + 17.3)); }
void main() {
  vec4 s = texture(uSrc, vUv);
  vec2 P = vUv * uRes / uZ;
  vec2 p = P / uSize;
  vec2 c = floor(p), f = fract(p);
  // scaglie: cella pi\xf9 vicina e seconda pi\xf9 vicina (per il filo scuro tra una e l'altra)
  float md = 9.0, md2 = 9.0; vec2 mc = c;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j)); vec2 o2 = cellRnd(c + g);
    float d = length(g + o2 - f);
    if (d < md) { md2 = md; md = d; mc = c + g; } else if (d < md2) md2 = d;
  }
  // ogni scaglia ha la sua inclinazione: riflette solo se \xe8 girata verso la luce,
  // e la luce scorre sulla parola, cos\xec le scaglie accese si raggruppano
  vec2 r2 = cellRnd(mc * 1.31) - 0.5;
  vec3 n = normalize(vec3(r2 * 1.5, 1.0));
  vec2 sweep = vec2(fbm(P * 0.004), fbm(P * 0.004 + 7.0)) - 0.5;
  vec3 H = normalize(vec3(sweep * 1.6 + vec2(-0.15, -0.2), 1.0));
  float spec = pow(max(dot(n, H), 0.0), 60.0);
  float h = hash12(mc * 1.7);
  float bright = 0.32 + 0.38 * h + spec * (1.2 + uSpark * 2.2);
  vec3 base = uUse > 0.5 ? uBase : (s.a > 0.0 ? s.rgb / s.a : uBase);
  vec3 col = base * bright + vec3(spec * spec) * uSpark * 0.8;
  col *= 0.7 + 0.3 * smoothstep(0.0, 0.12, md2 - md);
  // scintille a stella sulle scaglie pi\xf9 accese (si cercano anche nelle celle vicine)
  float star = 0.0;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 cc = c + vec2(float(i), float(j));
    if (hash12(cc * 3.7) < 1.0 - 0.03 * uSpark) continue;
    vec2 sc = cc + cellRnd(cc);
    if (texture(uOrig, sc * uSize * uZ / uRes).a < 0.5) continue;   // solo scaglie della lettera
    vec2 d = (p - sc) * uSize;
    float k = 1.0 / (uSize * 2.2);
    star += exp(-abs(d.x) * k * 0.8) * exp(-abs(d.y) * k * 9.0) + exp(-abs(d.y) * k * 0.8) * exp(-abs(d.x) * k * 9.0);
  }
  col += vec3(star) * uSpark * 0.9;
  float inside = s.a;
  float dust = 0.0;
  float dd = sd(vUv) / uZ;
  if (dd > 0.0) { float r = hash12(floor(P / 1.5)); dust = step(1.0 - uDust * 0.05 * exp(-dd / 35.0), r) * (0.4 + 0.6 * hash12(floor(P / 1.5) + 3.0)); }
  float a = clamp(max(inside, max(dust, star * uSpark * 0.7)), 0.0, 1.0);
  o = mix(s, vec4(col * a, a), uAmt);
}`,aq=p+`uniform sampler2D uFrostTex; uniform float uW, uStr, uAng, uHi, uShade, uDisp, uFrost;
vec4 lens(vec2 p, float k, float s, float mag, vec2 ax, vec2 nr) {
  // centro della costa + posizione locale ridotta/capovolta dalla lente
  vec2 q = ax * ((k + 0.5) * uW + s * uW * mag) + nr * dot(p, nr);
  vec2 uv = q * uZ / uRes;
  return mix(texture(uSrc, uv), texture(uFrostTex, uv), uFrost);
}
void main() {
  vec2 p = vUv * uRes / uZ;
  vec2 ax = vec2(cos(uAng), sin(uAng)), nr = vec2(-ax.y, ax.x);
  float u = dot(p, ax) / uW, k = floor(u), s = fract(u) - 0.5;
  float mag = 1.0 - uStr * 4.5;   // < 0: l'immagine dietro la costa si capovolge e si comprime
  vec4 c;
  c.ga = lens(p, k, s, mag, ax, nr).ga;
  c.r = lens(p, k, s, mag * (1.0 + uDisp), ax, nr).r;
  c.b = lens(p, k, s, mag * (1.0 - uDisp), ax, nr).b;
  // volume della costa: ombra ai lati, una luce stretta e un filo scuro di giunzione
  float bend = s * 2.0;
  float sh = 1.0 - uShade * 0.38 * bend * bend;
  float hi = exp(-pow((s - 0.26) * 16.0, 2.0)) * uHi * 0.55 + exp(-pow((s + 0.33) * 26.0, 2.0)) * uHi * 0.18;
  float seam = smoothstep(0.47, 0.5, abs(s)) * uShade * 0.35;
  c.rgb = c.rgb * sh * (1.0 - seam) + vec3(hi) * c.a;
  vec4 base = texture(uSrc, vUv);
  c = vec4(c.rgb + base.rgb * (1.0 - c.a), c.a + base.a * (1.0 - c.a));   // ai bordi non entra il vuoto
  c *= base.a / max(c.a, 1e-4);
  o = mix(base, c, uAmt);
}`,ar=p+`uniform sampler2D uAtlas, uCellTex, uWide, uLocal; uniform float uCell, uN, uMode, uColor, uUnder, uEdges, uCon, uSat, uInv, uStyle, uGrid, uCut, uSplit, uBright; uniform vec3 uInk, uBg, uAccent;
vec3 unp(vec4 c) { return c.a > 0.0 ? c.rgb / c.a : vec3(0.0); }
float glyph(float idx, vec2 f) { return texture(uAtlas, vec2((idx + clamp(f.x, 0.0, 1.0)) / (uN + 4.0), f.y)).r; }
void main() {
  vec2 p = vUv * uRes / uZ;
  vec2 cs = vec2(uCell * 0.62, uCell);
  vec2 cell = floor(p / cs), f = fract(p / cs);
  vec2 cuv = (cell + 0.5) * cs * uZ / uRes;
  vec4 cc = texture(uCellTex, cuv);
  float a = cc.a;
  vec3 col = unp(cc);
  float L = luma(col), Lb = luma(unp(texture(uLocal, cuv)));
  float t = clamp(L + (L - Lb) * uCon * 2.2 + uBright, 0.0, 1.0);
  t = clamp((t - 0.5) * (1.0 + uStyle * 0.6) + 0.5, 0.0, 1.0);
  float dens = uInv > 0.5 ? pow(1.0 - t, 0.85) : t;
  float idx = floor(clamp(dens, 0.0, 0.999) * uN);
  // contorni: differenza di gaussiane sul tono, direzione dal gradiente della versione morbida
  float dog = luma(col) - luma(unp(texture(uWide, cuv)));
  vec2 st = cs * uZ / uRes;
  float gx = luma(unp(texture(uWide, cuv + vec2(st.x, 0.0)))) - luma(unp(texture(uWide, cuv - vec2(st.x, 0.0))));
  float gy = luma(unp(texture(uWide, cuv + vec2(0.0, st.y)))) - luma(unp(texture(uWide, cuv - vec2(0.0, st.y))));
  if (uEdges > 0.0 && abs(dog) > 0.075 / uEdges && length(vec2(gx, gy)) > 0.02 && dens > 0.12) {
    float e = mod(floor((atan(gy, gx) + 3.14159) / 0.785398 + 0.5), 4.0);
    idx = uN + e;
  }
  // soglia del nero: la cella resta vuota, lo spazio negativo disegna
  float on = uInv > 0.5 ? step(uCut, 1.0 - t) : step(uCut, t);
  vec2 sp = vec2(uSplit / cs.x, 0.0);
  float g = glyph(idx, f) * on;
  vec3 gs = vec3(glyph(idx, f - sp), g / max(on, 1e-4), glyph(idx, f + sp)) * on;
  // dettagli: accenti nelle luci pi\xf9 forti, griglia capillare
  float accent = step(0.9, t) * step(0.55, hash12(cell)) * uGrid;
  vec2 fe = min(f, 1.0 - f) * cs * uZ;
  float grid = (1.0 - smoothstep(0.0, 0.9, min(fe.x, fe.y))) * uGrid * 0.18;
  // colore del carattere: la foto con contrasto di colore (saturazione) e luce propria
  vec3 sat = clamp(mix(vec3(L), col, 1.0 + uSat * 0.6), 0.0, 1.0);
  vec3 lit = sat * (0.75 + 0.75 * t) + 0.08 * t;
  vec3 ink = mix(uInk * (0.35 + 0.8 * t), lit, uColor);
  ink = mix(ink, uAccent, accent);
  vec3 res; float alpha = 1.0;
  if (uMode < 0.5) {            // foto sfocata sotto, caratteri luminosi sopra
    vec3 back = unp(texture(uLocal, vUv)) * uUnder * (1.0 - uStyle * 0.45);
    res = back * (1.0 - g * 0.85) + ink * gs;
  } else if (uMode < 1.5) {     // tinta piena (nero)
    vec3 back = mix(uBg, unp(texture(uLocal, vUv)) * 0.6, uUnder * 0.35);
    res = back * (1.0 - g * 0.9) + ink * gs;
  } else if (uMode < 2.5) {     // inchiostro su carta
    vec3 inkP = mix(uInk, col * 0.45 * (0.5 + 0.5 * t), uColor);
    vec3 paper = mix(uBg, uBg * (unp(texture(uLocal, vUv)) * 0.85 + 0.15), uUnder);
    paper *= 0.965 + 0.05 * fbm(p * 0.6);
    res = mix(paper, mix(inkP, uAccent, accent), g * (0.85 + 0.15 * vnoise(p * 1.7)));
  } else {                      // solo caratteri
    res = ink; alpha = max(max(gs.r, gs.g), gs.b);
  }
  res = mix(res, uMode > 1.5 && uMode < 2.5 ? res * 0.8 : res + 0.22 * (1.0 - res), grid * (1.0 - g));
  alpha = max(alpha, uMode > 2.5 ? grid * 0.5 : 0.0);
  alpha *= step(0.02, a);
  o = mix(texture(uSrc, vUv), vec4(res * alpha, alpha), uAmt);
}`,as=p+`uniform sampler2D uFlowTex; uniform vec3 uInk, uPaper; uniform float uLines, uAng, uFlow, uCross, uColor, uRough, uTh, uMass, uDetail, uWave;
vec3 unp(vec4 c) { return c.a > 0.0 ? c.rgb / c.a : vec3(0.0); }
// una famiglia di linee: x = copertura, y = distanza normalizzata dal bordo della linea
vec2 lineInk(vec2 p, float ang, float dark, float phase) {
  vec2 ax = vec2(cos(ang), sin(ang)), nr = vec2(-ax.y, ax.x);
  float t = dot(p, ax) / uLines + phase;
  float tri = abs(fract(t) - 0.5) * 2.0;           // 0 al centro della linea
  float w = fwidth(t) * 1.1 + 0.015;
  float k = 1.0 - smoothstep(dark - w, dark + w, tri);
  // il bulino si interrompe: piccole pause lungo le linee nelle mezze tinte
  float along = dot(p, nr) / (uLines * 9.0) + hash12(vec2(floor(t), ang * 13.0)) * 7.0;
  float gap = smoothstep(0.0, 0.035, fract(along)) * smoothstep(0.0, 0.035, 1.0 - fract(along));
  k *= mix(1.0, gap, uDetail * smoothstep(0.85, 0.35, dark));
  return vec2(k, clamp((dark - tri) / max(dark, 0.05), 0.0, 1.0));
}
void main() {
  vec4 s = texture(uSrc, vUv);
  if (s.a <= 0.0) { o = s; return; }
  vec2 p = vUv * uRes / uZ;
  vec3 col = unp(s), fc = unp(texture(uFlowTex, vUv));
  float L = luma(col), Lf = luma(fc);
  float tone = clamp((L - uTh) * (1.55 + uMass * 1.6) + 0.5, 0.0, 1.0);
  float dark = pow(1.0 - tone, 1.1);
  float rough = (vnoise(p * 0.35) - 0.5) * uRough * 0.25;
  // le linee si piegano sul tono sfocato: avvolgono i volumi
  float phase = Lf * uFlow * 3.0 + fbm(p * 0.008) * 0.6;
  // le due onde lente delle banconote, incrociate, che fanno ondeggiare tutto il retino
  phase += (sin(dot(p, vec2(0.0061, 0.0023)) * 6.2832) * 0.6 + sin(dot(p, vec2(-0.0019, 0.0047)) * 6.2832 + 1.3) * 0.4) * uWave * 1.6;
  vec2 l1 = lineInk(p, uAng, dark * 0.95 + rough, phase);
  float ink = l1.x, edge = l1.y;
  if (uCross > 0.0) {
    float d2 = clamp((dark - 0.55) / 0.45, 0.0, 1.0) * uCross;
    ink = max(ink, lineInk(p, uAng + 1.0472, d2 * 0.9 + rough, phase * 0.6).x);
    float d3 = clamp((dark - 0.8) / 0.2, 0.0, 1.0) * uCross;
    ink = max(ink, lineInk(p, uAng - 1.0472, d3 * 0.8 + rough, phase * 0.4).x);
  }
  // masse: i neri profondi diventano inchiostro pieno, come una matrice scavata
  ink = max(ink, smoothstep(0.93 - uMass * 0.12, 0.99 - uMass * 0.1, dark) * uMass);
  // puntinato nelle luci, dove le linee spariscono
  vec2 g = p / (uLines * 0.9);
  vec2 gc = floor(g) + 0.5 + (hash22(floor(g)) - 0.5) * 0.6;
  float dotR = smoothstep(0.02, 0.2, dark) * (1.0 - smoothstep(0.2, 0.32, dark)) * 0.22;
  ink = max(ink, (1.0 - smoothstep(dotR - 0.05, dotR + 0.05, length(g - gc))) * uDetail * step(0.001, dotR));
  vec3 inkC = mix(uInk, col * 0.55 * (0.6 + 0.4 * tone) + uInk * 0.15, uColor);
  // l'inchiostro si accumula sul bordo del segno e resta pi\xf9 magro al centro
  inkC *= 1.0 + (edge - 0.5) * 0.18 * uDetail;
  vec3 paper = mix(uPaper, uPaper * (0.82 + 0.18 * col / max(L, 0.05)), uColor * 0.35);
  paper *= 1.0 - uDetail * 0.035 * fbm(p * 0.5);                  // fibra appena visibile
  o = mix(s, vec4(mix(paper, inkC, ink) * s.a, s.a), uAmt);
}`,at=p+`uniform float uSize, uRefr, uGrout, uGloss; uniform vec3 uGroutCol;
void main() {
  vec2 p = vUv * uRes / uZ;
  vec2 cell = floor(p / uSize), f = fract(p / uSize);
  vec2 rnd = vec2(hash12(cell), hash12(cell + 7.1)) - 0.5;
  vec2 off = (rnd * uRefr + (f - 0.5) * uRefr * 0.6) * uSize * uZ / uRes;
  vec4 c = texture(uSrc, vUv + off);
  float e = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
  float bev = smoothstep(0.0, 0.12, e);
  float light = 0.85 + 0.3 * dot(normalize(vec2(0.6, -0.8)), (f - 0.5) * 2.0) * (1.0 - bev) + rnd.x * 0.25;
  c.rgb *= light;
  // riflesso: un bagliore morbido in un angolo di ogni tessera, diverso per ognuna
  vec2 gp = vec2(0.22 + rnd.x * 0.3, 0.2 + rnd.y * 0.3);
  c.rgb += vec3(exp(-dot(f - gp, f - gp) * 40.0) * uGloss * 0.45) * c.a;
  float grout = 1.0 - smoothstep(uGrout * 0.5, uGrout * 0.5 + 0.02, e);
  c.rgb = mix(c.rgb, uGroutCol * c.a, grout);
  o = mix(texture(uSrc, vUv), c, uAmt);
}`,au=p+`uniform float uMode, uAng, uScale, uSoft, uStr; uniform vec3 uWarm;
void main() {
  vec4 s = texture(uSrc, vUv);
  vec2 p = vUv * uRes / uZ / uScale;
  float ca = cos(uAng), sa = sin(uAng);
  vec2 q = vec2(ca * p.x + sa * p.y, -sa * p.x + ca * p.y);
  float lit;
  if (uMode < 0.5) {            // finestra: riquadri con montanti, prospettiva obliqua
    q.x += q.y * 0.35;
    vec2 g = fract(q / vec2(260.0, 330.0));
    float bar = min(min(g.x, 1.0 - g.x) * 260.0, min(g.y, 1.0 - g.y) * 330.0);
    lit = smoothstep(10.0, 10.0 + uSoft * 60.0, bar);
  } else if (uMode < 1.5) {     // foglie: macchie di luce e ombra
    float n = fbm(q * 0.006) * 0.7 + fbm(q * 0.02 + 3.0) * 0.3;
    lit = smoothstep(0.42 - uSoft * 0.2, 0.58 + uSoft * 0.2, n);
  } else {                      // caustiche: reticolo luminoso dell'acqua
    vec2 w = q * 0.012;
    float c = 0.0;
    for (int i = 0; i < 3; i++) { w += vec2(sin(w.y * 1.7 + float(i)), cos(w.x * 1.3 - float(i))) * 0.6; c += abs(sin(w.x + w.y)); }
    lit = pow(1.0 - c / 3.0, 3.0 - uSoft * 2.0) * 1.6;
  }
  vec3 col = s.a > 0.0 ? s.rgb / s.a : vec3(0.0);
  float L = luma(col), li = clamp(lit, 0.0, 1.0);
  // ombra fredda e profonda, luce calda che si accende di pi\xf9 sulle superfici chiare
  vec3 shadow = col * mix(vec3(1.0), vec3(0.55, 0.62, 0.8) * (1.0 - uStr * 0.55), uStr);
  vec3 shaded = mix(shadow, col, li) + uWarm * clamp(lit, 0.0, 1.5) * uStr * (0.12 + 0.35 * L) * col;
  shaded += uWarm * pow(clamp(lit, 0.0, 1.5), 3.0) * uStr * 0.08;
  o = mix(s, vec4(shaded * s.a, s.a), uAmt);
}`,av=p+`uniform vec2 uDir; uniform float uLo, uHi, uVar, uRev;
float lu(vec4 c) { return luma(c.a > 0.0 ? c.rgb / c.a : vec3(0.0)); }
bool inside(float l) { return l >= uLo && l <= uHi; }
void main() {
  vec4 s = texture(uSrc, vUv);
  float l0 = lu(s);
  if (!inside(l0) || s.a < 0.01) { o = s; return; }
  vec2 px = vUv * uRes;
  vec2 dn = normalize(uDir * uRes);
  float row = floor(dot(px, vec2(-dn.y, dn.x)) / max(1.0, uZ));
  float maxLen = mix(1.0, 0.25 + 0.75 * hash12(vec2(row, 3.1)), uVar);
  vec2 stp = uDir * maxLen / 64.0;
  float b = 0.0, f = 0.0;
  for (int k = 1; k <= 64; k++) { vec4 c = texture(uSrc, vUv - stp * float(k)); if (!inside(lu(c)) || c.a < 0.01) break; b = float(k); }
  for (int k = 1; k <= 64; k++) { vec4 c = texture(uSrc, vUv + stp * float(k)); if (!inside(lu(c)) || c.a < 0.01) break; f = float(k); }
  float n = b + f;
  if (n < 2.0) { o = s; return; }
  vec4 cs[32]; float ls[32];
  for (int i = 0; i < 32; i++) { vec4 c = texture(uSrc, vUv + stp * (-b + n * (float(i) + 0.5) / 32.0)); cs[i] = c; ls[i] = lu(c); }
  float t = b / n; if (uRev > 0.5) t = 1.0 - t;
  int want = int(clamp(t * 32.0, 0.0, 31.0));
  vec4 pick = s;
  for (int i = 0; i < 32; i++) {
    int r = 0;
    for (int j = 0; j < 32; j++) r += (ls[j] < ls[i] || (ls[j] == ls[i] && j < i)) ? 1 : 0;
    if (r == want) { pick = cs[i]; break; }
  }
  o = mix(s, pick, uAmt);
}`,aw=p+`uniform sampler2D uSoft; uniform float uSize, uEdge, uDetail, uRelief, uJit;
vec3 unp(vec4 c) { return c.a > 0.0 ? c.rgb / c.a : vec3(0.0); }
vec2 warp(vec2 p) { return vec2(vnoise(p / (uSize * 2.3)), vnoise(p / (uSize * 2.3) + 31.7)) * uSize * uJit; }
vec2 toPx(vec2 v, float sz) { vec2 q = vec2(v.x + v.y * 0.5, v.y * 0.866) * sz; return q - warp(q); }
vec4 samp(vec2 q) { return texture(uSoft, q * uZ / uRes); }
void main() {
  vec2 p = vUv * uRes / uZ;
  vec2 pw = p + warp(p);
  float sz = uSize;
  vec2 v0, v1, v2, f; float up;
  for (int lv = 0; lv < 2; lv++) {
    vec2 g = pw / sz;
    vec2 sk = vec2(g.x - g.y * 0.57735, g.y * 1.1547);
    vec2 c = floor(sk); f = fract(sk);
    up = step(1.0, f.x + f.y);
    v0 = up > 0.5 ? c + vec2(1.0, 1.0) : c;
    v1 = c + vec2(1.0, 0.0); v2 = c + vec2(0.0, 1.0);
    if (lv == 1) break;
    vec3 a = unp(samp(toPx(v0, sz))), b = unp(samp(toPx(v1, sz))), d = unp(samp(toPx(v2, sz)));
    vec3 m = unp(samp(toPx((v0 + v1 + v2) / 3.0, sz)));
    float det = max(max(length(a - m), length(b - m)), length(d - m));
    if (det < 0.3 * (1.0 - uDetail) + 0.07) break;
    sz *= 0.5;
  }
  vec2 P0 = toPx(v0, sz), P1 = toPx(v1, sz), P2 = toPx(v2, sz);
  vec4 A = samp(P0), B = samp(P1), C = samp(P2), M = samp((P0 + P1 + P2) / 3.0);
  vec4 col = (A + B + C + M * 3.0) / 6.0;
  // normale della faccia: la luminosit\xe0 dei vertici fa da altezza
  vec3 e1 = vec3(P1 - P0, (luma(unp(B)) - luma(unp(A))) * sz * 2.2 * uRelief);
  vec3 e2 = vec3(P2 - P0, (luma(unp(C)) - luma(unp(A))) * sz * 2.2 * uRelief);
  vec3 nrm = normalize(cross(e1, e2)); if (nrm.z < 0.0) nrm = -nrm;
  float lit = dot(nrm, normalize(vec3(-0.5, -0.6, 0.62)));
  col.rgb *= 0.78 + 0.34 * lit + 0.06 * (hash12(v0 * 7.0 + up + sz) - 0.5);
  col.rgb += vec3(pow(max(lit, 0.0), 12.0) * 0.12 * uRelief) * col.a;
  float e = min(min(f.x, f.y), abs(1.0 - f.x - f.y));
  col.rgb = mix(col.rgb, col.rgb * 1.18 + 0.03 * col.a, uEdge * (1.0 - smoothstep(0.0, 0.035, e)));
  vec4 base = texture(uSrc, vUv);
  col = vec4(unp(col) * base.a, base.a);   // il contorno resta quello dell'immagine
  o = mix(base, col, uAmt);
}`,ax=p+`uniform float uSeg, uRot, uZoom; uniform vec2 uC;
void main() {
  vec2 q = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  float r = length(q) / uZoom, a = atan(q.y, q.x) + uRot;
  float seg = 6.2832 / uSeg;
  a = mod(a, seg); a = abs(a - seg * 0.5);
  vec2 uv = uC + vec2(cos(a), sin(a)) * r * vec2(uRes.y / uRes.x, 1.0);
  o = mix(texture(uSrc, vUv), texture(uSrc, clamp(uv, 0.0, 1.0)), uAmt);
}`,ay=c+`uniform sampler2D uSrc, uRef, uResB, uGlow; uniform float uK, uBloom, uGrain, uT;
vec3 unp(vec4 c) { return c.a > 0.0 ? c.rgb / c.a : vec3(0.0); }
float shoulder(float x) { return x < 0.78 ? x : 0.78 + 0.22 * (1.0 - exp(-(x - 0.78) / 0.22)); }
void main() {
  vec4 s = texture(uSrc, vUv);
  if (s.a <= 0.0) { o = s; return; }
  vec3 c = s.rgb / s.a;
  vec3 rc = unp(texture(uRef, vUv)), bc = unp(texture(uResB, vUv));
  float f = clamp((luma(rc) + 0.03) / (luma(bc) + 0.03), 0.6, 1.9);
  c *= mix(1.0, f, uK);
  // anche il colore medio torna quello della foto
  c += (rc - bc * f) * uK * 0.35;
  c += unp(texture(uGlow, vUv)) * uBloom;
  c = max(c, 0.0);
  c = vec3(shoulder(c.r), shoulder(c.g), shoulder(c.b));
  c += (hash12(vUv * uRes + fract(uT) * 91.0) - 0.5) * uGrain;
  o = vec4(clamp(c, 0.0, 1.0) * s.a, s.a);
}`,az=c+"uniform sampler2D uA, uB; void main() { o = over(texture(uA, vUv), texture(uB, vUv)); }";var aA=a.i(51917);let aB=(a,b="#000000")=>{let c=String(a??b).replace("#",""),d=3===c.length?c.split("").map(a=>a+a).join(""):c.padEnd(6,"0");return[0,2,4].map(a=>parseInt(d.slice(a,a+2),16)/255)},aC=(a,b=0)=>"number"==typeof a?a:void 0===a?b:Number(a)||b,aD=a=>a*Math.PI/180;function aE(a){let b={...a.adjust??{}},c=a.look&&aA.LOOKS.find(b=>b.id===a.look.id);if(c){let d=(a.look.amount??100)/100;for(let[a,e]of Object.entries(c.adjust)){if("curve"===a){d>=.5&&!b.curve&&(b.curve=e);continue}if(/_h$|^gSh_h$|^gMid_h$|^gHi_h$/.test(a)&&!a.startsWith("hsl_")||"grainSize"===a||"vigFeather"===a){void 0===b[a]&&(b[a]=e);continue}b[a]=Math.max(-100,Math.min(100,(b[a]??0)+e*d))}}return b}function aF(a){let b=0;for(let c of(0,aA.migrateFx)(a.fx)??[])c.on&&(b=Math.max(b,(0,aA.fxDef)(c.id)?.pad?.(c.p)??0));let c=aE(a);return c.halation&&(b=Math.max(b,6+.25*c.halation)),Math.ceil(b)}function aG(a){let b=0;for(let c of(0,aA.migrateFx)(a.fx)??[])c.on&&(0,aA.fxDef)(c.id)?.animated&&(b=Math.max(b,aC(c.p.speed),aC(c.p.flicker)));return b}let aH=new WeakMap;function aI(a){aH.delete(a)}function aJ(a,b,c,d,e){let f=h.get();if(!f)return!1;let g=a.width,i=a.height;if(!g||!i)return!1;try{let h=f.upload(a,g,i),j=((0,aA.migrateFx)(c.fx)??[]).filter(a=>a.on&&(0,aA.fxDef)(a.id)),k=function(a){let b=0;for(let c of a){let a=c.p;switch(c.id){case"dropShadow":case"outerGlow":b=Math.max(b,aC(a.spread)+1);break;case"innerShadow":b=Math.max(b,aC(a.choke)+1);break;case"innerGlow":b=Math.max(b,aC(a.choke)+aC(a.size,14)+2);break;case"bevel":b=Math.max(b,aC(a.size,10)+2);break;case"stroke":b=Math.max(b,aC(a.size,6)+2);break;case"neon":b=Math.max(b,.15*aC(a.size,18)+3);break;case"hollow":case"splice":b=Math.max(b,aC(a.thickness,3)+2);break;case"material3d":b=Math.max(b,1e5);break;case"grunge":b=Math.max(b,10);break;case"glitter":b=Math.max(b,60);break;case"raggi":b=Math.max(b,400);break;case"impressione":break;case"stitch":b=Math.max(b,aC(a.inset,5)+6);break;case"foil":b=Math.max(b,aC(a.bevel,4)+4)}}return b}(j)*d,l=k>0?f.sdf(h,k+4):null,m={g:f,orig:h,W:g,H:i,z:d,t:e,sdf:l,stroke:function(a){let b=`${a.width}x${a.height}`,c=aH.get(a);if(c&&c.key===b)return c.v;let d=Math.min(1,320/Math.max(a.width,a.height)),e=Math.max(1,Math.round(a.width*d)),f=Math.max(1,Math.round(a.height*d)),g=document.createElement("canvas");g.width=e,g.height=f;let h=g.getContext("2d",{willReadFrequently:!0});h.drawImage(a,0,0,e,f);let i=h.getImageData(0,0,e,f).data,j=0,k=0,l=(a,b)=>a>=0&&b>=0&&a<e&&b<f&&i[(b*e+a)*4+3]>127;for(let a=0;a<f;a++)for(let b=0;b<e;b++)l(b,a)&&(j++,l(b+1,a)&&l(b-1,a)&&l(b,a+1)&&l(b,a-1)||k++);let m=k?2*j/k/d:Math.max(a.width,a.height);return aH.set(a,{key:b,v:m}),m}(a)/d,mask:a=>l?f.pass("mask",q,g,i,{uSdf:l,uE:a}):f.pass("maskA",r,g,i,{uSrc:h})},n=aE(c),o=function(a,b,c){let{g:d,W:e,H:f,z:g}=a,h=a=>(c[a]??0)/100,i=b;c.blur&&(i=d.blur(b,.35*c.blur*g));let j=aA.HSL_BANDS.some(a=>c[`hsl_${a.key}_h`]||c[`hsl_${a.key}_s`]||c[`hsl_${a.key}_l`]),k=!!(c.gSh_s||c.gMid_s||c.gHi_s);if(["temperature","tint","exposure","contrast","highlights","shadows","whites","blacks","clarity","vibrance","saturation","sharpen","fade","curve"].some(a=>c[a])||j||k){let a=c.clarity?d.blur(i,18*g):i,j=c.sharpen?d.blur(i,1.2*Math.max(1,g)):i,k=d.pass("adjust",s,e,f,{uSrc:i,uBlurL:a,uBlurS:j,uTemp:h("temperature"),uTint:h("tint"),uExp:h("exposure"),uCon:h("contrast"),uHi:h("highlights"),uSh:h("shadows"),uWh:h("whites"),uBl:h("blacks"),uClar:h("clarity"),uVib:h("vibrance"),uSat:h("saturation"),uSharp:h("sharpen"),uFade:h("fade"),uCurve:c.curve??0,uBal:h("gBal"),uGSh:[c.gSh_h??0,h("gSh_s")],uGMid:[c.gMid_h??0,h("gMid_s")],uGHi:[c.gHi_h??0,h("gHi_s")],uHslH:aA.HSL_BANDS.map(a=>h(`hsl_${a.key}_h`)),uHslS:aA.HSL_BANDS.map(a=>h(`hsl_${a.key}_s`)),uHslL:aA.HSL_BANDS.map(a=>h(`hsl_${a.key}_l`))});a!==i&&d.release(a),j!==i&&d.release(j),i!==b&&d.release(i),i=k}if(c.halation){let a=d.pass("halMask",t,e,f,{uSrc:i,uTh:.62}),j=d.blur(a,(6+.35*c.halation)*g);d.release(a);let k=d.pass("halAdd",u,e,f,{uSrc:i,uB:j,uK:1.4*h("halation")});d.release(j),i!==b&&d.release(i),i=k}return i}(m,h,n);for(let a of j){let b=aQ[a.id];if(!b)continue;let c=b(m,o,a.p,a.amount/100);c!==o&&o!==h&&f.release(o),o=c}return o=function(a,b,c){if(!c.vignette&&!c.grain)return b;let d=a.g.pass("finish",v,a.W,a.H,{uSrc:b,uVig:(c.vignette??0)/100,uVigF:(c.vigFeather??50)/100,uGrain:(c.grain??0)/100,uGrainSize:(c.grainSize??25)/100,uZ:a.z,uT:a.t});return b!==a.orig&&a.g.release(b),d}(m,o,n),f.present(o,b),!0}catch(a){return console.warn("[fx] render non riuscito",a),!1}finally{f.releaseAll()}}let aK=(a,b,c)=>[Math.cos(aD(b))*c*a.z/a.W,Math.sin(aD(b))*c*a.z/a.H],aL=(a,b,c,d={})=>({uSrc:b,uOrig:a.orig,uZ:a.z,uT:a.t,uAmt:c,...a.sdf?{uSdf:a.sdf}:{},uHasSdf:+!!a.sdf,...d}),aM=(a,b,c)=>(d,e,f,g)=>d.g.pass(a,b,d.W,d.H,aL(d,e,g,c(d,f))),aN=[" .'`,-_:;~^\"+=<>*rcvszxoaeunmwqpdbkhXZOQ8#%&@"," .,:;irsXA253hMHGS#9B&@"," ░▒▓█"," 01"," ·•●"," ／＼｜＿＃"," .:-=+*#%@"," ⠁⠂⠃⠅⠇⠋⠏⠟⠿⡿⣟⣯⣷⣿"," .·:-=≡▪■█"],aO=["carta-bianca","carta-grigia","carta-stropicciata","cartoncino-avana","carta-kraft","carta-paglia","gesso","intonaco","cemento-scuro","marmo-nero","pelle","tela","metallo-spazzolato","metallo-bianco","lamina","plastica"];function aP(a,b,c,d,e,f=0,g=.025){let h=a.g.blur(c,d),i=a.g.blur(b,d),j=f>0?a.g.blur(b,.3*d):i,k=a.g.pass("tonematch",ay,a.W,a.H,{uSrc:b,uRef:h,uResB:i,uGlow:j,uK:e,uBloom:f,uGrain:g,uT:a.t});return a.g.release(h,i,b),j!==i&&a.g.release(j),k}let aQ={dropShadow:(a,b,c)=>{let d=a.mask(-aC(c.spread)*a.z),e=aC(c.size,20)>0?a.g.blur(d,aC(c.size,20)*a.z):d,f=a.g.pass("shadowComp",w,a.W,a.H,{uSrc:b,uM:e,uOff:aK(a,aC(c.angle,90),aC(c.distance,12)),uCol:aB(c.color),uOp:aC(c.opacity,35)/100});return a.g.release(d,e),f},innerShadow:(a,b,c)=>{let d=a.mask(aC(c.choke)*a.z),e=aC(c.size,10)>0?a.g.blur(d,aC(c.size,10)*a.z):d,f=a.g.pass("innerShadow",x,a.W,a.H,{uSrc:b,uM:e,uOff:aK(a,aC(c.angle,120),aC(c.distance,6)),uCol:aB(c.color),uOp:aC(c.opacity,45)/100});return a.g.release(d,e),f},outerGlow:(a,b,c)=>{let d=a.mask(-aC(c.spread)*a.z),e=a.g.blur(d,aC(c.size,24)*a.z),f=a.g.pass("glowComp",y,a.W,a.H,{uSrc:b,uM:e,uCol:aB(c.color),uCol2:aB(c.color2),uTwo:aC(c.two),uOp:aC(c.opacity,80)/100});return a.g.release(d,e),f},innerGlow:aM("innerGlow",z,(a,b)=>({uCol:aB(b.color),uOp:aC(b.opacity,70)/100,uCenter:aC(b.source),uChoke:aC(b.choke)*a.z,uSize:Math.max(1,aC(b.size,14)*a.z)})),bevel:(a,b,c)=>{let d=Math.max(1,Math.min(aC(c.size,10),.45*a.stroke)*a.z),e=a.g.pass("bevelH",A,a.W,a.H,aL(a,b,1,{uSize:d,uStyle:aC(c.style),uTech:aC(c.technique)})),f=a.g.blur(e,(1.6+aC(c.soften,2))*a.z);a.g.release(e);let g=a.g.pass("bevel",B,a.W,a.H,aL(a,b,1,{uH:f,uSize:d,uStyle:aC(c.style),uDepth:aC(c.depth,100)/100,uAng:aD(aC(c.angle,120)),uAlt:aD(aC(c.altitude,32)),uGloss:aC(c.gloss)/100,uHi:aB(c.hiColor,"#ffffff"),uHiOp:aC(c.hiOpacity,75)/100,uShC:aB(c.shColor),uShOp:aC(c.shOpacity,60)/100}));return a.g.release(f),g},stroke:aM("stroke",C,(a,b)=>({uPos:aC(b.position),uSize:aC(b.size,6)*a.z,uCol:aB(b.color,"#ffffff"),uCol2:aB(b.color2),uGrad:aC(b.gradient),uGAng:aD(aC(b.gangle,90)),uOp:aC(b.opacity,100)/100})),satin:(a,b,c)=>{let d=a.g.blur(a.orig,aC(c.size,16)*a.z),e=a.g.pass("satin",D,a.W,a.H,{uSrc:b,uB:d,uOff:aK(a,aC(c.angle,19),aC(c.distance,14)),uCol:aB(c.color),uOp:aC(c.opacity,40)/100,uInv:aC(c.invert)});return a.g.release(d),e},colorOverlay:aM("colorOverlay",E,(a,b)=>({uCol:aB(b.color),uMode:aC(b.blend),uOp:aC(b.opacity,100)/100})),gradientOverlay:aM("gradOverlay",F,(a,b)=>({uC1:aB(b.c1),uC2:aB(b.c2),uC3:aB(b.c3,"#ffffff"),uThree:aC(b.three),uType:aC(b.type),uAng:aD(aC(b.angle,90)),uScale:aC(b.scale,100)/100,uMode:aC(b.blend),uOp:aC(b.opacity,100)/100})),textureOverlay:aM("texOverlay",G,(a,b)=>({uKind:aC(b.kind,1),uScale:aC(b.scale,100)/100,uMode:aC(b.blend,3),uOp:aC(b.opacity,60)/100})),neon:(a,b,c,d)=>{let e=aC(c.size,18)*a.z,f=a.g.blur(a.orig,.3*e),g=a.g.blur(a.orig,e),h=a.g.blur(a.orig,2.2*e),i=a.g.pass("neon",H,a.W,a.H,aL(a,b,d,{uB1:f,uB2:g,uB3:h,uCol:aB(c.color),uInt:aC(c.intensity,75)/100,uTube:aC(c.tube,65)/100,uFlick:aC(c.flicker)/100,uEdge:Math.max(1.5*a.z,.12*e)}));return a.g.release(f,g,h),i},echo:aM("echo",I,(a,b)=>({uCount:Math.round(aC(b.count,4)),uOff:aK(a,aC(b.angle,315),aC(b.distance,8)),uUse:aC(b.useColor),uCol:aB(b.color),uFade:aC(b.fade,70)/100})),impressione:(a,b,c,d)=>{let e=aO[aC(c.material)]??aO[0],f=a.g.image(`/assets/materials/${e}.jpg`),g=a.g.image(`/assets/materials/${e}-rilievo.jpg`),h=Math.max(1,Math.min(aC(c.size,8),.42*a.stroke)),i=aC(c.mode),j=i>3.5?a.orig:a.g.blur(a.orig,h*a.z*.35),k=i>3.5?a.orig:a.g.blur(a.orig,h*a.z*.9),l=a.g.pass("impress",am,a.W,a.H,aL(a,b,d,{uMat:f??b,uNrm:g??b,uH:j,uHb:k,uHasMat:f&&g?1:0,uMode:i,uDepth:aC(c.depth,60)/100,uSize:h,uLight:aC(c.light,135)*Math.PI/180,uScale:aC(c.scale,100)/100,uMicro:aC(c.micro,60)/100,uScene:aC(c.scene,60)/100,uInk:aB(c.ink,"#1d2a6b"),uFoilA:aB(c.c1,"#6b4a10"),uFoilB:aB(c.c2,"#ffe9a8"),uTint:aB(c.tint,"#ffffff")}));return i<=3.5&&a.g.release(j,k),l},vetro:(a,b,c,d)=>{let e=Math.max(4,aC(c.width,22)),f=a.g.blur(b,.35*e*a.z),g=a.g.pass("fluted",aq,a.W,a.H,aL(a,b,d,{uFrostTex:f,uW:e,uStr:aC(c.strength,45)/100,uAng:aD(aC(c.angle,0)),uHi:aC(c.highlight,45)/100,uShade:aC(c.shade,55)/100,uDisp:aC(c.dispersion,25)/100*.12,uFrost:aC(c.frost,25)/100}));return a.g.release(f),g},ascii:(a,b,c,d)=>{let e=aN[aC(c.charset)]??aN[0],f=new Set([...e]).size,g=a.g.canvasTex(`ascii4|${e}`,()=>{let a,b,c,d;return a=a=>{let b=document.createElement("canvas");b.width=40,b.height=64;let c=b.getContext("2d",{willReadFrequently:!0});c.fillStyle="#000",c.fillRect(0,0,40,64),c.fillStyle="#fff",c.textAlign="center",c.textBaseline="middle",c.font='700 51.2px "JetBrains Mono", "IBM Plex Mono", "DejaVu Sans Mono", "Noto Sans Symbols 2", "Segoe UI Symbol", monospace',c.fillText(a,20,34);let d=0,e=c.getImageData(0,0,40,64).data;for(let a=0;a<e.length;a+=4)d+=e[a];return{cv:b,cov:d/652800}},b=[...[...new Set([...e])].map(a).sort((a,b)=>a.cov-b.cov),...["|","/","-","\\"].map(a)],(c=document.createElement("canvas")).width=40*b.length,c.height=64,d=c.getContext("2d"),b.forEach((a,b)=>d.drawImage(a.cv,40*b,0)),c}),h=Math.max(3,aC(c.cell,7)),i=a.g.blur(b,.35*h*a.z),j=a.g.blur(b,1.1*h*a.z),k=a.g.blur(b,Math.max(2*h,aC(c.backBlur,14))*a.z),l=aC(c.mode),m=aC(c.style,65)/100,n=a.g.pass("ascii",ar,a.W,a.H,aL(a,b,d,{uAtlas:g,uCellTex:i,uWide:j,uLocal:k,uCell:h,uN:f,uMode:l,uColor:aC(c.color,100)/100,uUnder:aC(c.under,55)/100,uEdges:aC(c.edges,60)/100,uCon:aC(c.contrast,50)/100,uSat:aC(c.saturation,60)/100,uInv:+(2===l),uStyle:m,uGrid:aC(c.detail,30)/100,uCut:aC(c.cutoff,18)/100,uSplit:aC(c.split,0)/10,uBright:aC(c.brightness,0)/100,uAccent:aB(c.accent,"#ff4d2e"),uInk:aB(c.ink,"#f4f1ea"),uBg:aB(c.bg,"#07080a")}));a.g.release(i,j,k);let o=aC(c.glow,45)/100*(2===l?.15:.7*(3!==l)),p=.5*(1-m)*(0===l?1:1===l?.3:+(2===l));return p>0||o>0?aP(a,n,b,1.4*h*a.z,p,o,.018*(3!==l)):n},linocut:(a,b,c,d)=>{let e=Math.max(2,aC(c.lines,4.5)),f=a.g.blur(b,3*e*a.z),g=a.g.pass("linocut",as,a.W,a.H,aL(a,b,d,{uFlowTex:f,uInk:aB(c.ink,"#1d1915"),uPaper:aB(c.paper,"#f3ecdc"),uLines:e,uAng:aD(aC(c.angle,30)),uFlow:aC(c.flow,55)/100,uCross:aC(c.cross,60)/100,uColor:aC(c.color,0)/100,uRough:aC(c.rough,20)/100,uTh:aC(c.threshold,50)/100,uMass:aC(c.mass,50)/100,uDetail:aC(c.detail,70)/100,uWave:aC(c.wave,35)/100}));return a.g.release(f),g},specchi:aM("mirrortile",at,(a,b)=>({uSize:Math.max(6,aC(b.size,26)),uRefr:aC(b.refraction,35)/100,uGrout:aC(b.grout,6)/100,uGloss:aC(b.gloss,50)/100,uGroutCol:aB(b.groutColor,"#1a1a1a")})),luceProiettata:aM("lightcast",au,(a,b)=>({uMode:aC(b.mode),uAng:aD(aC(b.angle,20)),uScale:aC(b.scale,100)/100,uSoft:aC(b.soft,50)/100,uStr:aC(b.strength,70)/100,uWarm:aB(b.warm,"#ffd9a0")})),pixelSort:aM("pixelsort",av,(a,b)=>({uDir:aK(a,aC(b.angle,90),aC(b.length,420)),uLo:aC(b.threshold,45)/100,uHi:aC(b.upper,100)/100,uVar:aC(b.vary,70)/100,uRev:aC(b.reverse)})),lowPoly:(a,b,c,d)=>{let e=Math.max(4,aC(c.size,26)),f=a.g.blur(b,.06*e*a.z),g=a.g.pass("lowpoly",aw,a.W,a.H,aL(a,b,d,{uSoft:f,uSize:e,uEdge:aC(c.edge,12)/100,uDetail:aC(c.detail,60)/100,uRelief:aC(c.relief,40)/100*(1+aC(c.style,50)/100*.8),uJit:aC(c.jitter,45)/100}));return a.g.release(f),aP(a,g,b,1.5*e*a.z,.5*(1-aC(c.style,50)/100),aC(c.glow,15)/100*.3,.02)},caleido:aM("kaleido",ax,(a,b)=>({uSeg:Math.max(2,Math.round(aC(b.segments,8))),uRot:aD(aC(b.rotation,0)),uZoom:aC(b.zoom,100)/100,uC:[aC(b.cx,50)/100,aC(b.cy,50)/100]})),grunge:aM("grunge",aj,(a,b)=>({uWear:aC(b.wear,45)/100,uScale:aC(b.scale,100)/100,uSpeck:aC(b.speck,40)/100})),stitch:aM("stitch",ak,(a,b)=>({uThread:aB(b.color,"#e94f37"),uStitch:aB(b.stitch,"#fff4e0"),uUseColor:aC(b.useColor),uDensity:aC(b.density,70)/40,uInset:aC(b.inset,5)})),foil:aM("foil",al,(a,b)=>({uA:aB(b.c1,"#7a5310"),uB:aB(b.c2,"#fff1b8"),uCrinkle:aC(b.crinkle,60)/100,uLight:aC(b.light,220)*Math.PI/180,uBevel:aC(b.bevel,4)})),hollow:aM("hollow",J,(a,b)=>({uW:aC(b.thickness,3)*a.z})),splice:aM("splice",K,(a,b)=>({uW:aC(b.thickness,3)*a.z,uOff:aK(a,aC(b.angle,315),aC(b.distance,8)),uCol:aB(b.color)})),longShadow:aM("longShadow",L,(a,b)=>({uDir:aK(a,aC(b.angle,45),aC(b.length,120)),uCol:aB(b.color),uOp:aC(b.opacity,35)/100,uFade:aC(b.fade,60)/100})),extrude:aM("extrude",M,(a,b)=>({uDir:aK(a,aC(b.angle,45),aC(b.depth,24)),uCol:aB(b.color),uShade:aC(b.shade,60)/100,uBands:aC(b.bands),uC2:aB(b.c2,"#ffb000"),uC3:aB(b.c3,"#ff3d00"),uC4:aB(b.c4,"#7a1fa2")})),colata:(a,b,c,d)=>{let e=a.g.pass("smear",an,a.W,a.H,aL(a,b,d,{uDir:aK(a,aC(c.angle,90),aC(c.length,260)),uFade:Math.max(.3,aC(c.fade,60)/25),uWobble:aC(c.wobble,30)/100,uGlow:aC(c.glow,50)/100,uSpectrum:aC(c.spectrum)/100})),f=a.g.blur(e,1.6*a.z),g=a.g.pass("overAB",az,a.W,a.H,{uA:b,uB:f});return a.g.release(e,f),g},raggi:aM("rays",ao,(a,b)=>({uCenter:[aC(b.cx,50)/100,aC(b.cy,50)/100],uLen:aC(b.length,60)/100,uInt:aC(b.intensity,70)/100,uMode:aC(b.mode),uCol:aB(b.color,"#7ab8ff")})),glitter:aM("glitter",ap,(a,b)=>({uBase:aB(b.color,"#c9ccd6"),uUse:aC(b.useColor,1),uSize:Math.max(.6,Math.min(aC(b.size,4),.3*a.stroke)),uSpark:aC(b.sparkle,70)/100,uDust:aC(b.dust,50)/100})),glitch:aM("glitch",N,(a,b)=>({uPow:aC(b.power,50)/100,uSplit:aC(b.split,30)/100,uSlices:aC(b.slices,18),uNoise:aC(b.noise,20)/100})),bloom:(a,b,c,d)=>{let e=a.g.pass("bloomMask",O,a.W,a.H,{uSrc:b,uTh:aC(c.threshold,60)/100}),f=aC(c.size,30)*a.z,g=a.g.blur(e,.35*f),h=a.g.blur(e,f);a.g.release(e);let i=a.g.pass("bloom",P,a.W,a.H,aL(a,b,d,{uB1:g,uB2:h,uInt:aC(c.intensity,55)/100,uWarm:aC(c.warmth,10)/100}));return a.g.release(g,h),i},lightLeak:aM("lightLeak",Q,(a,b)=>({uC1:aB(b.c1),uC2:aB(b.c2),uPos:aC(b.position,20)/100,uSize:aC(b.size,55)/100,uSpeed:aC(b.speed)})),halftone:aM("halftone",R,(a,b)=>({uMode:aC(b.mode,1),uShape:aC(b.shape),uSize:aC(b.size,8),uAng:aD(aC(b.angle,45)),uInk:aB(b.ink,"#111111"),uPaperOn:aC(b.paperOn,1),uPaper:aB(b.paper,"#f5f0e6")})),riso:aM("riso",S,(a,b)=>({uInk1:aB(b.ink1),uInk2:aB(b.ink2),uPaper:aB(b.paper,"#f3eee4"),uScreen:aC(b.screen),uSize:aC(b.size,3),uReg1:aC(b.reg1,2),uReg2:aC(b.reg2,6),uLoad:aC(b.ink,70)/100,uWear:aC(b.texture,45)/100})),dither:aM("dither",T,(a,b)=>({uDark:aB(b.dark),uLight:aB(b.light,"#ffffff"),uPattern:aC(b.pattern,1),uSize:aC(b.size,2),uCon:aC(b.contrast,20)/100,uFour:aC(b.levels4,1)})),screenprint:aM("screenprint",U,(a,b)=>({uC1:aB(b.c1),uC2:aB(b.c2),uC3:aB(b.c3),uTh:aC(b.threshold,50)/100,uRough:aC(b.rough,40)/100,uOffset:aC(b.offset,2)})),gradientMap:aM("gradMap",V,(a,b)=>({uC1:aB(b.c1),uC2:aB(b.c2),uC3:aB(b.c3,"#ffffff"),uThree:aC(b.three,1),uCon:aC(b.contrast,10)/100})),posterize:aM("posterize",W,(a,b)=>({uLevels:Math.max(2,aC(b.levels,4)),uDither:aC(b.dither),uSat:aC(b.saturation,15)/100})),tiltShift:(a,b,c,d)=>{let e=a.g.blur(b,aC(c.size,16)*a.z),f=a.g.pass("tilt",X,a.W,a.H,aL(a,b,d,{uB:e,uPos:aC(c.position,50)/100,uWidth:aC(c.width,18)/100,uFeather:aC(c.feather,22)/100,uAng:aD(aC(c.angle))}));return a.g.release(e),f},motionBlur:aM("motion",Y,(a,b)=>({uDir:aK(a,aC(b.angle),aC(b.length,30))})),zoomBlur:aM("zoomBlur",Z,(a,b)=>({uK:aC(b.amount,25)/100,uC:[aC(b.cx,50)/100,aC(b.cy,50)/100]})),wave:aM("wave",$,(a,b)=>({uAmp:aC(b.amp,10),uLen:aC(b.length,120),uAng:aD(aC(b.angle)),uSpeed:aC(b.speed)})),ripple:aM("ripple",_,(a,b)=>({uAmp:aC(b.amp,6),uLen:aC(b.length,40),uSpeed:aC(b.speed)})),twirl:aM("twirl",aa,(a,b)=>({uAng:aD(aC(b.angle,180)),uR:aC(b.radius,60)/100})),bulge:aM("bulge",ab,(a,b)=>({uK:aC(b.amount,50)/100,uR:aC(b.radius,70)/100})),mosaic:aM("mosaic",ac,(a,b)=>({uShape:aC(b.shape),uSize:aC(b.size,12),uGap:aC(b.gap)/100})),chroma:aM("chroma",ad,(a,b)=>({uPx:aC(b.amount,6),uDist:aC(b.distortion)/100,uRadial:aC(b.radial,1)})),vhs:aM("vhs",ae,(a,b)=>({uPow:aC(b.power,55)/100,uBleed:aC(b.bleed,50)/100,uLines:aC(b.lines,40)/100})),material3d:(a,b,c,d)=>{if(!a.sdf)return b;let e=a.g.blur(a.sdf,(aC(c.shape)>0?2:.8)*Math.max(1,a.z)),f=aC(c.spin)>0?a.t*aC(c.spin)*.04:0,g=a.g.pass("mat3d",ag,a.W,a.H,{uSrc:b,uS3:e,uZ:a.z,uDepth:Math.min(aC(c.depth,40),2.6*a.stroke)*a.z,uBevel:Math.min(aC(c.bevel,6),.32*a.stroke)*a.z,uRx:aD(aC(c.rx,18)),uRy:aD(aC(c.ry,-24))+f,uPersp:aC(c.persp,40)/100,uMat:aC(c.material),uShape:aC(c.shape),uUseCol:aC(c.useColor),uCol:aB(c.color,"#ff5a36"),uEnv:aC(c.env),uLightA:aD(aC(c.light,220)),uRough:aC(c.rough,30)/100});if(a.g.release(e),d>=1)return g;let h=a.g.pass("mixAmt",ai,a.W,a.H,{uA:b,uB:g,uK:d});return a.g.release(g),h},genFill:aM("genFill",ah,(a,b)=>({uMode:aC(b.mode),uScale:aC(b.scale,100)/100,uWarp:aC(b.warp,50)/100,uGrain:aC(b.grain,20)/100,uMix:aC(b.keep)/100,uC1:aB(b.c1),uC2:aB(b.c2),uC3:aB(b.c3),uC4:aB(b.c4)})),crt:(a,b,c,d)=>{let e=a.g.blur(b,3*a.z),f=a.g.pass("crt",af,a.W,a.H,aL(a,b,d,{uB:e,uScan:aC(c.scan,55)/100,uMask:aC(c.mask,45)/100,uCurve:aC(c.curve,25)/100,uGlow:aC(c.glow,35)/100,uFlick:aC(c.speed)/100}));return a.g.release(e),f}};a.s(["ASCII_SETS",0,aN,"MATERIALS",0,aO,"effectiveAdjust",()=>aE,"forgetStroke",()=>aI,"fxPadding",()=>aF,"fxSpeed",()=>aG,"isActive",0,a=>{let b=aE(a);return!!((0,aA.migrateFx)(a.fx)?.some(a=>a.on)||Object.entries(b).some(([a,b])=>b&&"grainSize"!==a&&"vigFeather"!==a))},"renderFx",()=>aJ],85125)}];

//# sourceMappingURL=src_components_studio_fx_render_ts_0fe5f14c._.js.map