import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";


export type World = { setStill: (still: boolean) => void; stop: () => void };
type Shape = () => [number, number, number];
type Options = {
  canvas: HTMLCanvasElement;
  hold: HTMLButtonElement;
  /** One word per chapter, written by the particles; the last chapter is the sky. */
  words: string[];
  dir: "rtl" | "ltr";
  onStill: (still: boolean) => void;
};

/** Runs the night walk behind the page. Rejects when WebGL is unavailable. */
export async function startWorld({ canvas, hold, words, dir, onStill }: Options): Promise<World> {
  await Promise.race([
    document.fonts.load('700 100px "Aref Ruqaa"', words.join(" ")),
    new Promise((resolve) => setTimeout(resolve, 4000)),
  ]);
  const listeners = new AbortController();
  let stopped = false;
  const listen = (target: EventTarget, type: string, handler: (event: Event) => void) =>
    target.addEventListener(type, handler, { signal: listeners.signal, passive: /^(scroll|touch)/.test(type) });

  const sections = [...document.querySelectorAll<HTMLElement>("main section")];
  const links = [...document.querySelectorAll<HTMLAnchorElement>("header nav a")];
  const linked = links.map((a) => sections.findIndex((s) => a.hash === `#${s.id}`));
  const LAST = words.length; // the final chapter is the open sky
  const clamp = THREE.MathUtils.clamp, smooth = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp;
  const STEP = 22;          // distance between chapters
  const LAST_ARCH = -27;    // the corridor opens to the sky after this
  const phone = Math.min(innerWidth, innerHeight) < 600;
  const size = () => ({ w: canvas.clientWidth, h: canvas.clientHeight });
  const COUNT = phone ? 16000 : 42000;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  const backdrop = new THREE.Color("#050e24"); scene.background = backdrop;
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
        for(int i=0;i<3;i++){
          vec3 l=vec3(0.,5.2,-float(i)*22.)-vP;float d=length(l);
          float near=1.-min(abs(float(i)-uFocus),1.);
          float diff=max(dot(n,l/d),0.)*.85+.15;
          col+=(base*7.+line*vec3(.1,.22,.5)*2.)*diff*(.12+near*.5)*vec3(.55,.76,1.)/(1.+d*d*.06);
        }
        vec3 m=normalize(vec3(0.,14.,-190.)-vP);
        col+=base*max(dot(n,m),0.)*vec3(.6,.78,1.)*.45;
        col*=mix(.45,1.,smoothstep(0.,2.6,vP.y));
        float wave=uReveal*120.-(8.-vP.z)-length(vP.xy)*.25;
        float solid=smoothstep(-1.,4.,wave);
        float edge=exp(-wave*wave*.12)*step(.001,uReveal)*step(uReveal,.999);
        vec3 plan=uFog*.3+base*.1+line*vec3(.04,.11,.27);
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

  function pointed(w: number, spring: number, rise: number) {
    const p = new THREE.Path();
    p.moveTo(-w, 0); p.lineTo(-w, spring);
    p.bezierCurveTo(-w, spring + rise * .62, -w * .42, spring + rise * .82, 0, spring + rise);
    p.bezierCurveTo(w * .42, spring + rise * .82, w, spring + rise * .62, w, spring); p.lineTo(w, 0); p.closePath();
    return p;
  }
  function wall(halfWidth: number, height: number, openings: number[][], depth: number) {
    const s = new THREE.Shape();
    s.moveTo(-halfWidth, -.6); s.lineTo(halfWidth, -.6); s.lineTo(halfWidth, height); s.lineTo(-halfWidth, height); s.closePath();
    for (const [x, w, spring, rise] of openings) {
      const hole = new THREE.Path(pointed(w, spring, rise).getPoints(18).map((v) => new THREE.Vector2(v.x + x, v.y - .5)));
      s.holes.push(hole);
    }
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  }
  function add(geometry: THREE.BufferGeometry, x: number, y: number, z: number, turn = 0) {
    for (const object of [new THREE.Mesh(geometry, stone), new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 35), blueprint)]) {
      object.position.set(x, y, z); object.rotation.y = turn; scene.add(object);
    }
  }
  // Three nested frames give every arch its stepped moulding.
  const frames = [[4.9, 6.4, 4.6, 0], [4.45, 6.3, 4.3, .55], [4, 6.2, 4, 1.1]].map(([w, s, r, z]) => ({ geometry: wall(9.4, 21, [[0, w, s, r]], .55), dz: z }));
  for (let z = -5; z >= LAST_ARCH; z -= 11) for (const { geometry, dz } of frames) add(geometry, 0, 0, z - dz);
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
  const ripples = (water.material as THREE.ShaderMaterial).uniforms;
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0, -120); scene.add(water);

  /* Moon, framed by every arch from the first step. */
  const glow = (color: string, size: number, x: number, y: number, z: number, core: number) => {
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
  const moon = glow("#cfe0ff", 84, 0, 14, -175, .17);

  /* Light shafts falling between the arches. */
  const shaft = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...shared },
    vertexShader: `varying vec2 vUv;varying vec3 vP;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float uTime,uReveal;varying vec2 vUv;varying vec3 vP;void main(){float x=sin(vUv.x*3.1416);float band=.6+.4*sin(vUv.x*19.+uTime*.25+vP.z);float a=x*x*band*smoothstep(0.,.35,vUv.y)*smoothstep(1.,.7,vUv.y)*.045*uReveal*smoothstep(3.,11.,distance(cameraPosition,vP));gl_FragColor=vec4(vec3(.4,.65,1.)*a,1.);}`,
  });
  for (let z = 0; z > LAST_ARCH; z -= 11) for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 24), shaft); m.position.set(s * 5.4, 10, z + s); m.rotation.set(0, s * .35, s * -.32); scene.add(m);
  }

  /* The same light writes every chapter, then becomes the stars. */
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) * .8;
  function word(text: string, width: number, centre: number, height: number): Shape {
    const c = document.createElement("canvas"); c.width = 1400; c.height = 800;
    const x = c.getContext("2d", { willReadFrequently: true })!;
    x.font = '700 560px "Aref Ruqaa", serif'; x.direction = dir; x.textAlign = "center"; x.textBaseline = "middle"; const fit = Math.min(1, 1240 / x.measureText(text).width); x.font = `700 ${560 * fit}px "Aref Ruqaa", serif`; x.fillText(text, 700, 400);
    const d = x.getImageData(0, 0, 1400, 800).data, pts: number[][] = [];
    let l = 1400, r = 0, t = 800, b = 0;
    for (let j = 0; j < 800; j += 3) for (let i = 0; i < 1400; i += 3) if (d[(j * 1400 + i) * 4 + 3] > 128) { pts.push([i, j]); l = Math.min(l, i); r = Math.max(r, i); t = Math.min(t, j); b = Math.max(b, j); }
    const s = Math.min(width / (r - l || 1), height / (b - t || 1));
    return () => { const p = pts[Math.floor(rnd() * pts.length)] ?? [700, 400]; return [(p[0] + rnd() * 3 - (l + r) / 2) * s, centre - (p[1] + rnd() * 3 - (t + b) / 2) * s, gauss() * .5]; };
  }
  function sky(): [number, number, number] { const a = rnd() * Math.PI, R = 40 + rnd() * 70, h = rnd(); return [Math.cos(a) * R * 1.3, 1 + h * h * 60, -20 - Math.sin(a) * R]; }

  // Stars wait outside the corridor from the start.
  const stars = (() => {
    const g = new THREE.BufferGeometry(), n = phone ? 1500 : 3500, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const [x, y, z] = sky(); a.set([x * 1.8, y * 1.6 + 2, z - 145], i * 3); }
    g.setAttribute("position", new THREE.BufferAttribute(a, 3));
    const dots = new THREE.Points(g, new THREE.PointsMaterial({ color: "#a9c4f5", size: phone ? 1.6 : 1.4, sizeAttenuation: false, transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(dots); return dots;
  })();


  /* Only the two chapters being crossed are bound at a time, so any number of chapters fits. */
  const shapes = [...words.map((text, k) => (k ? word(text, 8.6, 8.1, 3.6) : word(text, 9.4, 5.6, 5.6))), sky].map((shape, k) => {
    const a = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) { const [x, y, z] = shape(); a.set([x, y, z - k * STEP], i * 3); }
    return new THREE.BufferAttribute(a, 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", shapes[0]); g.setAttribute("next", shapes[1]);
  g.setAttribute("seed", new THREE.BufferAttribute(Float32Array.from({ length: COUNT * 2 }, rnd), 2));
  const cloud = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { ...shared, uK: { value: 0 }, uF: { value: 0 }, uLast: { value: LAST }, uIn: { value: 0 }, uSize: { value: 1 }, uMouse: { value: new THREE.Vector3(0, -50, 0) }, uForce: { value: 0 }, uReach: { value: .55 }, uWave: { value: new THREE.Vector4(0, 0, 0, 9) } },
      vertexShader: `
        attribute vec3 next;attribute vec2 seed;uniform float uTime,uK,uF,uLast,uIn,uSize,uReveal;uniform vec3 uMouse;uniform vec4 uWave;uniform float uForce,uReach;varying float vA;varying float vHot;
        vec3 flow(vec3 p){return vec3(sin(p.y*.55+uTime*.35)+cos(p.z*.4-uTime*.2),sin(p.z*.5+uTime*.3)+cos(p.x*.6+uTime*.25),sin(p.x*.5-uTime*.3)+cos(p.y*.45+uTime*.2));}
        vec3 spin(vec3 p,float k,float a){float z=-k*22.;p.z-=z;float c=cos(a),s=sin(a);p.xz=mat2(c,-s,s,c)*p.xz;p.z+=z;return p;}
        void main(){
          float k=uK,f=uF;
          float t=smoothstep(seed.x*.38,.62+seed.x*.38,smoothstep(.02,.7,f));
          vec3 a=position,b=next;
          a=spin(a,k,sin(uTime*.3+k)*.12);b=spin(b,k+1.,k+1.>uLast-.5?0.:sin(uTime*.3+k+1.)*.12);
          vec3 p=mix(a,b,t);float mid=sin(t*3.1416);
          p.xy+=vec2(cos(t*7.+seed.y*6.283),sin(t*7.+seed.y*6.283))*mid*(.6+seed.x*2.2);
          p+=flow(p*.8+seed.y*3.)*(.03+mid*.8);
          p+=(vec3(seed.x-.5,seed.y-.35,fract(seed.x*7.)-.5)*vec3(26.,16.,20.)+flow(p))*(1.-uIn)*(1.-uIn);
          vec3 d=p-uMouse;float m=exp(-dot(d,d)*uReach)*uForce;p+=normalize(d+.001)*m*1.2;
          vec3 o=p-uWave.xyz;float q=length(o)-uWave.w*10.;float ring=exp(-q*q*1.1)*max(1.-uWave.w/1.7,0.);p+=normalize(o+.001)*ring*1.6;m+=ring*.8;
          p.y=max(p.y,.04);
          vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
          float big=step(.985,seed.y);
          gl_PointSize=clamp(uSize*(.55+seed.x*.9+big*2.2)/-v.z,1.,uSize*.2);
          vA=(.5+.5*sin(uTime*(1.+seed.x*2.)+seed.y*40.))*.45+.45;vA*=smoothstep(.5,3.,-v.z)*mix(.55,1.,uReveal);vHot=m+big*.5+mid*.25;
        }`,
      fragmentShader: `varying float vA;varying float vHot;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.1,r)*vA;gl_FragColor=vec4(mix(vec3(.42,.66,1.),vec3(1.),clamp(vHot,0.,1.))*a*.42,1.);}`,
  });
  const points = new THREE.Points(g, cloud);
  points.frustumCulled = false; scene.add(points);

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
    const { w, h } = size();
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); composer.setPixelRatio(ratio); composer.setSize(w, h);
    camera.aspect = w / h; camera.fov = w < h ? 62 : 45; camera.updateProjectionMatrix();
    cloud.uniforms.uSize.value = h * ratio * (w < h ? .062 : .058);
  }
  listen(window, "resize", () => { resize(); wake(); });

  /* Input */
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let still = reduced.matches, entered = scrollY > innerHeight * .35, holding = false, held = 0, reveal = 0, arrive = 0, progress = 0, time = 0, scrolled = -1e9, last = 0, frame = 0, slow = 0, frames60 = 0;
  // x, y steer the camera; px, py are where the light is pushed. A finger lets go of both when it lifts.
  const mouse = { x: 0, y: 0, sx: 0, sy: 0, px: 0, py: 0, hx: 0, hy: 0, active: false, touch: false, pressed: false, wave: 9 };
  const down = () => { holding = true; wake(); }, up = () => { holding = false; };
  listen(hold, "pointerdown", down); listen(window, "pointerup", up); listen(window, "pointercancel", up);
  listen(hold, "contextmenu", (e) => e.preventDefault());
  listen(hold, "click", (e) => { if ((e as MouseEvent).detail === 0) enter(); }); // keyboard and assistive technology
  // Until the visitor enters, a finger on the scene plays with the light instead of scrolling past the door.
  const guard = () => { canvas.style.touchAction = entered || still ? "" : "pinch-zoom"; };
  function enter() { entered = true; guard(); if (chapter() < .5) sections[1].scrollIntoView({ behavior: still ? "auto" : "smooth" }); wake(); }
  const point = (at: { clientX: number; clientY: number }) => {
    const { w, h } = size();
    mouse.x = mouse.px = (at.clientX / w) * 2 - 1; mouse.y = mouse.py = 1 - (at.clientY / h) * 2; mouse.active = true; wake();
  };
  listen(window, "pointermove", (event) => { const e = event as PointerEvent; if (e.pointerType !== "touch") { mouse.touch = false; point(e); } });
  listen(window, "pointerdown", (event) => { const e = event as PointerEvent; mouse.touch = e.pointerType === "touch"; point(e); mouse.hx = mouse.px; mouse.hy = mouse.py; mouse.pressed = true; });
  // Browsers stop sending pointer events once a swipe scrolls the page; touch events keep coming.
  listen(window, "touchmove", (event) => { mouse.touch = true; point((event as TouchEvent).touches[0]); });
  const release = (event: Event) => { if (!(event as TouchEvent).touches.length) { mouse.active = false; mouse.x = mouse.y = 0; } };
  listen(window, "touchend", release); listen(window, "touchcancel", release);
  listen(window, "scroll", () => { if (!entered && scrollY > innerHeight * .35) { entered = true; guard(); } scrolled = performance.now(); wake(); });
  // Captions are fixed, so focusing one by keyboard has to move the page to its chapter.
  listen(document, "focusin", (event) => {
    const i = sections.findIndex((s) => s.contains(event.target as Node));
    if (i >= 0 && i !== Math.round(chapter())) sections[i].scrollIntoView({ behavior: "instant" });
  });
  function setStill(value: boolean) { still = value; guard(); frames60 = slow = 0; onStill(still); wake(); }
  listen(reduced, "change", () => setStill(reduced.matches));

  function chapter() { // continuous position: 0 at the name, 4 at the end
    let p = 0; const y = scrollY + innerHeight * .5;
    sections.forEach((s, i) => { if (i && y > s.offsetTop - innerHeight * .5) p = i - 1 + clamp((y - s.offsetTop + innerHeight * .5) / innerHeight, 0, 1); });
    return p;
  }
  let shown = -2;
  function caption(p: number) {
    const i = Math.round(p), near = Math.abs(p - i) < .16 ? i : -1; if (near === shown) return; shown = near;
    sections.forEach((s, k) => s.toggleAttribute("data-away", k !== near));
    const here = linked.findLastIndex((at) => at <= i);
    links.forEach((a, k) => k === here ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  }

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(), hit = new THREE.Vector3(), front = new THREE.Vector3(0, 0, 1), v2 = new THREE.Vector2();
  let gaveUp = false;
  function draw(now: number) {
    frame = 0; const raw = (now - last) / 1000; last = now; const dt = Math.min(raw, .05);
    if (!still) time += dt;
    held = clamp(held + (holding ? dt / 1.5 : -dt / .7), 0, 1);
    if (held >= 1) { holding = false; enter(); }
    hold.style.setProperty("--p", held.toFixed(3));
    const revealTo = entered ? 1 : held * .16, ease = still ? 1 : 1 - Math.exp(-dt * 5);
    reveal = still ? revealTo : reveal + clamp(revealTo - reveal, -dt * .5, dt * .42);
    arrive = still ? 1 : Math.min(arrive + dt / 2.4, 1);
    // Between chapters the scene follows the finger; once scrolling rests it settles on the nearest one.
    const moving = now - scrolled < 220, p = chapter(), target = still || !moving ? Math.round(p) : p, before = progress; progress += (target - progress) * (still ? 1 : 1 - Math.exp(-dt * 3.4)); caption(target);
    const speed = still ? 0 : Math.min(Math.abs(progress - before) / Math.max(dt, .001), 1);
    mouse.sx += (mouse.x - mouse.sx) * ease; mouse.sy += (mouse.y - mouse.sy) * ease;

    const { w, h } = size(), wide = w > h, k = Math.min(Math.floor(progress), LAST - 1), f = progress - k, along = k + smooth(f, .15, 1);
    const dist = wide ? 15 : 17;
    camera.position.set(mouse.sx * .7 * (still ? 0 : 1) + Math.sin(along * 3.1416) * .8, (wide ? 4.3 : 3.6) + mouse.sy * .35 * (still ? 0 : 1) + Math.sin(time * .4) * .08, dist - along * STEP);
    camera.lookAt(camera.position.x * .3, wide ? 5 : 4.4, dist - along * STEP - 15);
    camera.rotation.z += (target - progress) * -.03;

    shared.uTime.value = time; shared.uReveal.value = reveal; shared.uFocus.value = along;
    backdrop.copy(shared.uFog.value).multiplyScalar(lerp(.35, 1, reveal));
    ripples.uTime.value = time; ripples.uReveal.value = reveal; lens.uniforms.uSpeed.value = speed;
    moon.position.z = camera.position.z - lerp(190, 102, along / LAST); water.position.z = camera.position.z - 135; stars.position.z = camera.position.z - 15;
    if (g.getAttribute("position") !== shapes[k]) { g.setAttribute("position", shapes[k]); g.setAttribute("next", shapes[k + 1]); }
    const u = cloud.uniforms; u.uK.value = k; u.uF.value = f; u.uIn.value = 1 - (1 - arrive) ** 3;
    if (!still) {
      const follow = 1 - Math.exp(-dt * 14); mouse.hx += (mouse.px - mouse.hx) * follow; mouse.hy += (mouse.py - mouse.hy) * follow;
      camera.updateMatrixWorld(); ray.setFromCamera(v2.set(mouse.hx, mouse.hy), camera); plane.set(front, along * STEP);
      if (ray.ray.intersectPlane(plane, hit)) u.uMouse.value.copy(hit);
      if (mouse.pressed) { u.uWave.value.set(hit.x, hit.y, hit.z, 0); mouse.wave = 0; }
      mouse.wave = Math.min(mouse.wave + dt, 9);
    }
    mouse.pressed = false; u.uWave.value.w = still ? 9 : mouse.wave; u.uReach.value = mouse.touch ? .22 : .55;
    u.uForce.value += ((mouse.active && !still ? (mouse.touch ? 1.45 : 1) : 0) - u.uForce.value) * (still ? 1 : 1 - Math.exp(-dt * (mouse.active ? 9 : 2.5)));
    composer.render();

    // Devices that cannot keep up lose resolution, then bloom, then continuous motion.
    if (raw < 1 && !still) {
      frames60++; slow += raw;
      if (frames60 === 50) {
        const average = slow / 50; frames60 = slow = 0;
        if (average > .026 && ratio > .7) { ratio = Math.max(ratio * .8, .7); resize(); }
        else if (average > .034 && bloom.enabled) bloom.enabled = false;
        else if (average > .07 && !gaveUp) { gaveUp = true; setStill(true); }
      }
    }
    if (!still || moving || holding || held > 0 || Math.abs(target - progress) > .001 || reveal !== revealTo) wake();
  }
  function wake() { if (!frame && !stopped && !document.hidden) frame = requestAnimationFrame(draw); }
  listen(document, "visibilitychange", () => { last = performance.now(); wake(); });

  resize(); setStill(still); last = performance.now(); wake();
  return {
    setStill,
    stop() {
      stopped = true; cancelAnimationFrame(frame); listeners.abort();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.LineSegments) { object.geometry.dispose(); (object.material as THREE.Material).dispose(); }
      });
      water.dispose(); composer.dispose(); renderer.dispose();
    },
  };
}
