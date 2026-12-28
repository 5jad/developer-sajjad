import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

import { NAME_COLUMNS, NAME_OUTLINES, NAME_ROWS, nameCells } from "@/lib/kufic-name";

/** Layer order matches the captions: interface, gateway, application, data. */
const LAYERS = 4;
const INTRO_MS = 2800;
const NAME_YAW = 0.3;
const PITCH = 0.19;

type Layer = { group: THREE.Group; body: THREE.MeshStandardMaterial; glow: THREE.MeshStandardMaterial };

export type SystemScene = { setProgress(value: number): void; setPointer(x: number, y: number): void; dispose(): void };

/**
 * The name "سجاد" stands as a brass sculpture. On scroll its blocks come apart and
 * land as the floors of a four-layer system. Frames are drawn only while something moves:
 * the short intro, scrolling and the pointer. Nothing loops on its own.
 */
export function createSystemScene(canvas: HTMLCanvasElement, options: { rtl: boolean; still: boolean }): SystemScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = environment;
  scene.environmentIntensity = 0.85;

  const key = new THREE.DirectionalLight("#dbe6ff", 2.3);
  key.position.set(6, 14, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 9, bottom: -9, far: 40 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  const warm = new THREE.PointLight("#d9ae5f", 90, 24);
  warm.position.set(-7, -1, 5);
  const rim = new THREE.DirectionalLight("#5a93ff", 2.4);
  rim.position.set(-6, 4, -8);
  scene.add(key, warm, rim);

  const brass = new THREE.MeshStandardMaterial({ color: "#e0b566", metalness: 0.75, roughness: 0.34 });
  const layers = [buildInterface, buildGateway, buildApplication, buildData].map((build) => {
    const layer: Layer = {
      group: new THREE.Group(),
      body: new THREE.MeshStandardMaterial({ color: "#1d437f", metalness: 0.55, roughness: 0.36 }),
      glow: new THREE.MeshStandardMaterial({ color: "#a9c6f5", emissive: "#3f74d0", emissiveIntensity: 0.4, roughness: 0.4 }),
    };
    const slab = new THREE.MeshStandardMaterial({ color: "#0f2850", metalness: 0.7, roughness: 0.3 });
    layer.group.add(box(6, 0.2, 6, slab, 0, -0.16, 0, 0.08), box(6.08, 0.05, 6.08, brass, 0, -0.27, 0, 0.02));
    build(layer, brass);
    scene.add(layer.group);
    return layer;
  });

  // The request: a brass line through the tower with a packet that follows the scroll.
  const line = box(0.05, 1, 0.05, brass, 3.25, 0, 3.25, 0.01);
  const packet = box(0.34, 0.34, 0.34, new THREE.MeshStandardMaterial({ color: "#ffd98c", emissive: "#d9ae5f", emissiveIntensity: 1.6 }), 3.25, 0, 3.25, 0.05);
  scene.add(line, packet);

  const name = createName(brass);
  scene.add(name.blocks, name.setting);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  const target = { progress: 0, x: 0, y: 0, hover: 0 };
  const now = { ...target };
  const started = performance.now();
  let frame = 0;
  let last = started;

  function draw(time: number) {
    frame = 0;
    const dt = Math.min((time - last) / 1000, 0.05);
    last = time;
    const ease = options.still ? 1 : 1 - Math.exp(-6 * dt);
    let moving = false;
    for (const k of ["progress", "x", "y", "hover"] as const) {
      now[k] += (target[k] - now[k]) * ease;
      if (Math.abs(target[k] - now[k]) > 0.0005) moving = true;
    }
    const linear = options.still ? 1 : Math.min(Math.max((time - started) / INTRO_MS, 0), 1);
    const intro = 1 - (1 - linear) ** 4;

    const open = THREE.MathUtils.smoothstep(now.progress, 0, 1);
    const built = Math.max(THREE.MathUtils.smoothstep(now.progress, 0.55, 1), 0.0001);
    const gap = 2.4 + open;
    const heights = layers.map((_, i) => ((LAYERS - 1) / 2 - i) * gap);
    const active = THREE.MathUtils.clamp(now.progress - 1, 0, LAYERS - 1);
    layers.forEach((layer, i) => {
      const focus = 1 - Math.min(Math.abs(active - i), 1);
      const lit = THREE.MathUtils.lerp(0.55, focus, open);
      layer.group.position.y = heights[i];
      layer.group.visible = built > 0.001;
      layer.group.scale.set(0.9 + built * 0.1, built, 0.9 + built * 0.1);
      layer.glow.emissiveIntensity = 0.08 + lit * 0.55;
      layer.body.color.set("#16336a").lerp(new THREE.Color("#2f64b4"), lit);
    });

    // Pointer position on the plane of the name, which sits off-centre on wide screens.
    const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 25;
    const centre = options.rtl ? -0.45 : 0.45;
    name.update(linear, now.progress, heights, { x: (now.x - centre) * halfHeight * camera.aspect, y: -now.y * halfHeight, hover: now.hover });

    const top = heights[0] + 0.6;
    const bottom = heights[LAYERS - 1];
    line.visible = packet.visible = built > 0.001;
    line.scale.y = (top - bottom) * built;
    line.position.y = (top + bottom) / 2;
    const step = Math.floor(active);
    const next = Math.min(step + 1, LAYERS - 1);
    packet.position.y = THREE.MathUtils.lerp(top, THREE.MathUtils.lerp(heights[step], heights[next], active - step), open);

    const narrow = camera.aspect < 1;
    const focusY = THREE.MathUtils.lerp(0.2, packet.position.y + 0.3, open);
    const distance = THREE.MathUtils.lerp(narrow ? 46 : 25, narrow ? 40 : 20, open);
    const azimuth = 0.02 + open * 0.75 + Math.max(now.progress - 1, 0) * 0.32 + now.x * 0.14 + (1 - intro) * 0.35;
    const pitch = 0.14 + open * 0.34 + now.y * 0.06;
    camera.position.set(Math.sin(azimuth) * Math.cos(pitch) * distance, focusY + Math.sin(pitch) * distance, Math.cos(azimuth) * Math.cos(pitch) * distance);
    camera.lookAt(0, focusY, 0);
    renderer.render(scene, camera);
    canvas.style.opacity = String(Math.min(linear * 3, 1));
    if (moving || linear < 1) request();
  }

  function request() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const narrow = width < height;
    renderer.setPixelRatio(Math.min(devicePixelRatio, narrow ? 1.5 : 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Move the tower off the text: to the far side on wide screens, upwards on phones.
    const side = options.rtl ? 1 : -1;
    if (narrow) camera.setViewOffset(width, height, 0, height * 0.24, width, height);
    else camera.setViewOffset(width, height, side * width * 0.225, 0, width, height);
    camera.updateProjectionMatrix();
    request();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  return {
    setProgress(value) {
      if (options.still) return;
      target.progress = value;
      request();
    },
    setPointer(x, y) {
      if (options.still) return;
      target.x = x;
      target.y = y;
      target.hover = 1;
      request();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      name.blocks.dispose();
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        (object.material as THREE.Material).dispose();
      });
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}

/** The sculpture: instanced blocks that travel from the letters to the tower floors. */
function createName(brass: THREE.Material) {
  const cells = nameCells().flatMap((cell) => [{ ...cell, z: 0.5 }, { ...cell, z: -0.5 }]);
  const count = cells.length;
  const side = Math.floor(Math.sqrt(count / LAYERS));
  const tile = 5.9 / side;
  const material = new THREE.MeshStandardMaterial({ metalness: 0.92, roughness: 0.24 });
  const blocks = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, 0.035), material, count);
  blocks.castShadow = blocks.receiveShadow = true;
  blocks.frustumCulled = false;

  const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), NAME_YAW);
  const flat = new THREE.Quaternion();
  const gold = new THREE.Color("#e8bd6a");
  const ivory = new THREE.Color("#dce8ff");
  const navy = new THREE.Color("#2a5596");
  const parts = cells.map((cell, i) => {
    const random = (n: number) => Math.abs(Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1;
    const slot = Math.floor(i / LAYERS);
    const column = slot % side;
    const row = Math.floor(slot / side);
    return {
      name: new THREE.Vector3((cell.x - (NAME_COLUMNS - 1) / 2) * PITCH, ((NAME_ROWS - 1) / 2 - cell.y) * PITCH, cell.z * 0.52),
      scatter: new THREE.Vector3((random(1) - 0.5) * 16, (random(2) - 0.5) * 11, 3 + random(3) * 9),
      spin: new THREE.Quaternion().setFromEuler(new THREE.Euler(random(4) * 5, random(5) * 5, random(6) * 5)),
      layer: i % LAYERS,
      floor: new THREE.Vector2((column - (side - 1) / 2) * tile, (row - (side - 1) / 2) * tile),
      used: row < side,
      delay: i / count,
      color: cell.dot ? ivory : gold,
      // A brass eight-pointed ring stays visible in the floor; the rest turns navy.
      floorColor: column === row || column === side - 1 - row ? gold : navy,
    };
  });

  // At rest the name is one polished casting; the blocks take over as soon as it moves.
  const casting = new THREE.Group();
  for (const { dot, points } of NAME_OUTLINES) {
    const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2((x - NAME_COLUMNS / 2) * PITCH, (NAME_ROWS / 2 - y) * PITCH)));
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.9, bevelThickness: 0.07, bevelSize: 0.07, bevelOffset: -0.07, bevelSegments: 5 });
    const metal = new THREE.MeshStandardMaterial({ color: dot ? ivory : gold, metalness: 0.95, roughness: 0.26 });
    const mesh = new THREE.Mesh(geometry, metal);
    mesh.position.z = -0.45;
    mesh.castShadow = mesh.receiveShadow = true;
    casting.add(mesh);
  }
  const glint = new THREE.PointLight("#fff1d0", 0, 9);

  // Plinth and an eight-pointed star made of two square frames behind the name.
  const setting = new THREE.Group();
  const star = new THREE.Group();
  for (const angle of [0, Math.PI / 4]) {
    const frame = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const bar = new THREE.Group();
      bar.add(box(6.24, 0.07, 0.07, brass, 0, 3.08, 0, 0.02));
      bar.rotation.z = (i * Math.PI) / 2;
      frame.add(bar);
    }
    frame.rotation.z = angle;
    star.add(frame);
  }
  const plinth = new THREE.Group();
  plinth.add(box(9.6, 0.34, 2.4, new THREE.MeshStandardMaterial({ color: "#0d2850", metalness: 0.35, roughness: 0.4 }), 0, 0, 0, 0.06), box(9.68, 0.05, 2.48, brass, 0, -0.2, 0, 0.02));
  setting.add(star, plinth, casting, glint);

  const position = new THREE.Vector3();
  const scale = new THREE.Vector3();
  const rotation = new THREE.Quaternion();
  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();
  const ground = new THREE.Vector3();
  const { clamp, lerp, smoothstep } = THREE.MathUtils;

  function update(intro: number, progress: number, heights: number[], pointer: { x: number; y: number; hover: number }) {
    const move = clamp(progress, 0, 1);
    casting.visible = intro >= 1 && move < 0.004;
    blocks.visible = !casting.visible;
    glint.position.set(lerp(-1.8, pointer.x, pointer.hover), lerp(1.4, pointer.y, pointer.hover), 2.4);
    glint.intensity = 26 * smoothstep(intro, 0.75, 1) * (1 - move);
    parts.forEach((part, i) => {
      const arrive = 1 - (1 - clamp((intro - part.delay * 0.5) / 0.5, 0, 1)) ** 3;
      const leave = smoothstep(move, part.delay * 0.35, 0.65 + part.delay * 0.35);

      position.copy(part.name);
      position.lerp(part.scatter, 1 - arrive).applyQuaternion(turn);
      ground.set(part.floor.x, heights[part.layer] - 0.03, part.floor.y);
      position.lerp(ground, leave);
      const arc = Math.sin(leave * Math.PI);
      position.z += arc * 2.2;
      position.y += arc * 0.8;

      rotation.copy(part.spin).slerp(turn, arrive).slerp(flat, leave);
      // Joints close completely once a block is in place, so the name reads as one casting.
      const joint = lerp(0.8, 1.005, smoothstep(arrive, 0.8, 1));
      const size = part.used ? 1 : 1 - leave;
      scale.set(lerp(PITCH * joint, tile * 0.95, leave) * size, lerp(PITCH * joint, 0.08, leave) * size, lerp(0.52 * joint, tile * 0.95, leave) * size);
      blocks.setMatrixAt(i, matrix.compose(position, rotation, scale));
      blocks.setColorAt(i, color.copy(part.color).lerp(part.floorColor, leave));
    });
    blocks.instanceMatrix.needsUpdate = true;
    if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true;

    // The star lies down and becomes the base under the tower.
    star.rotation.set((-Math.PI / 2) * move, 0, (1 - intro) ** 2 * 1.2 + move * 0.8);
    star.position.set(0, lerp(0.1, heights[LAYERS - 1] - 0.6, move), lerp(-1.3, 0, move));
    star.scale.setScalar(lerp(1, 1.2, move) * smoothstep(intro, 0, 0.6) + 0.0001);
    setting.rotation.y = NAME_YAW * (1 - move);
    plinth.position.y = (-NAME_ROWS / 2) * PITCH - 0.22 - move * 2;
    plinth.scale.setScalar(Math.max(smoothstep(intro, 0.1, 0.6) * (1 - smoothstep(move, 0, 0.45)), 0.0001));
  }

  return { blocks, setting, update };
}

function box(w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number, radius = 0.05) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(radius, h / 2.1)), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** A dashboard lying flat: sidebar, header, cards and a chart. */
function buildInterface({ group, body, glow }: Layer, brass: THREE.Material) {
  group.add(box(1.1, 0.16, 5.2, body, -2.05, 0.08, 0), box(3.8, 0.12, 0.55, body, 0.65, 0.06, -2.3));
  for (let i = 0; i < 5; i++) group.add(box(0.7, 0.06, 0.16, i === 1 ? brass : glow, -2.05, 0.19, -2 + i * 0.5));
  for (let i = 0; i < 3; i++) group.add(box(1.12, 0.18, 0.95, body, -0.69 + i * 1.34, 0.09, -1.3), box(0.5, 0.05, 0.14, glow, -0.85 + i * 1.34, 0.2, -1.4));
  group.add(box(3.8, 0.1, 3.1, body, 0.65, 0.05, 1.05));
  [0.5, 0.8, 0.65, 1.15, 0.95, 1.5].forEach((h, i) => group.add(box(0.36, h, 0.36, i === 5 ? brass : glow, -0.85 + i * 0.6, 0.1 + h / 2, 1.1)));
}

/** Pointed arches on four sides: every request passes through the gate. */
function buildGateway({ group, body, glow }: Layer, brass: THREE.Material) {
  const wall = new THREE.Shape().moveTo(-2.3, 0).lineTo(-2.3, 1.35).lineTo(2.3, 1.35).lineTo(2.3, 0).closePath();
  for (const x of [-1.45, 0, 1.45]) {
    wall.holes.push(new THREE.Path().moveTo(x - 0.5, 0.02).lineTo(x - 0.5, 0.55).quadraticCurveTo(x - 0.45, 0.95, x, 1.15).quadraticCurveTo(x + 0.45, 0.95, x + 0.5, 0.55).lineTo(x + 0.5, 0.02).closePath());
  }
  const geometry = new THREE.ExtrudeGeometry(wall, { depth: 0.3, bevelEnabled: false, curveSegments: 20 });
  for (let i = 0; i < 4; i++) {
    const side = new THREE.Group();
    const mesh = new THREE.Mesh(geometry, body);
    mesh.position.z = 2.2;
    mesh.castShadow = mesh.receiveShadow = true;
    side.add(mesh, box(4.7, 0.08, 0.4, brass, 0, 1.39, 2.35, 0.02));
    side.rotation.y = (i * Math.PI) / 2;
    group.add(side);
  }
  // Eight-pointed star in the courtyard, made of two squares.
  const star = box(1.9, 0.12, 1.9, glow, 0, 0.06, 0, 0.02);
  const turned = box(1.9, 0.12, 1.9, glow, 0, 0.06, 0, 0.02);
  turned.rotation.y = Math.PI / 4;
  group.add(star, turned, box(0.7, 0.3, 0.7, brass, 0, 0.2, 0));
}

/** A dense block of services of different sizes. */
function buildApplication({ group, body, glow }: Layer, brass: THREE.Material) {
  for (let x = 0; x < 6; x++) {
    for (let z = 0; z < 6; z++) {
      const noise = Math.abs(Math.sin(x * 12.99 + z * 78.23) * 43758.5) % 1;
      const h = 0.25 + noise * 1.05;
      const px = -2.25 + x * 0.9;
      const pz = -2.25 + z * 0.9;
      group.add(box(0.74, h, 0.74, body, px, h / 2, pz));
      if (noise > 0.45) group.add(box(0.4, 0.05, 0.4, noise > 0.86 ? brass : glow, px, h + 0.02, pz, 0.02));
    }
  }
}

/** Database drums with brass bands. */
function buildData({ group, body, glow }: Layer, brass: THREE.Material) {
  const disc = new THREE.CylinderGeometry(0.72, 0.72, 0.36, 48);
  const band = new THREE.CylinderGeometry(0.74, 0.74, 0.05, 48);
  const cap = new THREE.CylinderGeometry(0.42, 0.42, 0.04, 48);
  const drums = [3, 2, 3, 2, 4, 2, 3, 2, 3];
  drums.forEach((count, i) => {
    const x = -1.9 + (i % 3) * 1.9;
    const z = -1.9 + Math.floor(i / 3) * 1.9;
    const add = (geometry: THREE.BufferGeometry, material: THREE.Material, y: number) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    };
    for (let n = 0; n < count; n++) {
      add(disc, body, 0.18 + n * 0.42);
      if (n < count - 1) add(band, brass, 0.39 + n * 0.42);
    }
    add(cap, glow, 0.38 + (count - 1) * 0.42);
  });
}
