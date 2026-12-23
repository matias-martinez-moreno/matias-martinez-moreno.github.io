// Laboratorio: prensa que ensaya un cilindro de concreto. La aguja sube con la carga y la luz avisa si pasó.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { capsule, canvasTexture } from './geometry.js';
import { mark } from './draw.js';

export function makeLab(M) {
  const g = new THREE.Group();
  const add = (o, x, y, z, parent = g) => { o.position.set(x, y, z); parent.add(o); return o; };
  const cyl = (r, h, mat, r2 = r) => new THREE.Mesh(new THREE.CylinderGeometry(r, r2, h, 48), mat);
  const FLOOR = -1.85, TOP = -0.13; // TOP: cara de arriba del cilindro ensayado

  add(new THREE.Mesh(new RoundedBoxGeometry(2.5, 0.5, 1.5, 6, 0.12), M.pearl), 0, FLOOR + 0.25, 0);
  [-0.92, 0.92].forEach((x) => add(cyl(0.1, 2.7, M.steel), x, 0, -0.1));
  add(new THREE.Mesh(new RoundedBoxGeometry(2.5, 0.92, 1.3, 6, 0.16), M.blue), 0, 1.5, 0);
  add(cyl(0.62, 0.14, M.steel), 0, FLOOR + 0.57, 0);
  const sample = add(cyl(0.42, 1.08, M.stone), 0, TOP, 0);
  sample.geometry.translate(0, -0.54, 0);

  const ram = new THREE.Group();
  add(cyl(0.24, 1.6, M.steel), 0, 0.92, 0, ram);
  add(cyl(0.56, 0.14, M.orange), 0, 0.07, 0, ram);
  g.add(ram);

  // reloj de carga
  const dial = add(new THREE.Group(), -0.28, 1.5, 0.66);
  const rim = add(cyl(0.4, 0.1, M.pearl), 0, 0, 0, dial);
  rim.rotation.x = Math.PI / 2;
  add(new THREE.Mesh(new THREE.CircleGeometry(0.35, 48), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTexture(256, 256, (x) => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256);
    x.translate(128, 128); x.lineCap = 'round';
    x.lineWidth = 16; x.strokeStyle = '#22c55e'; x.beginPath(); x.arc(0, 0, 84, Math.PI * 1.55, Math.PI * 2.2); x.stroke();
    x.lineWidth = 7; x.strokeStyle = '#0e1320';
    for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.8 + i * 0.175); x.beginPath(); x.moveTo(Math.cos(a) * 100, Math.sin(a) * 100); x.lineTo(Math.cos(a) * 116, Math.sin(a) * 116); x.stroke(); }
  }) })), 0, 0, 0.056, dial);
  const needle = add(new THREE.Group(), 0, 0, 0.08, dial);
  needle.add(capsule(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.24, 0), 0.022, M.red));
  add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), M.red), 0, 0, 0, needle);
  const lampMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 28, 18), lampMat), 0.62, 1.5, 0.66);
  const IDLE = new THREE.Color(0xffd34d), PASS = new THREE.Color(0x3df07f);

  // muestras ya revisadas, con su resultado encima
  const samples = [[-1.62, 0.55, 'check', M.green], [1.68, 0.5, 'cross', M.red]].map(([x, z, kind, mat], i) => {
    add(cyl(0.29, 0.74, M.stone), x, FLOOR + 0.37, z);
    const badge = add(new THREE.Group(), x, FLOOR + 1.22, z), disc = cyl(0.33, 0.13, mat);
    disc.rotation.x = Math.PI / 2;
    const m = mark(M.white, kind, 0.13);
    m.scale.setScalar(0.36);
    m.position.z = 0.08;
    badge.add(disc, m);
    return { badge, y: FLOOR + 1.22, i };
  });

  const ease = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };
  return {
    obj: g,
    tick(t) {
      const c = t % 7, down = ease(c / 1.4) - ease((c - 5.4) / 1.2), load = ease((c - 1.4) / 2.2) - ease((c - 5.2) / 0.7);
      sample.scale.set(1 + 0.035 * load, 1 - 0.05 * load, 1 + 0.035 * load);
      ram.position.y = TOP + 0.42 * (1 - down) - 0.054 * load;
      needle.rotation.z = 2.2 - 4.05 * load + 0.02 * Math.sin(t * 30) * load;
      lampMat.color.copy(load > 0.92 ? PASS : IDLE);
      samples.forEach(({ badge, y, i }) => { badge.position.y = y + 0.06 * Math.sin(t * 1.4 + i * 2); badge.rotation.y = 0.45 * Math.sin(t * 0.9 + i * 2.5); });
    },
  };
}
