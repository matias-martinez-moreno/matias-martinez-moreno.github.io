// Formas y texturas que comparten los objetos.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

// Polígono con esquinas redondeadas; cada punto es [x, y, radio].
export function roundedPoly(pts) {
  const s = new THREE.Shape();
  pts.forEach(([x, y, r], i) => {
    const p = pts[(i + pts.length - 1) % pts.length], q = pts[(i + 1) % pts.length];
    const d1 = Math.hypot(p[0] - x, p[1] - y), d2 = Math.hypot(q[0] - x, q[1] - y);
    const r1 = Math.min(r, d1 / 2), r2 = Math.min(r, d2 / 2);
    const ax = x + ((p[0] - x) / d1) * r1, ay = y + ((p[1] - y) / d1) * r1;
    i ? s.lineTo(ax, ay) : s.moveTo(ax, ay);
    s.quadraticCurveTo(x, y, x + ((q[0] - x) / d2) * r2, y + ((q[1] - y) / d2) * r2);
  });
  return s;
}

export const rect = (w, h, r) => roundedPoly([[-w / 2, -h / 2, r], [w / 2, -h / 2, r], [w / 2, h / 2, r], [-w / 2, h / 2, r]]);

// Extrusión con bisel suave. Las tapas se dejan planas: si se promedian con el bisel quedan "infladas".
export function softExtrude(shape, depth, bevel, curveSegments = 20) {
  const g = toCreasedNormals(new THREE.ExtrudeGeometry(shape, {
    depth, curveSegments, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.9, bevelSegments: 5,
  }), Math.PI / 4);
  const lid = g.groups[0], p = g.attributes.position, n = g.attributes.normal;
  for (let i = lid.start; i < lid.start + lid.count; i++) n.setXYZ(i, 0, 0, p.getZ(i) > depth / 2 ? 1 : -1);
  g.translate(0, 0, -depth / 2);
  g.deleteAttribute('uv');
  return g;
}

export function capsule(a, b, r, mat) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, a.distanceTo(b), 6, 18), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return m;
}

// Contorno de engranaje con dientes redondeados (onda cuadrada suavizada).
export function gearShape(teeth, rIn, rOut, rHole) {
  const N = teeth * 40, pts = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const r = rIn + (rOut - rIn) * (0.5 + 0.5 * Math.tanh(3.2 * Math.cos(teeth * a)));
    pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
  }
  const s = new THREE.Shape(pts);
  s.holes.push(new THREE.Path().absarc(0, 0, rHole, 0, Math.PI * 2, true));
  return s;
}

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export const radial = (inner, outer) => canvasTexture(128, 128, (x) => {
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, inner); g.addColorStop(1, outer);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
});
