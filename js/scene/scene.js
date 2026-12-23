// Arma la escena: luces, objetos, encuadre y animación.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FOV, TAN, VIEW_DIR, POSES, BOXES } from './layout.js';
import { canvasTexture, radial } from './geometry.js';
import { makeMaterials } from './materials.js';
import { makeDoc, makeMail, makeGears, makeDash, makeBadge, makeChat, makeCam, makeCode } from './icons.js';
import { makeRobot } from './robot.js';
import { makeCall } from './call.js';
import { makeKuni } from './kuni.js';
import { makeTender } from './tender.js';
import { makeLab } from './lab.js';
import { makeCompliance } from './compliance.js';
import { makeHelpdesk } from './helpdesk.js';

// Órbitas alrededor del robot: radio x, radio z, centro y, inclinación x y z, partículas, velocidad y color.
// Pasan por delante a la altura del vientre, para no tapar la cara.
const ORBITS = [
  { rx: 2.35, rz: 1.6, y: -0.2, tx: 0.42, tz: 0.14, n: 16, speed: 0.55, color: 0x60a5fa },
  { rx: 2.0, rz: 1.35, y: -0.45, tx: 0.55, tz: -0.3, n: 10, speed: -0.7, color: 0x67e8f9 },
];

/* ---------- escena ---------- */

// Reflejos del cuarto: se calculan una vez por motor y los comparten todas las escenas.
const rooms = new WeakMap();
function roomLight(renderer) {
  if (!rooms.has(renderer)) {
    const pmrem = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment();
    rooms.set(renderer, pmrem.fromScene(room, 0.04).texture);
    room.dispose();
    pmrem.dispose();
  }
  return rooms.get(renderer);
}

// orbits: false deja solo el robot (página); la imagen OG también va así; los banners de LinkedIn y GitHub conservan las órbitas.
export function buildScene(renderer, arrangement = 'cluster', { orbits = true } = {}) {
  const scene = new THREE.Scene();
  scene.environment = roomLight(renderer);
  scene.environmentIntensity = 0.95;

  const key = new THREE.DirectionalLight(0xffffff, 2.0);
  key.position.set(-4, 7, 8);
  const rim = new THREE.DirectionalLight(0xffd7b0, 2.4);
  rim.position.set(5, 2, -6);
  scene.add(key, rim, new THREE.HemisphereLight(0xffffff, 0xdbe4f3, 0.7));

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 400);
  const M = makeMaterials();
  if (!orbits) { // la página: luz más suave, para que se vea el volumen, y pantalla azul noche, no morada
    scene.environmentIntensity = 0.6;
    key.intensity = 2.6;
    rim.intensity = 1.6;
    M.pearl.sheen = 0;
    M.lens.iridescence = 0.25;
    Object.values(M).forEach((m) => { if (m.clearcoat) m.clearcoat = 0; }); // el barniz deja puntos oscuros en la silueta
  }
  const tex = {
    pdf: canvasTexture(256, 128, (x) => {
      x.fillStyle = '#fff';
      x.font = '800 84px "Inter Tight", "Segoe UI", Arial, sans-serif';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('PDF', 128, 70);
    }),
    trail: canvasTexture(4, 64, (x) => {
      const g = x.createLinearGradient(0, 0, 0, 64);
      g.addColorStop(0, 'rgba(34,211,238,0)'); g.addColorStop(1, 'rgba(34,211,238,0.5)');
      x.fillStyle = g; x.fillRect(0, 0, 4, 64);
    }),
    halo: radial('rgba(255,255,255,1)', 'rgba(255,255,255,0)'),
    shadow: radial('rgba(30,58,110,0.3)', 'rgba(30,58,110,0)'),
  };

  const root = new THREE.Group();
  const content = new THREE.Group();
  root.add(content);
  scene.add(root);

  const robot = arrangement === 'cluster';
  const poses = robot ? { robot: [0, 0, 0, 0, 0, 0, 1] } : POSES[arrangement];
  const builders = { robot: makeRobot, mail: makeMail, doc: makeDoc, gears: makeGears, dash: makeDash, badge: makeBadge, chat: makeChat, cam: makeCam, code: makeCode, call: makeCall, kuni: makeKuni, tender: makeTender, lab: makeLab, compliance: makeCompliance, helpdesk: makeHelpdesk };
  const PIPE = new Set(['doc', 'gears', 'dash', 'badge', 'cam']); // los del tubo casi no flotan, así el tubo no se despega
  const items = [];
  Object.entries(poses).forEach(([name, p], i) => {
    const { obj, tick } = builders[name](M, tex);
    const holder = new THREE.Group();
    holder.position.set(p[0], p[1], p[2]);
    holder.rotation.set(p[3], p[4], p[5]);
    holder.scale.setScalar(p[6]);
    holder.add(obj);
    content.add(holder);
    items.push({ holder, base: holder.position.clone(), rz: p[5], amp: robot ? 0.07 : PIPE.has(name) ? 0.035 : 0.09, phase: i * 1.7, tick });
  });

  // Sombras propias (solo en la página): la cabeza sobre el torso, los brazos, la vela...
  if (!orbits) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    content.traverse((o) => {
      if (o.isMesh && o.material.isMeshPhysicalMaterial && !o.material.transparent) o.castShadow = o.receiveShadow = true;
    });
  }

  // Recorridos de las partículas: órbitas cerradas (robot) o tubos abiertos (iconos).
  const tracks = [];
  // Sin órbitas el robot va sobre un color plano: ahí los halos ensucian el fondo; solo quedan los de los ojos.
  if (robot && !orbits) content.traverse((o) => { if (o.isSprite && o.name !== 'ojo') o.visible = false; });
  for (const o of robot && orbits ? ORBITS : []) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.tx, 0, o.tz)).setPosition(0, o.y, 0);
    const pts = Array.from({ length: 64 }, (_, i) => {
      const a = (i / 64) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * o.rx, 0, Math.sin(a) * o.rz).applyMatrix4(m);
    });
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const line = new THREE.Mesh(new THREE.TubeGeometry(curve, 256, 0.016, 6, true), new THREE.MeshBasicMaterial({
      color: o.color, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false,
    }));
    content.add(line);
    tracks.push({ curve, n: o.n, speed: o.speed, closed: true });
  }

  // Satélites que viajan por la órbita principal: chat, código y panel.
  const sats = robot && orbits ? [makeChat, makeCode, makeDash].map((make, i) => {
    const { obj, tick } = make(M, tex);
    const holder = new THREE.Group();
    holder.scale.setScalar(0.38);
    holder.add(obj);
    content.add(holder);
    return { holder, tick, phase: i / 3 };
  }) : [];
  const placeSats = (t) => sats.forEach((s) => {
    tracks[0].curve.getPointAt((s.phase + t * 0.03) % 1, s.holder.position);
    s.tick?.(t);
  });
  placeSats(0);

  // Tubos de vidrio en estrella: correo y PDF entran al engranaje; del engranaje salen el panel y el chat.
  // Se juntan detrás del engranaje, así se ven por el hueco del centro.
  const curves = [];
  if (poses.gears) {
    const hub = new THREE.Vector3(...poses.gears).add(new THREE.Vector3(0, 0, -0.5));
    const spoke = (name, out) => {
      if (!poses[name]) return;
      const end = new THREE.Vector3(...poses[name]).add(new THREE.Vector3(0, 0, -0.12));
      const d = end.clone().sub(hub);
      const mid = hub.clone().addScaledVector(d, 0.5).add(new THREE.Vector3(-d.y, d.x, 0).multiplyScalar(0.12)).setZ(Math.max(hub.z, end.z) + 0.55);
      curves.push(new THREE.CatmullRomCurve3(out ? [hub, mid, end] : [end, mid, hub], false, 'centripetal'));
    };
    spoke('mail'); spoke('doc'); spoke('cam'); spoke('dash', true); spoke('chat', true);
  }
  const coreMat = new THREE.MeshBasicMaterial({ color: 0x60a5fa, toneMapped: false });
  for (const c of curves) {
    const tube = new THREE.Mesh(new THREE.TubeGeometry(c, 120, 0.085, 20, false), M.glass);
    tube.renderOrder = 1;
    content.add(tube, new THREE.Mesh(new THREE.TubeGeometry(c, 120, 0.016, 8, false), coreMat));
    tracks.push({ curve: c, n: 9, speed: 0.45, closed: false });
  }

  // Centro del grupo en el origen: así gira sobre sí mismo y la cámara lo encuadra.
  // Con el robot se deja holgura a los lados para los satélites, que se mueven.
  const box = new THREE.Box3().setFromObject(content);
  if (robot) { box.min.x -= 0.3; box.max.x += 0.3; }
  const center = box.getCenter(new THREE.Vector3());
  content.position.sub(center);

  // Partículas de luz que viajan por los recorridos.
  const N = tracks.reduce((s, k) => s + k.n, 0), palette = [0x22d3ee, 0x3b82f6, 0xfb923c].map((c) => new THREE.Color(c));
  tracks.forEach((k) => { k.len = k.curve.getLength(); });
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 14, 10), new THREE.MeshBasicMaterial({ toneMapped: false }), Math.max(N, 1));
  dots.count = N;
  const haloGeo = new THREE.BufferGeometry();
  haloGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  haloGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const halos = new THREE.Points(haloGeo, new THREE.PointsMaterial({
    map: tex.halo, size: 0.42 / TAN, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false,
  }));
  halos.renderOrder = 2;
  halos.frustumCulled = false;
  for (let i = 0; i < N; i++) {
    const c = palette[i % 3];
    dots.setColorAt(i, c);
    haloGeo.attributes.color.setXYZ(i, c.r, c.g, c.b);
  }
  content.add(dots, halos);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
    map: tex.shadow, transparent: true, depthWrite: false, toneMapped: false,
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(robot ? 2.8 : (box.max.x - box.min.x) * 0.75, robot ? 1.6 : 2.2, 1);
  shadow.position.set(center.x, box.min.y - (robot ? 0.2 : 0.4), center.z);
  shadow.renderOrder = -1;
  content.add(shadow);
  box.min.y -= 0.9;
  const size = box.getSize(new THREE.Vector3());
  if (!orbits) {
    const r = size.length() / 2, cam = key.shadow.camera;
    key.castShadow = true;
    key.position.set(-2.5, 7, 6).setLength(r * 3);
    Object.assign(cam, { left: -r, right: r, top: r, bottom: -r, near: r, far: r * 5 });
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 5;
    key.shadow.normalBias = 0.03;
    key.shadow.intensity = 0.55;
  }

  // focus: centro del grupo en pantalla, de -1 a 1 (y hacia abajo). El robot mira al cursor desde ahí.
  const m4 = new THREE.Matrix4(), v = new THREE.Vector3(), focus = { x: 0, y: 0 }, look = { x: 0, y: 0 };
  const clamp = (x) => Math.max(-1, Math.min(1, x));
  // enter: de 0 a 1, la entrada de la escena (crece y gira hasta su sitio).
  const update = (t, pointer = { x: 0, y: 0 }, scroll = 0, enter = 1) => {
    const turn = robot ? 0.1 : 0.3, tilt = robot ? 0.05 : 0.12;
    root.rotation.set(0.05 + pointer.y * tilt, -0.16 + pointer.x * turn + Math.sin(t * 0.25) * 0.06 + scroll * 0.5 - (1 - enter) * 0.9, 0);
    root.scale.setScalar(Math.max(0.001, enter));
    root.position.y = scroll * 0.6;
    look.x = clamp(pointer.x - focus.x);
    look.y = clamp(pointer.y - focus.y);
    for (const it of items) {
      it.holder.position.y = it.base.y + it.amp * Math.sin(t * 0.9 + it.phase);
      it.holder.rotation.z = it.rz + 0.04 * Math.sin(t * 0.7 + it.phase);
      it.tick?.(t, look);
    }
    placeSats(t);
    let i = 0;
    for (const k of tracks) {
      for (let j = 0; j < k.n; j++, i++) {
        const u = (((j / k.n + (t * k.speed) / k.len) % 1) + 1) % 1;
        k.curve.getPointAt(u, v);
        const f = k.closed ? 1 : Math.min(1, u * 10, (1 - u) * 10);
        dots.setMatrixAt(i, m4.makeScale(f, f, f).setPosition(v));
        haloGeo.attributes.position.setXYZ(i, v.x, v.y, v.z);
      }
    }
    dots.instanceMatrix.needsUpdate = true;
    haloGeo.attributes.position.needsUpdate = true;
    shadow.material.opacity = 0.9 + 0.1 * Math.sin(t * 0.9);
  };

  const layout = (w, h, name) => {
    const [x0, y0, x1, y1, fit] = (BOXES[name] ?? BOXES.right)(w, h);
    const dist = Math.max(size.y / ((y1 - y0) * fit), size.x / ((x1 - x0) * fit)) * h / (2 * TAN);
    camera.aspect = w / h;
    camera.position.copy(VIEW_DIR).multiplyScalar(dist);
    camera.far = dist * 3;
    camera.lookAt(0, 0, 0);
    camera.setViewOffset(w, h, w / 2 - (x0 + x1) / 2, h / 2 - (y0 + y1) / 2, w, h);
    camera.updateProjectionMatrix();
    focus.x = (x0 + x1) / w - 1;
    focus.y = (y0 + y1) / h - 1;
  };

  const dispose = () => {
    scene.traverse((o) => {
      o.geometry?.dispose();
      if (o.material) { o.material.map?.dispose(); o.material.dispose(); }
    });
    Object.values(M).forEach((m) => m.dispose());
    Object.values(tex).forEach((t) => t.dispose());
    dots.dispose();
  };

  return { scene, camera, update, layout, dispose };
}
