// Robot asistente: cabeza con pantalla oscura, ojos de luz que parpadean y siguen el cursor,
// boca de ecualizador, antena, núcleo de luz en el pecho, un brazo que saluda y anillos de propulsión.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rect, capsule } from './geometry.js';

export function makeRobot(M, tex) {
  const V = THREE.Vector3, g = new THREE.Group();
  const add = (parent, o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); parent.add(o); return o; };
  const glow = (parent, size, x, y, z, opacity) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex.halo, color: 0x22d3ee, transparent: true, opacity, depthWrite: false, toneMapped: false,
    }));
    s.scale.setScalar(size);
    return add(parent, s, x, y, z);
  };
  const joint = (parent, r, x, y) => add(parent, new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), M.blue), x, y, 0);
  const hand = (parent, x, y) => add(parent, new THREE.Mesh(new THREE.SphereGeometry(0.19, 28, 18), M.pearl), x, y, 0).scale.set(1, 1.12, 0.9);

  // Cabeza. La pantalla sobresale un poco del frente y su borde queda hundido en la carcasa.
  const head = add(g, new THREE.Group(), 0, 1.15, 0);
  head.add(new THREE.Mesh(new RoundedBoxGeometry(2.2, 1.7, 1.6, 8, 0.5), M.pearl));
  add(head, new THREE.Mesh(new RoundedBoxGeometry(1.84, 1.14, 0.34, 6, 0.16), M.lens), 0, -0.02, 0.72);
  const face = add(head, new THREE.Group(), 0, -0.02, 0.895);
  const eyeGeo = new THREE.ShapeGeometry(rect(0.28, 0.42, 0.14), 24);
  const eyes = [-0.4, 0.4].map((x) => add(face, new THREE.Mesh(eyeGeo, M.glow), x, 0.1, 0));
  const eyeGlow = eyes.map((e) => glow(face, 0.85, e.position.x, 0.1, 0.03, 0.5));
  eyeGlow.forEach((s) => { s.name = 'ojo'; });
  const barGeo = new THREE.ShapeGeometry(rect(0.055, 0.16, 0.0275), 8);
  const mouth = [-2, -1, 0, 1, 2].map((i) => add(face, new THREE.Mesh(barGeo, M.glow), i * 0.1, -0.3, 0));
  for (const s of [-1, 1]) {
    add(head, new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 48), M.blue), s * 1.12, 0, 0).rotation.z = Math.PI / 2;
    add(head, new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 40), M.pearl), s * 1.24, 0, 0).rotation.z = Math.PI / 2;
    add(head, new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 12, 48), M.glow), s * 1.225, 0, 0).rotation.y = Math.PI / 2;
  }
  add(head, new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.1, 32), M.pearl), 0.32, 0.86, 0);
  head.add(capsule(new V(0.32, 0.86, 0), new V(0.44, 1.34, 0), 0.032, M.line));
  const tip = add(head, new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), M.glow), 0.45, 1.4, 0);
  const tipGlow = glow(head, 0.7, 0.45, 1.4, 0, 0.4);

  // Cuello y torso (perfil torneado, un poco aplanado de frente).
  const body = add(g, new THREE.Group());
  add(body, new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.36, 32), M.line), 0, 0.32, 0);
  const torso = add(body, new THREE.Group(), 0, -0.55, 0);
  const prof = new THREE.SplineCurve([[0.001, -0.72], [0.38, -0.7], [0.62, -0.58], [0.76, -0.35], [0.84, -0.02], [0.86, 0.22],
    [0.8, 0.46], [0.62, 0.64], [0.3, 0.72], [0.001, 0.72]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(48);
  add(torso, new THREE.Mesh(new THREE.LatheGeometry(prof, 72, Math.PI), M.pearl)).scale.z = 0.78;
  add(torso, new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 40), M.lens), 0, -0.7, 0);

  // Núcleo de luz en el pecho: disco oscuro, bisel, arco que gira y brillo que respira.
  const core = add(torso, new THREE.Group(), 0, 0.08, 0.64);
  add(core, new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.12, 48), M.lens)).rotation.x = Math.PI / 2;
  add(core, new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 16, 48), M.pearl), 0, 0, 0.04);
  const arc = add(core, new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.026, 12, 48, Math.PI * 1.4), M.glow), 0, 0, 0.065);
  add(core, new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 14), M.glow), 0, 0, 0.06);
  const coreGlow = glow(core, 0.9, 0, 0, 0.12, 0.45);

  // Brazo izquierdo en reposo; el derecho saluda desde el codo.
  joint(body, 0.22, -0.88, -0.2);
  body.add(capsule(new V(-0.98, -0.3, 0), new V(-1.16, -0.78, 0), 0.14, M.pearl));
  joint(body, 0.15, -1.16, -0.78);
  body.add(capsule(new V(-1.16, -0.78, 0), new V(-1.1, -1.18, 0), 0.13, M.pearl));
  hand(body, -1.08, -1.32);
  const arm = add(body, new THREE.Group(), 0.88, -0.2, 0);
  joint(arm, 0.22, 0, 0);
  arm.add(capsule(new V(0.1, -0.05, 0), new V(0.62, 0.18, 0), 0.14, M.pearl));
  const fore = add(arm, new THREE.Group(), 0.68, 0.2, 0);
  joint(fore, 0.15, 0, 0);
  fore.add(capsule(new V(0, 0, 0), new V(0.06, 0.5, 0), 0.13, M.pearl));
  hand(fore, 0.07, 0.66);

  // Flota sobre dos anillos de luz.
  const hover = add(g, new THREE.Group(), 0, -1.42, 0);
  const h1 = add(hover, new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 12, 64), M.glow));
  const h2 = add(hover, new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.022, 12, 48), M.glow), 0, -0.16, 0);
  h1.rotation.x = h2.rotation.x = Math.PI / 2;
  glow(hover, 1.3, 0, -0.08, 0, 0.3);

  return {
    obj: g,
    tick(t, look = { x: 0, y: 0 }) {
      head.rotation.set(look.y * 0.28, look.x * 0.5, -look.x * 0.04);
      body.rotation.y = look.x * 0.15;
      face.position.x = look.x * 0.07;
      face.position.y = -0.02 - look.y * 0.05;
      const ph = t % 4.6, blink = ph < 0.18 ? Math.max(0.08, Math.abs(Math.cos((ph / 0.18) * Math.PI))) : 1;
      eyes.forEach((e, i) => { e.scale.y = blink; eyeGlow[i].material.opacity = 0.5 * blink; });
      const talk = 0.5 + 0.5 * Math.sin(t * 0.7);
      mouth.forEach((m, i) => { m.scale.y = 0.35 + 0.65 * talk * Math.abs(Math.sin(t * 7 + i * 1.3)); });
      const pulse = 0.5 + 0.5 * Math.sin(t * 3);
      tip.scale.setScalar(0.9 + 0.2 * pulse);
      tipGlow.material.opacity = 0.25 + 0.25 * pulse;
      arc.rotation.z = -t * 1.5;
      coreGlow.material.opacity = 0.35 + 0.15 * Math.sin(t * 2);
      fore.rotation.z = 0.1 + 0.4 * Math.max(0, Math.sin(t * 0.9)) * Math.sin(t * 7);
      h1.scale.setScalar(1 + 0.06 * Math.sin(t * 3));
      h2.position.y = -0.16 - 0.03 * Math.sin(t * 3);
    },
  };
}
