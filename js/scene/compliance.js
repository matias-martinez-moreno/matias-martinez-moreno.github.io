// Cumplimiento: calendario cuyos días se voltean al quedar aprobados, escudo y campana de recordatorio.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rect, softExtrude, canvasTexture } from './geometry.js';
import { face, mark, font, write } from './draw.js';

export function makeCompliance(M) {
  const g = new THREE.Group();
  const add = (o, x, y, z, parent = g) => { o.position.set(x, y, z); parent.add(o); return o; };
  const W = 3, H = 2.9;

  add(new THREE.Mesh(softExtrude(rect(W, H, 0.3), 0.16, 0.06), M.pearl), 0, 0, 0);
  add(new THREE.Mesh(softExtrude(rect(W, 0.66, 0.26), 0.2, 0.06), M.blue), 0, H / 2 - 0.33, 0.04);
  const title = face(1.6, 0.42, 0.01, canvasTexture(640, 168, (x) => write(x, 'April', 320, 124, font(700, 128), '#fff', 'center')));
  title.material.transparent = true;
  add(title, 0, H / 2 - 0.33, 0.206);
  [-0.95, -0.32, 0.32, 0.95].forEach((x) => { const r = add(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.042, 14, 36), M.steel), x, H / 2 + 0.04, 0.05); r.rotation.y = Math.PI / 2; });

  const dayGeo = new RoundedBoxGeometry(0.42, 0.36, 0.07, 4, 0.03);
  const late = 7, soon = 13;
  const days = Array.from({ length: 20 }, (_, i) => {
    const d = add(new THREE.Group(), ((i % 5) - 2) * 0.54, 0.44 - Math.floor(i / 5) * 0.47, 0.2);
    add(new THREE.Mesh(dayGeo, i === late ? M.red : i === soon ? M.gold : M.line), 0, 0, 0.037, d);
    if (i === late) { const m = mark(M.white, 'cross', 0.12); m.scale.setScalar(0.22); add(m, 0, 0, 0.09, d); }
    if (i !== late && i !== soon) {
      const back = new THREE.Group(), m = mark(M.white, 'check', 0.12);
      m.scale.setScalar(0.24);
      add(new THREE.Mesh(dayGeo, M.green), 0, 0, 0.037, back);
      add(m, 0, 0, 0.09, back);
      back.rotation.y = Math.PI;
      d.add(back);
    }
    return d;
  });

  const s = new THREE.Shape();
  s.moveTo(0, 0.78); s.quadraticCurveTo(0.36, 0.56, 0.68, 0.54); s.lineTo(0.68, 0.02); s.quadraticCurveTo(0.62, -0.52, 0, -0.82); s.quadraticCurveTo(-0.62, -0.52, -0.68, 0.02); s.lineTo(-0.68, 0.54); s.quadraticCurveTo(-0.36, 0.56, 0, 0.78);
  const shield = add(new THREE.Group(), 1.22, -1.05, 0.75), tick = mark(M.white, 'check', 0.11);
  tick.scale.setScalar(0.72);
  shield.add(new THREE.Mesh(softExtrude(s, 0.16, 0.08), M.orange));
  add(tick, 0, -0.02, 0.17, shield);

  const bell = add(new THREE.Group(), -1.55, 1.42, 0.65);
  add(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.1, -0.01], [0.2, -0.08], [0.27, -0.24], [0.31, -0.48], [0.44, -0.66], [0.44, -0.72], [0, -0.72]].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 48), M.gold), 0, 0, 0, bell);
  add(new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.035, 12, 28), M.gold), 0, 0.06, 0, bell);
  const clapper = add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), M.orange), 0, -0.76, 0, bell);

  const ease = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };
  return {
    obj: g,
    tick(t) {
      const c = t % 11;
      days.forEach((d, i) => {
        if (i === late || i === soon) { d.position.z = 0.2 + 0.05 * (1 + Math.sin(t * 3 + i)); return; }
        d.rotation.y = Math.PI * (ease((c - 0.6 - i * 0.16) / 0.6) + ease((c - 9.6) / 0.8));
      });
      const ring = c % 3.6 < 1.2 ? Math.sin(((c % 3.6) / 1.2) * Math.PI) : 0;
      bell.rotation.z = 0.12 + 0.3 * ring * Math.sin(t * 16);
      clapper.position.x = -0.12 * ring * Math.sin(t * 16 - 0.8);
      shield.position.y = -1.05 + 0.07 * Math.sin(t * 1.2);
      shield.rotation.y = 0.35 * Math.sin(t * 0.8);
    },
  };
}
