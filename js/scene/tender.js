// Buscador de precios: cada par de barras compara tu precio (naranja) con el del mercado (celeste) y la lupa las recorre.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { capsule, canvasTexture } from './geometry.js';
import { plate, font, write } from './draw.js';

const PAIRS = [[1.25, 1.35], [1.7, 1.3], [0.85, 0.98], [2.1, 2.16], [1.5, 1.54]]; // [mercado, tu precio]

export function makeTender(M) {
  const g = new THREE.Group(), FLOOR = -1.5;
  const add = (o, x, y, z, parent = g) => { o.position.set(x, y, z); parent.add(o); return o; };
  add(new THREE.Mesh(new RoundedBoxGeometry(4.1, 0.2, 2.1, 5, 0.09), M.pearl), 0, FLOOR - 0.1, 0);

  const unit = new RoundedBoxGeometry(0.4, 1, 0.4, 4, 0.06);
  unit.translate(0, 0.5, 0);
  const bars = PAIRS.map(([market, mine], i) => [[market, M.blueSoft, -0.32], [mine, M.orange, 0.22]].map(([h, mat, z]) => ({
    h, mesh: add(new THREE.Mesh(unit, mat), (i - 2) * 0.72, FLOOR, z),
  })));

  const lens = new THREE.Group();
  add(new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.085, 20, 64), M.pearl), 0, 0, 0, lens);
  add(new THREE.Mesh(new THREE.CircleGeometry(0.54, 48), M.glass), 0, 0, 0, lens);
  lens.add(capsule(new THREE.Vector3(0.46, -0.46, 0), new THREE.Vector3(0.62, -0.62, 0), 0.07, M.steel));
  lens.add(capsule(new THREE.Vector3(0.68, -0.68, 0), new THREE.Vector3(1.12, -1.12, 0), 0.13, M.gold));
  g.add(lens);

  const tags = [
    add(plate(M, '-8.6%', 'Below market', '#dff5e8', '#0b7a4b', 1.36, 1.2), -1.25, 1.18, 0.35),
    add(plate(M, '120,000+', 'Past prices', '#dce8ff', '#2b62f0', 1.42, 1.2), 1.0, 1.6, 0),
  ];

  const coinGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.09, 48);
  const coinFace = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: canvasTexture(128, 128, (x) => write(x, '$', 64, 98, font(800, 100), '#8a5a00', 'center')) });
  const coin = () => {
    const c = new THREE.Group();
    c.add(new THREE.Mesh(coinGeo, M.gold));
    [1, -1].forEach((s) => {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), coinFace);
      f.position.y = 0.047 * s; f.rotation.x = -s * Math.PI / 2;
      c.add(f);
    });
    return c;
  };
  [0, 1, 2].forEach((i) => add(coin(), 1.68 + (i % 2) * 0.04, FLOOR + 0.045 + i * 0.092, 0.72));
  const spin = add(new THREE.Group(), 1.7, FLOOR + 0.72, 0.72), flying = coin();
  flying.rotation.x = Math.PI / 2;
  spin.add(flying);

  return {
    obj: g,
    tick(t) {
      const at = 1.5 * Math.sin(t * 0.55);
      lens.position.set(at, -0.35 + 0.12 * Math.sin(t * 1.1), 1.05);
      lens.rotation.set(-0.1, 0.25 * Math.sin(t * 0.55), 0.1 * Math.sin(t * 0.8));
      bars.forEach((pair, i) => pair.forEach(({ h, mesh }, j) => { // la barra que está bajo la lupa crece un poco
        const near = Math.exp(-(((i - 2) * 0.72 - at) ** 2) * 5);
        mesh.scale.y = h * (1 + 0.14 * near + 0.03 * Math.sin(t * 1.3 + i + j * 0.6));
      }));
      tags.forEach((p, i) => { p.position.y = [1.18, 1.6][i] + 0.06 * Math.sin(t * 1.1 + i * 2); });
      spin.rotation.y = t * 1.6;
      spin.position.y = FLOOR + 0.72 + 0.08 * Math.sin(t * 1.8);
    },
  };
}
