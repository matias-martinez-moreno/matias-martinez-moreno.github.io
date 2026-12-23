// Iconos de los banners: documento, correo, engranajes, panel, chat, cámara y código.
// Cada constructor devuelve { obj, tick?(t) } con el objeto centrado en su origen.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { roundedPoly, rect, softExtrude, capsule, gearShape } from './geometry.js';

export function makeDoc(M, tex) {
  const g = new THREE.Group(), W = 1.18, H = 1.52, F = 0.34;
  g.add(new THREE.Mesh(softExtrude(roundedPoly([
    [-W / 2, -H / 2, 0.14], [W / 2, -H / 2, 0.14], [W / 2, H / 2 - F, 0.05], [W / 2 - F, H / 2, 0.05], [-W / 2, H / 2, 0.14],
  ]), 0.06, 0.07), M.pearl));
  const fold = new THREE.Mesh(softExtrude(roundedPoly([
    [W / 2 - F, H / 2, 0.04], [W / 2 - F, H / 2 - F, 0.08], [W / 2, H / 2 - F, 0.04],
  ]), 0.02, 0.03), M.blueSoft);
  fold.position.z = 0.1;
  g.add(fold);
  const z = 0.12, V = THREE.Vector3;
  [[0.42, 0.62], [0.24, 0.8], [0.06, 0.52], [-0.62, 0.66]].forEach(([y, len]) =>
    g.add(capsule(new V(-0.42, y, z), new V(-0.42 + len, y, z), 0.035, M.line)));
  const tag = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.34, 0.12, 4, 0.05), M.blue);
  tag.position.set(-0.3, -0.26, 0.15);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), new THREE.MeshBasicMaterial({ map: tex.pdf, transparent: true, toneMapped: false }));
  label.position.set(-0.3, -0.26, 0.215);
  g.add(tag, label);
  // Barra de escaneo: baja una y otra vez por la hoja ("se lee sola").
  const scan = new THREE.Group();
  const bar = new THREE.Mesh(new RoundedBoxGeometry(W + 0.12, 0.035, 0.035, 2, 0.017), M.glow);
  const trail = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.12, 0.42), new THREE.MeshBasicMaterial({
    map: tex.trail, transparent: true, depthWrite: false, toneMapped: false,
  }));
  trail.position.y = 0.21;
  scan.add(bar, trail);
  scan.position.z = 0.24;
  g.add(scan);
  return {
    obj: g,
    tick(t) {
      const k = (t * 0.32) % 1;
      scan.position.y = H / 2 - 0.1 - k * (H - 0.2);
      trail.material.opacity = bar.scale.x = Math.min(1, k * 8, (1 - k) * 8);
    },
  };
}

export function makeMail(M) {
  const g = new THREE.Group(), W = 1.36, H = 0.92;
  g.add(new THREE.Mesh(softExtrude(rect(W, H, 0.14), 0.06, 0.07), M.pearl));
  const flap = new THREE.Mesh(softExtrude(roundedPoly([
    [-W / 2 + 0.04, H / 2 - 0.02, 0.1], [0, -0.1, 0.12], [W / 2 - 0.04, H / 2 - 0.02, 0.1],
  ]), 0.02, 0.04), M.cyan);
  flap.position.z = 0.1;
  g.add(flap);
  return { obj: g };
}

export function makeGears(M) {
  const g = new THREE.Group();
  const big = new THREE.Mesh(softExtrude(gearShape(12, 0.8, 1.0, 0.3), 0.2, 0.07, 12), M.blue);
  // El piñón tiene el mismo módulo (8/12 del radio) y engrana con el grande.
  const small = new THREE.Mesh(softExtrude(gearShape(8, 0.8 * 2 / 3 - 0.02, 1.0 * 2 / 3 - 0.02, 0.2), 0.2, 0.07, 12), M.cyan);
  const phi = THREE.MathUtils.degToRad(48), dist = 0.9 + 0.9 * 2 / 3 + 0.02;
  small.position.set(Math.cos(phi) * dist, Math.sin(phi) * dist, -0.02);
  const hub = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 16, 48), M.pearl);
  g.add(big, small, hub);
  return {
    obj: g,
    tick(t) {
      big.rotation.z = -t * 0.45;
      small.rotation.z = -1.5 * big.rotation.z + (20 * phi + 7 * Math.PI) / 8;
    },
  };
}

export function makeDash(M) {
  const g = new THREE.Group(), W = 1.72, H = 1.34, V = THREE.Vector3;
  g.add(new THREE.Mesh(softExtrude(rect(W, H, 0.16), 0.06, 0.07), M.pearl));
  const z = 0.12;
  [M.orange, M.cyan, M.blueSoft].forEach((m, i) => {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), m);
    d.position.set(-W / 2 + 0.2 + i * 0.15, H / 2 - 0.18, z);
    g.add(d);
  });
  g.add(capsule(new V(-W / 2 + 0.14, H / 2 - 0.34, z - 0.02), new V(W / 2 - 0.14, H / 2 - 0.34, z - 0.02), 0.012, M.line));
  const bars = [[0.42, M.blueSoft], [0.66, M.blue], [0.5, M.cyan], [0.82, M.orange]].map(([h, m], i) => {
    const geo = new RoundedBoxGeometry(0.22, h, 0.16, 3, 0.06);
    geo.translate(0, h / 2, 0);
    const b = new THREE.Mesh(geo, m);
    b.position.set(-0.48 + i * 0.32, -H / 2 + 0.2, z);
    g.add(b);
    return b;
  });
  return {
    obj: g,
    tick(t) {
      bars.forEach((b, i) => { b.scale.y = 0.9 + 0.1 * Math.sin(t * 1.4 + i * 1.3); });
    },
  };
}

export function makeBadge(M) {
  const g = new THREE.Group(), V = THREE.Vector3;
  g.add(new THREE.Mesh(softExtrude(new THREE.Shape().absarc(0, 0, 0.36, 0, Math.PI * 2), 0.08, 0.09, 48), M.cyan));
  const z = 0.19, mid = new V(-0.06, -0.12, z);
  g.add(capsule(new V(-0.19, 0.02, z), mid, 0.055, M.white), capsule(mid, new V(0.2, 0.17, z), 0.055, M.white));
  return {
    obj: g,
    tick(t) {
      g.rotation.y = 0.35 * Math.sin(t * 0.8);
      g.scale.setScalar(1 + 0.04 * Math.sin(t * 2.1));
    },
  };
}

export function makeChat(M) {
  const g = new THREE.Group(), W = 1.4, H = 0.96;
  const x0 = -W / 2, x1 = W / 2, y0 = -H / 2, y1 = H / 2;
  g.add(new THREE.Mesh(softExtrude(roundedPoly([
    [x0, y1, 0.36], [x1, y1, 0.36], [x1, y0, 0.36], [x0 + 0.5, y0, 0.12], [x0 + 0.04, y0 - 0.26, 0.05], [x0 + 0.12, y0 + 0.2, 0.12],
  ]), 0.1, 0.1), M.orange));
  const dots = [-0.3, 0, 0.3].map((x) => {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 16), M.white);
    d.position.set(x + 0.04, 0.02, 0.2);
    g.add(d);
    return d;
  });
  return {
    obj: g,
    tick(t) {
      dots.forEach((d, i) => { d.position.y = 0.02 + 0.08 * Math.max(0, Math.sin(t * 5 - i * 0.9)); });
    },
  };
}

export function makeCam(M) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(softExtrude(rect(1.2, 0.82, 0.2), 0.3, 0.08), M.pearl));
  const bump = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.22, 0.34, 3, 0.07), M.pearl);
  bump.position.set(-0.24, 0.47, 0);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 48), M.blue);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0.04, -0.02, 0.3);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.055, 16, 48), M.pearl);
  ring.position.set(0.04, -0.02, 0.42);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.27, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2.4), M.lens);
  glass.rotation.x = Math.PI / 2;
  glass.position.set(0.04, -0.02, 0.33);
  const rec = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), M.glow);
  rec.position.set(0.42, 0.26, 0.2);
  g.add(bump, barrel, ring, glass, rec);
  return { obj: g, tick(t) { rec.scale.setScalar(0.75 + 0.25 * Math.sin(t * 3)); } };
}

export function makeCode(M) {
  const g = new THREE.Group(), V = THREE.Vector3, z = 0, r = 0.075;
  g.add(
    capsule(new V(-0.5, 0.26, z), new V(-0.8, 0, z), r, M.orange), capsule(new V(-0.8, 0, z), new V(-0.5, -0.26, z), r, M.orange),
    capsule(new V(-0.12, -0.32, z), new V(0.12, 0.32, z), r, M.blueSoft),
    capsule(new V(0.5, 0.26, z), new V(0.8, 0, z), r, M.orange), capsule(new V(0.8, 0, z), new V(0.5, -0.26, z), r, M.orange),
  );
  return { obj: g };
}
