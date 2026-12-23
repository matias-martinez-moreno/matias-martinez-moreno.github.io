// Dibujo sobre canvas y piezas que llevan un dibujo encima.
import * as THREE from 'three';
import { rect, softExtrude, canvasTexture, capsule } from './geometry.js';

export const font = (weight, px) => `${weight} ${px}px "Host Grotesk", "Segoe UI", sans-serif`;
export const box = (x, X, Y, w, h, r, fill) => { x.fillStyle = fill; x.beginPath(); x.roundRect(X, Y, w, h, r); x.fill(); };
export const write = (x, str, X, Y, f, fill, align = 'left') => { x.font = f; x.fillStyle = fill; x.textAlign = align; x.fillText(str, X, Y); };

// Cara plana de esquinas redondas con el dibujo.
export function face(w, h, r, map) {
  map.repeat.set(1 / w, 1 / h); map.offset.set(0.5, 0.5); // ShapeGeometry usa x, y como uv
  map.anisotropy = 8;
  return new THREE.Mesh(new THREE.ShapeGeometry(rect(w, h, r), 24), new THREE.MeshBasicMaterial({ map, toneMapped: false }));
}

// Tarjeta blanca con volumen: ícono de color, título y texto. s = escala.
export function plate(M, title, text, color, dot, w = 2.02, s = 0.88) {
  const g = new THREE.Group(), h = 0.6, px = w * 400;
  const f = face(w, h, 0.16, canvasTexture(px, 240, (x) => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, px, 240);
    box(x, 36, 56, 128, 128, 36, color);
    x.fillStyle = dot; x.beginPath(); x.arc(100, 120, 26, 0, 7); x.fill();
    write(x, title, 192, 112, font(700, 46), '#0e1320');
    write(x, text, 192, 170, font(500, 42), '#5a6478');
  }));
  f.position.z = 0.062;
  g.add(new THREE.Mesh(softExtrude(rect(w, h, 0.16), 0.06, 0.03), M.pearl), f);
  g.scale.setScalar(s);
  return g;
}

// Chulo o equis en relieve, de ancho 1 y centrado.
export function mark(mat, kind = 'check', r = 0.1) {
  const g = new THREE.Group(), p = (x, y) => new THREE.Vector3(x, y, 0);
  (kind === 'check' ? [[p(-0.45, 0), p(-0.13, -0.32)], [p(-0.13, -0.32), p(0.47, 0.34)]] : [[p(-0.32, -0.32), p(0.32, 0.32)], [p(-0.32, 0.32), p(0.32, -0.32)]])
    .forEach(([a, b]) => g.add(capsule(a, b, r, mat)));
  return g;
}
