// Mesa de ayuda por WhatsApp: los mensajes salen del celular uno a uno y el portátil del caso vuelve a prender.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rect, softExtrude, canvasTexture } from './geometry.js';
import { font, box, write, face, mark } from './draw.js';

const INK = '#0e1320', GREEN = '#25d366';

function drawChat(x) {
  x.fillStyle = '#efe9e1'; x.fillRect(0, 0, 648, 1280);
  x.fillStyle = '#fff'; x.fillRect(0, 0, 648, 196);
  x.fillStyle = GREEN; x.beginPath(); x.arc(98, 116, 48, 0, 7); x.fill();
  write(x, 'IT', 98, 131, font(700, 42), '#05352f', 'center');
  write(x, 'IT Help Desk', 170, 110, font(700, 46), INK);
  write(x, 'online', 170, 156, font(500, 34), '#0b7a4b');
  box(x, 32, 1148, 476, 92, 46, '#fff');
  write(x, 'Message', 74, 1206, font(500, 36), '#8a93a3');
  x.fillStyle = GREEN; x.beginPath(); x.arc(566, 1194, 46, 0, 7); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(548, 1172); x.lineTo(592, 1194); x.lineTo(548, 1216); x.closePath(); x.fill();
}

// Burbuja con volumen. lines: [texto, peso, color]; el ancho se da en unidades de la escena.
function bubble(mat, fill, w, lines) {
  const g = new THREE.Group(), h = 0.2 + lines.length * 0.2, px = w * 400;
  const f = face(w, h, 0.14, canvasTexture(px, h * 400, (x) => {
    x.fillStyle = fill; x.fillRect(0, 0, px, h * 400);
    lines.forEach(([str, weight, color], i) => write(x, str, 48, 92 + i * 80, font(weight, 56), color));
  }));
  f.position.z = 0.062;
  g.add(new THREE.Mesh(softExtrude(rect(w, h, 0.14), 0.06, 0.03), mat), f);
  return g;
}

export function makeHelpdesk(M) {
  const g = new THREE.Group(), phone = new THREE.Group(), W = 1.62, H = 3.2;
  const add = (o, x, y, z, parent = g) => { o.position.set(x, y, z); parent.add(o); return o; };
  g.add(phone);
  phone.add(new THREE.Mesh(softExtrude(rect(W + 0.16, H + 0.16, 0.36), 0.14, 0.07), M.pearl));
  add(face(W, H, 0.28, canvasTexture(648, 1280, drawChat)), 0, 0, 0.145, phone);

  const mint = M.pearl.clone();
  mint.color.set(0xd9fdd3);
  const msgs = [
    [bubble(mint, '#d9fdd3', 1.5, [['Status of my case?', 600, INK]]), 0.62, 0.9, 0.4],
    [bubble(M.pearl, '#fff', 1.72, [['Laptop won’t turn on', 700, INK], ['Case 4821', 500, '#5a6478'], ['In progress', 700, '#a84a05']]), -0.6, 0.31, 0.5],
    [bubble(M.pearl, '#fff', 1.72, [['Technician: I’ll stop', 500, INK], ['by at 3 pm', 500, INK]]), -0.6, -0.44, 0.44],
    [bubble(mint, '#d9fdd3', 0.86, [['Thanks!', 600, INK]]), 0.3, -0.98, 0.52],
  ];
  msgs.forEach(([m, x, y, z]) => add(m, x, y, z));

  // Portátil: pantalla apagada con equis; al final prende en azul con el chulo.
  const lap = add(new THREE.Group(), 1.62, -1.46, 0.7);
  lap.rotation.set(0.1, -0.35, 0);
  add(new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.09, 0.95, 4, 0.04), M.steel), 0, 0, 0.42, lap);
  add(new THREE.Mesh(new RoundedBoxGeometry(1.24, 0.02, 0.46, 3, 0.01), M.lens), 0, 0.05, 0.34, lap);
  const lid = add(new THREE.Group(), 0, 0.03, -0.05, lap);
  lid.rotation.x = -0.22;
  add(new THREE.Mesh(new RoundedBoxGeometry(1.5, 1, 0.07, 4, 0.035), M.steel), 0, 0.5, 0, lid);
  const off = new THREE.Color(0x1b2740), on = new THREE.Color(0x2b62f0);
  const glass = new THREE.MeshBasicMaterial({ color: 0x2b62f0, toneMapped: false });
  add(new THREE.Mesh(new THREE.ShapeGeometry(rect(1.36, 0.86, 0.05), 12), glass), 0, 0.5, 0.037, lid);
  const ok = add(mark(M.white, 'check', 0.12), 0, 0.5, 0.09, lid), bad = add(mark(M.red, 'cross', 0.12), 0, 0.5, 0.09, lid);

  const clamp = (u) => Math.max(0, Math.min(1, u));
  const pop = (u) => { const k = clamp(u) - 1; return Math.max(0.001, 1 + 2.7 * k * k * k + 1.7 * k * k); }; // crece y se pasa un poco
  return {
    obj: g,
    tick(t) {
      const c = (t + 7) % 12; // arranca con la conversación completa; así también se ve sin animación
      const out = 1 - clamp((c - 11.4) / 0.5);
      msgs.forEach(([m, , y, z], i) => {
        const s = pop((c - 0.1 - i * 1.3) / 0.55) * Math.max(0.001, out);
        m.scale.setScalar(s);
        m.position.y = y + 0.025 * Math.sin(t * 1.1 + i * 1.6);
        m.position.z = z * Math.min(1, s) + 0.1;
      });
      const fixed = clamp((c - 5) / 0.5) * out;
      glass.color.lerpColors(off, on, fixed);
      ok.scale.setScalar(Math.max(0.001, 0.5 * pop((c - 5.2) / 0.5) * out));
      bad.scale.setScalar(Math.max(0.001, 0.42 * (1 - fixed)));
      lap.position.y = -1.46 + 0.04 * Math.sin(t * 1.2);
    },
  };
}
