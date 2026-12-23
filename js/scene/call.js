// Porvoz: teléfono en llamada. Las barras son la voz, los anillos el timbre y al lado flota la pastilla.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rect, softExtrude, canvasTexture } from './geometry.js';

export function makeCall(M) {
  const g = new THREE.Group(), phone = new THREE.Group(), W = 1.62, H = 3.2;
  g.add(phone);
  phone.add(new THREE.Mesh(softExtrude(rect(W + 0.16, H + 0.16, 0.36), 0.14, 0.07), M.pearl));
  const map = canvasTexture(512, 1024, (x) => {
    x.fillStyle = '#2b62f0'; x.fillRect(0, 0, 512, 1024);
    x.fillStyle = '#4f7ef5'; x.beginPath(); x.arc(256, 250, 104, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.textAlign = 'center';
    x.font = '600 120px "Host Grotesk", "Segoe UI", sans-serif'; x.fillText('P', 256, 292);
    x.font = '600 72px "Host Grotesk", "Segoe UI", sans-serif'; x.fillText('Porvoz', 256, 446);
    x.font = '500 38px "Host Grotesk", "Segoe UI", sans-serif'; x.fillText('8:00 am reminder', 256, 506);
  });
  map.repeat.set(1 / W, 1 / H); map.offset.set(0.5, 0.5); // ShapeGeometry usa x, y como uv
  const screen = new THREE.Mesh(new THREE.ShapeGeometry(rect(W, H, 0.28), 24), new THREE.MeshBasicMaterial({ map, toneMapped: false }));
  screen.position.z = 0.145;
  phone.add(screen);
  const barMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const bars = [-3, -2, -1, 0, 1, 2, 3].map((i) => {
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.5, 0.09, 3, 0.045), barMat);
    b.position.set(i * 0.16, -0.36, 0.2);
    phone.add(b);
    return b;
  });
  [[-0.38, M.red], [0.38, M.green]].forEach(([x, mat]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.23, 32, 20), mat);
    b.scale.z = 0.45;
    b.position.set(x, -1.12, 0.18);
    phone.add(b);
  });

  const rings = [0, 1, 2].map(() => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.022, 10, 72), new THREE.MeshBasicMaterial({
      color: 0xf97316, transparent: true, depthWrite: false, toneMapped: false,
    }));
    r.position.z = -0.35;
    g.add(r);
    return r;
  });

  const half = (mat) => new THREE.Mesh(new THREE.LatheGeometry([
    ...Array.from({ length: 17 }, (_, i) => new THREE.Vector2(0.27 * Math.sin((i / 16) * Math.PI / 2), 0.34 + 0.27 * Math.cos((i / 16) * Math.PI / 2))),
    new THREE.Vector2(0.27, 0),
  ].reverse(), 40), mat);
  const pill = (size, x, y, z) => {
    const p = new THREE.Group(), top = half(M.orange), low = half(M.pearl);
    low.rotation.x = Math.PI;
    p.add(top, low);
    p.scale.setScalar(size);
    p.position.set(x, y, z);
    g.add(p);
    return p;
  };
  const pills = [pill(1.15, 1.62, 1.05, 0.35), pill(0.62, -1.42, -0.15, 0.5)];

  return {
    obj: g,
    tick(t) {
      const beat = t % 4, ring = beat < 1.1 ? Math.sin((beat / 1.1) * Math.PI) : 0; // timbra un segundo de cada cuatro
      phone.rotation.z = Math.sin(t * 42) * 0.045 * ring;
      bars.forEach((b, i) => { b.scale.y = 0.35 + 0.9 * Math.abs(Math.sin(t * 3.1 + i * 0.9) * Math.sin(t * 1.7 + i * 0.5)); });
      rings.forEach((r, i) => {
        const u = (t / 3 + i / 3) % 1;
        r.scale.setScalar(1.15 + u * 1.05);
        r.material.opacity = 0.55 * (1 - u) * Math.min(1, u * 6);
      });
      pills.forEach((p, i) => { p.rotation.set(0.5 + t * 0.35, t * 0.5 + i, 0.7 + Math.sin(t * 0.8 + i) * 0.25); });
    },
  };
}
