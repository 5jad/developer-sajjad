import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const $ = (id) => document.getElementById(id);
const canvas = $("world"), hold = $("hold"), motionButton = $("motion");
const sections = [...document.querySelectorAll("main section")];
const clamp = THREE.MathUtils.clamp, smooth = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp;
const STEP = 22;          // distance between chapters
const LAST_ARCH = -71;    // the corridor opens to the sky after this
const phone = Math.min(innerWidth, innerHeight) < 600;
const COUNT = phone ? 16000 : 42000;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
scene.background = new THREE.Color("#050e24");
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 400);

const shared = { uTime: { value: 0 }, uReveal: { value: 0 }, uFocus: { value: 0 }, uFog: { value: new THREE.Color("#071a3f") } };

/* Stone: carved star tiles, light from each chapter's particles, fog, and the wave that turns blueprint into matter. */
const stone = new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  uniforms: { ...shared },
  vertexShader: `varying vec3 vP;varying vec3 vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `
    uniform float uTime,uReveal,uFocus;uniform vec3 uFog;varying vec3 vP;varying vec3 vN;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
    float star(vec2 p){p=abs(fract(p)-.5);float a=max(p.x,p.y),b=(p.x+p.y)*.7071;return min(a,b);}
    void main(){
      vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
      vec2 uv=abs(n.x)>.6?vP.zy:abs(n.y)>.6?vP.xz:vP.xy;
      float grain=noise(uv*3.)*.5+noise(uv*14.)*.3+noise(uv*48.)*.2;
      float s=star(uv*.62);float px=fwidth(s)*1.2;
      float line=1.-smoothstep(.012,.012+px,abs(s-.33));line+=.6*(1.-smoothstep(.008,.008+px,abs(s-.2)));
      line*=1.-smoothstep(.02,.12,px);
      vec3 base=mix(vec3(.035,.085,.2),vec3(.075,.16,.34),grain);
      vec3 col=base*.12;
      for(int i=0;i<5;i++){
        vec3 l=vec3(0.,5.2,-float(i)*22.)-vP;float d=length(l);
        float near=1.-min(abs(float(i)-uFocus),1.);
        float diff=max(dot(n,l/d),0.)*.85+.15;
        col+=(base*7.+line*vec3(.1,.22,.5)*2.)*diff*(.12+near*.5)*vec3(.55,.76,1.)/(1.+d*d*.06);
      }
      vec3 m=normalize(vec3(0.,14.,-175.)-vP);
      col+=base*max(dot(n,m),0.)*vec3(.6,.78,1.)*.45;
      col*=mix(.45,1.,smoothstep(0.,2.6,vP.y));
      float wave=uReveal*120.-(8.-vP.z)-length(vP.xy)*.25;
      float solid=smoothstep(-1.,4.,wave);
      float edge=exp(-wave*wave*.12)*step(.001,uReveal)*step(uReveal,.999);
      vec3 plan=line*vec3(.05,.13,.32);
      col=mix(plan,col,solid)+edge*(line*vec3(.6,1.2,2.6)+vec3(.03,.09,.24));
      float fog=1.-exp(-pow(distance(cameraPosition,vP)*.0125,1.6));
      gl_FragColor=vec4(mix(col,uFog*mix(.35,1.,solid),fog),1.);
    }`,
});
const blueprint = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...shared },
  vertexShader: `varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform float uReveal;varying vec3 vP;void main(){float wave=uReveal*120.-(8.-vP.z);float a=mix(.55,.1,smoothstep(0.,5.,wave));a*=exp(-distance(cameraPosition,vP)*.018);gl_FragColor=vec4(vec3(.35,.62,1.)*a,1.);}`,
});

function pointed(w, spring, rise) {
  const p = new THREE.Path();
  p.moveTo(-w, 0); p.lineTo(-w, spring);
  p.bezierCurveTo(-w, spring + rise * .62, -w * .42, spring + rise * .82, 0, spring + rise);
  p.bezierCurveTo(w * .42, spring + rise * .82, w, spring + rise * .62, w, spring); p.lineTo(w, 0); p.closePath();
  return p;
}
function wall(halfWidth, height, openings, depth) {
  const s = new THREE.Shape();
  s.moveTo(-halfWidth, -.6); s.lineTo(halfWidth, -.6); s.lineTo(halfWidth, height); s.lineTo(-halfWidth, height); s.closePath();
  for (const [x, w, spring, rise] of openings) {
    const hole = new THREE.Path(pointed(w, spring, rise).getPoints(18).map((v) => new THREE.Vector2(v.x + x, v.y - .5)));
    s.holes.push(hole);
  }
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
}
function add(geometry, x, y, z, turn = 0) {
  for (const object of [new THREE.Mesh(geometry, stone), new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 35), blueprint)]) {
    object.position.set(x, y, z); object.rotation.y = turn; scene.add(object);
  }
}
// Three nested frames give every arch its stepped moulding.
const frames = [[4.9, 6.4, 4.6, 0], [4.45, 6.3, 4.3, .55], [4, 6.2, 4, 1.1]].map(([w, s, r, z]) => [wall(9.4, 21, [[0, w, s, r]], .55), z]);
for (let z = -5; z >= LAST_ARCH; z -= 11) for (const [g, dz] of frames) add(g, 0, 0, z - dz);
const side = wall(5.5, 21, [[-2.6, 1.7, 4.6, 2.6], [2.6, 1.7, 4.6, 2.6]], .8);
const sideBack = wall(5.5, 21, [], .2);
for (let z = 12; z > LAST_ARCH; z -= 11) for (const s of [-1, 1]) {
  add(side, s * 9.2, 0, z - .5, (s * -Math.PI) / 2);
  const back = new THREE.Mesh(sideBack, stone); back.position.set(s * 12.5, 0, z - .5); back.rotation.y = (s * -Math.PI) / 2; scene.add(back);
}

/* Water: a real planar reflection broken up by moving ripples. */
const water = new Reflector(new THREE.PlaneGeometry(500, 420), {
  textureWidth: phone ? 384 : 1024, textureHeight: phone ? 768 : 640, multisample: 0,
  shader: {
    name: "Water",
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTime: { value: 0 }, uReveal: { value: 0 }, uFog: { value: new THREE.Color("#071a3f") } },
    vertexShader: `uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 vP;void main(){vUv=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform sampler2D tDiffuse;uniform float uTime,uReveal;uniform vec3 uFog;varying vec4 vUv;varying vec3 vP;
      float w(vec2 p){return sin(p.x*1.7+uTime*.7+sin(p.y*1.1))*.5+sin(p.y*2.9-uTime*.9+sin(p.x*2.3))*.3+sin((p.x+p.y)*6.1+uTime*1.3)*.2;}
      void main(){vec2 p=vP.xz;float e=.06;vec2 g=vec2(w(p+vec2(e,0))-w(p-vec2(e,0)),w(p+vec2(0,e))-w(p-vec2(0,e)))/(2.*e);
        float d=distance(cameraPosition,vP);vec2 uv=vUv.xy/vUv.w+g*vec2(.0035,.007);
        vec3 r=texture2D(tDiffuse,uv).rgb*.5+texture2D(tDiffuse,uv+vec2(0.,.006)).rgb*.3+texture2D(tDiffuse,uv-vec2(0.,.006)).rgb*.2;
        vec3 v=normalize(cameraPosition-vP);float f=mix(.35,1.,pow(1.-max(v.y,0.),4.));
        vec3 c=vec3(.004,.014,.04)+r*f*mix(.35,.9,uReveal);
        gl_FragColor=vec4(mix(c,uFog*mix(.35,1.,uReveal),1.-exp(-pow(d*.009,2.))),1.);}`,
  },
});
water.rotation.x = -Math.PI / 2; water.position.set(0, 0, -120); scene.add(water);

/* Moon, framed by every arch from the first step. */
const glow = (color, size, x, y, z, core) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...shared, uColor: { value: new THREE.Color(color) }, uCore: { value: core } },
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform vec3 uColor;uniform float uCore,uReveal;varying vec2 vUv;
      float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){vec2 p=vUv*2.-1.;float r=length(p);float disc=(1.-smoothstep(uCore-.006,uCore+.006,r))*step(.001,uCore);
      float sea=n(p*22.+3.)*.6+n(p*48.)*.4;float halo=pow(max(1.-r,0.),3.);
      gl_FragColor=vec4(uColor*(disc*mix(.75,1.25,sea)*1.25+halo*.32)*mix(.4,1.,uReveal),1.);}`,
  }));
  m.position.set(x, y, z); scene.add(m); return m;
};
glow("#cfe0ff", 84, 0, 14, -175, .17);

/* Light shafts falling between the arches. */
const shaft = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...shared },
  vertexShader: `varying vec2 vUv;varying vec3 vP;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform float uTime,uReveal;varying vec2 vUv;varying vec3 vP;void main(){float x=sin(vUv.x*3.1416);float band=.6+.4*sin(vUv.x*19.+uTime*.25+vP.z);float a=x*x*band*smoothstep(0.,.35,vUv.y)*smoothstep(1.,.7,vUv.y)*.045*uReveal*smoothstep(3.,11.,distance(cameraPosition,vP));gl_FragColor=vec4(vec3(.4,.65,1.)*a,1.);}`,
});
for (let z = 0; z > LAST_ARCH; z -= 11) for (const s of [-1, 1]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 24), shaft); m.position.set(s * 5.4, 10, z + s); m.rotation.set(0, s * .35, s * -.32); scene.add(m);
}

/* Particle shapes, one per chapter. */
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const gauss = () => (rnd() + rnd() + rnd() - 1.5) * .8;
function nameShape() {
  const c = document.createElement("canvas"); c.width = 1400; c.height = 800;
  const x = c.getContext("2d", { willReadFrequently: true });
  x.font = '700 560px "Aref Ruqaa", serif'; x.direction = "rtl"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("سجاد", 700, 400);
  const d = x.getImageData(0, 0, 1400, 800).data, pts = [];
  let l = 1400, r = 0, t = 800, b = 0;
  for (let j = 0; j < 800; j += 3) for (let i = 0; i < 1400; i += 3) if (d[(j * 1400 + i) * 4 + 3] > 128) { pts.push([i, j]); l = Math.min(l, i); r = Math.max(r, i); t = Math.min(t, j); b = Math.max(b, j); }
  const s = 9.4 / (r - l || 1);
  return () => { const p = pts[Math.floor(rnd() * pts.length)] ?? [700, 400]; return [(p[0] + rnd() * 3 - (l + r) / 2) * s, 5.6 - (p[1] + rnd() * 3 - (t + b) / 2) * s, gauss() * .5]; };
}
function palm() {
  const k = rnd();
  if (k < .2) { const h = rnd(), a = rnd() * 6.283, ring = .26 + .07 * Math.abs(Math.sin(h * 46)) + (1 - h) ** 4 * .4; return [Math.cos(a) * ring + Math.sin(h * 2) * .35, .2 + h * 6.6, Math.sin(a) * ring]; }
  if (k < .27) { const a = Math.floor(rnd() * 9) * .7, h = rnd() ** .6; return [Math.cos(a) * h * 3 + gauss() * .1, .1 + (1 - h) * .5, Math.sin(a) * h * 3 + gauss() * .1]; }
  if (k < .32) { const a = Math.floor(rnd() * 5) * 1.257; return [.35 + Math.cos(a) * .6 + gauss() * .22, 6.1 + gauss() * .5, Math.sin(a) * .6 + gauss() * .22]; }
  const f = Math.floor(rnd() * 26), a = f * 2.4, up = .25 + ((f * 7) % 11) / 11, u = rnd() ** .75, len = 3.4 + ((f * 5) % 7) * .14;
  const out = u * len, y = 6.8 + Math.sin(u * 2.3) * up * 1.9 - u * u * (2.7 - up * 1.4);
  const leaf = (rnd() * 2 - 1) * Math.sin(Math.min(u * 1.12, 1) * 3.1416) * .85, droop = -Math.abs(leaf) * .55;
  return [.35 + Math.cos(a) * out - Math.sin(a) * leaf, y + droop, Math.sin(a) * out + Math.cos(a) * leaf];
}
function database() {
  const k = rnd(), a = rnd() * 6.283;
  if (k < .16) { const o = Math.floor(rnd() * 3), R = 4 + o * .35, tilt = .35 + o * .5; return [Math.cos(a) * R, 5 + Math.sin(a) * R * Math.sin(tilt) * .5, Math.sin(a) * R * Math.cos(tilt)]; }
  const n = Math.floor(rnd() * 3), y = 2.6 + n * 1.9;
  if (k < .55) { const row = Math.floor(rnd() * 9) / 8; return [Math.cos(a) * 2.5, y + row * 1.35, Math.sin(a) * 2.5]; }
  const R = Math.ceil(rnd() * 7) / 7 * 2.5; return [Math.cos(a) * R, y + (rnd() < .5 ? 0 : 1.35), Math.sin(a) * R];
}
function khatam() {
  const q = Math.floor(rnd() * 2), scale = [1, .72, .4][Math.floor(rnd() * 3)] * 3.5, e = Math.floor(rnd() * 4), t = rnd() * 2 - 1;
  const [x, y] = [[t, 1], [1, t], [t, -1], [-1, t]][e], c = Math.cos(q * .7854), s = Math.sin(q * .7854);
  return [(x * c - y * s) * scale + gauss() * .05, 5.4 + (x * s + y * c) * scale + gauss() * .05, (rnd() < .5 ? -1 : 1) * (.25 + (3.5 - scale) * .25) + gauss() * .06];
}
function sky() { const a = rnd() * Math.PI, R = 40 + rnd() * 70, h = rnd(); return [Math.cos(a) * R * 1.3, 1 + h * h * 60, -20 - Math.sin(a) * R]; }

let points;
function buildPoints() {
  const shapes = [nameShape(), palm, database, khatam, sky], g = new THREE.BufferGeometry();
  shapes.forEach((shape, k) => {
    const a = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) { const [x, y, z] = shape(); a.set([x, y, z - k * STEP], i * 3); }
    g.setAttribute(k ? `s${k}` : "position", new THREE.BufferAttribute(a, 3));
  });
  g.setAttribute("seed", new THREE.BufferAttribute(Float32Array.from({ length: COUNT * 2 }, rnd), 2));
  points = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...shared, uP: { value: 0 }, uIn: { value: 0 }, uSize: { value: 1 }, uMouse: { value: new THREE.Vector3(0, -50, 0) } },
    vertexShader: `
      attribute vec3 s1,s2,s3,s4;attribute vec2 seed;uniform float uTime,uP,uIn,uSize,uReveal;uniform vec3 uMouse;varying float vA;varying float vHot;
      vec3 pick(float k){return k<.5?position:k<1.5?s1:k<2.5?s2:k<3.5?s3:s4;}
      vec3 flow(vec3 p){return vec3(sin(p.y*.55+uTime*.35)+cos(p.z*.4-uTime*.2),sin(p.z*.5+uTime*.3)+cos(p.x*.6+uTime*.25),sin(p.x*.5-uTime*.3)+cos(p.y*.45+uTime*.2));}
      vec3 spin(vec3 p,float k,float a){float z=-k*22.;p.z-=z;float c=cos(a),s=sin(a);p.xz=mat2(c,-s,s,c)*p.xz;p.z+=z;return p;}
      void main(){
        float k=min(floor(uP),3.),f=uP-k;
        float t=smoothstep(seed.x*.38,.62+seed.x*.38,smoothstep(.12,.9,f));
        vec3 a=pick(k),b=pick(k+1.);
        a=spin(a,k,k<.5?sin(uTime*.3)*.12:k>2.5?sin(uTime*.25)*.5:uTime*.12);b=spin(b,k+1.,k+1.>3.5?0.:k+1.>2.5?sin(uTime*.25)*.5:uTime*.12);
        vec3 p=mix(a,b,t);float mid=sin(t*3.1416);
        p.xy+=vec2(cos(t*7.+seed.y*6.283),sin(t*7.+seed.y*6.283))*mid*(.6+seed.x*2.2);
        p+=flow(p*.8+seed.y*3.)*(.03+mid*.8);
        p+=(vec3(seed.x-.5,seed.y-.35,fract(seed.x*7.)-.5)*vec3(26.,16.,20.)+flow(p))*(1.-uIn)*(1.-uIn);
        vec3 d=p-uMouse;float m=exp(-dot(d,d)*.55);p+=normalize(d+.001)*m*1.1;
        p.y=max(p.y,.04);
        vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
        float big=step(.985,seed.y);
        gl_PointSize=clamp(uSize*(.55+seed.x*.9+big*2.2)/-v.z,1.,uSize*.2);
        vA=(.5+.5*sin(uTime*(1.+seed.x*2.)+seed.y*40.))*.45+.45;vA*=smoothstep(.5,3.,-v.z)*mix(.55,1.,uReveal);vHot=m+big*.5+mid*.25;
      }`,
    fragmentShader: `varying float vA;varying float vHot;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.1,r)*vA;gl_FragColor=vec4(mix(vec3(.42,.66,1.),vec3(1.),clamp(vHot,0.,1.))*a*.42,1.);}`,
  }));
  points.frustumCulled = false; scene.add(points);
}

/* Lens: bloom, a slight colour split at the edges, vignette and grain. */
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .42, .6, .6); composer.addPass(bloom);
composer.addPass(new OutputPass());
const lens = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: shared.uTime, uSpeed: { value: 0 } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader: `uniform sampler2D tDiffuse;uniform float uTime,uSpeed;varying vec2 vUv;void main(){vec2 c=vUv-.5;float r=dot(c,c);vec2 o=c*r*(.012+uSpeed*.05);vec3 col=vec3(texture2D(tDiffuse,vUv+o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-o).b);col*=1.-r*.75;col+=(fract(sin(dot(vUv*vec2(812.,733.)+fract(uTime),vec2(12.9898,78.233)))*43758.5)-.5)*.022;gl_FragColor=vec4(col,1.);}`,
}); composer.addPass(lens);

let ratio = Math.min(devicePixelRatio, phone ? 1.5 : 1.5);
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); composer.setPixelRatio(ratio); composer.setSize(w, h);
  camera.aspect = w / h; camera.fov = w < h ? 62 : 45; camera.updateProjectionMatrix();
  if (points) points.material.uniforms.uSize.value = h * ratio * (w < h ? .062 : .058);
}
addEventListener("resize", () => { resize(); wake(); });

/* Input */
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let still = reduced.matches, entered = false, holding = false, held = 0, reveal = 0, arrive = 0, progress = 0, time = 0, last = 0, frame = 0;
const mouse = { x: 0, y: 0, sx: 0, sy: 0, on: false };
const down = () => { holding = true; wake(); }, up = () => { holding = false; };
hold.addEventListener("pointerdown", down); addEventListener("pointerup", up); addEventListener("pointercancel", up);
hold.addEventListener("contextmenu", (e) => e.preventDefault());
hold.addEventListener("click", (e) => { if (e.detail === 0) enter(); });
function enter() { if (entered) return; entered = true; held = 1; if (scrollY < 10) $("roots").scrollIntoView({ behavior: still ? "auto" : "smooth" }); wake(); }
addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" || e.buttons) { mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = 1 - (e.clientY / innerHeight) * 2; mouse.on = true; wake(); } });
addEventListener("scroll", () => { if (scrollY > 40) entered = true; wake(); }, { passive: true });
function setStill(value) { still = value; motionButton.setAttribute("aria-pressed", String(still)); motionButton.textContent = still ? "شغّل الحركة" : "أوقف الحركة"; wake(); }
motionButton.addEventListener("click", () => setStill(!still)); reduced.addEventListener("change", () => setStill(reduced.matches));

function chapter() { // continuous position: 0 at the name, 4 at the end
  let p = 0; const y = scrollY + innerHeight * .5;
  sections.forEach((s, i) => { if (i && y > s.offsetTop - innerHeight * .5) p = i - 1 + clamp((y - s.offsetTop + innerHeight * .5) / innerHeight, 0, 1); });
  return p;
}
let shown = -1;
const links = [...document.querySelectorAll("nav a")];
function caption(p) {
  const i = Math.round(p), near = Math.abs(p - i) < .3 ? i : -1; if (near === shown) return; shown = near;
  sections.forEach((s, k) => s.classList.toggle("off", k !== near));
  links.forEach((a, k) => k + 1 === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
}

const ray = new THREE.Raycaster(), plane = new THREE.Plane(), hit = new THREE.Vector3(), v2 = new THREE.Vector2();
let slow = 0, frames60 = 0;
function draw(now) {
  frame = 0; const raw = (now - last) / 1000; last = now; const dt = Math.min(raw, .05);
  if (!still) time += dt;
  if (!entered) { held = clamp(held + (holding ? dt / 1.5 : -dt / .7), 0, 1); if (held >= 1) enter(); }
  hold.style.setProperty("--p", held.toFixed(3));
  const revealTo = entered ? 1 : held * .16, ease = still ? 1 : 1 - Math.exp(-dt * 5);
  reveal = still ? revealTo : reveal + clamp(revealTo - reveal, -dt * .5, dt * .42);
  arrive = still ? 1 : Math.min(arrive + dt / 2.4, 1);
  const target = chapter(), before = progress; progress += (target - progress) * (still ? 1 : 1 - Math.exp(-dt * 3.4)); caption(target);
  const speed = Math.min(Math.abs(progress - before) / Math.max(dt, .001), 1);
  mouse.sx += (mouse.x - mouse.sx) * ease; mouse.sy += (mouse.y - mouse.sy) * ease;

  const wide = innerWidth > innerHeight, k = Math.min(Math.floor(progress), 3), f = progress - k, along = k + smooth(f, 0, 1);
  const away = smooth(progress, 0, 1) * (1 - smooth(progress, 3.3, 4)), dist = wide ? 15 : 17;
  camera.position.set(mouse.sx * .7 * (still ? 0 : 1) + Math.sin(along * 3.1416) * .8, (wide ? 4.3 : 3.6) + mouse.sy * .35 * (still ? 0 : 1) + Math.sin(time * .4) * .08, dist - along * STEP);
  // Turn a little so the form sits beside the text on wide screens, above it on phones.
  camera.lookAt(camera.position.x * .3 + (wide ? away * 3.3 : 0), wide ? 5 : lerp(4.4, 2.2, away), dist - along * STEP - 15);
  camera.rotation.z += (target - progress) * -.03;

  shared.uTime.value = time; shared.uReveal.value = reveal; shared.uFocus.value = along;
  scene.background.copy(shared.uFog.value).multiplyScalar(lerp(.35, 1, reveal));
  water.material.uniforms.uTime.value = time; water.material.uniforms.uReveal.value = reveal; lens.uniforms.uSpeed.value = speed;
  const u = points.material.uniforms; u.uP.value = progress; u.uIn.value = 1 - (1 - arrive) ** 3;
  if (mouse.on && !still) { camera.updateMatrixWorld(); ray.setFromCamera(v2.set(mouse.sx, mouse.sy), camera); plane.set(new THREE.Vector3(0, 0, 1), along * STEP); if (ray.ray.intersectPlane(plane, hit)) u.uMouse.value.copy(hit); }
  composer.render();

  // Drop resolution on devices that cannot keep up.
  if (raw < .2) { frames60++; slow += raw; if (frames60 === 50) { if (slow / 50 > .026 && ratio > .7) { ratio = Math.max(ratio * .8, .7); resize(); } frames60 = slow = 0; } }
  if (!still || Math.abs(target - progress) > .001 || reveal !== revealTo) wake();
}
function wake() { if (!frame && points && !document.hidden) frame = requestAnimationFrame(draw); }
document.addEventListener("visibilitychange", () => { last = performance.now(); wake(); });

setStill(still);
await Promise.race([document.fonts.load('700 100px "Aref Ruqaa"', "سجاد"), new Promise((r) => setTimeout(r, 4000))]);
buildPoints(); resize(); last = performance.now(); wake();
