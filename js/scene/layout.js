// Cámara y posición de cada objeto según la disposición.
import * as THREE from 'three';

export const FOV = 30;
export const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
export const VIEW_DIR = new THREE.Vector3(0, 0.2, 1).normalize(); // cámara un poco por encima

// Poses por disposición: [x, y, z, rotX, rotY, rotZ, escala]. Sin pose = el objeto no se muestra.
export const POSES = {
  cluster: {
    mail: [-2.3, 2.15, -1.05, 0.12, 0.3, 0.1, 0.95],
    doc: [-2.35, 0.3, 0.1, 0.02, 0.42, -0.08, 1],
    gears: [0.15, -0.1, -0.25, -0.1, -0.22, 0, 1],
    dash: [2.3, -1.3, 0.35, 0.04, -0.45, 0.03, 1],
    badge: [3.15, -0.45, 0.95, 0, -0.35, 0, 1],
    chat: [2.4, 2.05, -0.75, 0.05, -0.4, 0.06, 1],
    cam: [-1.75, -2.05, 0.5, 0.18, 0.55, -0.06, 1],
    code: [-0.15, 2.75, -1.7, 0.1, 0.12, -0.06, 0.85],
  },
  wide: {
    mail: [-4.6, 0.75, -0.6, 0.1, 0.3, 0.08, 0.95],
    doc: [-3.6, -0.55, 0.15, 0.02, 0.4, -0.06, 1],
    gears: [0, -0.2, -0.25, -0.08, -0.15, 0, 1],
    dash: [3.7, -0.55, 0.3, 0.04, -0.42, 0.03, 1],
    badge: [4.55, 0.15, 0.9, 0, -0.35, 0, 1],
    chat: [4.3, 1.35, -0.8, 0.05, -0.35, 0.05, 0.85],
  },
  trio: {
    dash: [-2.75, 0, 0, 0.05, 0.35, 0.03, 1],
    chat: [0, 0.08, 0, 0.05, 0, -0.03, 1.08],
    cam: [2.7, -0.05, 0, 0.12, -0.38, 0.04, 1.18],
  },
  porvoz: { call: [0, 0, 0, 0, 0.3, 0.05, 1] },
  helpdesk: { helpdesk: [0, 0, 0, 0, 0.16, 0, 1] },
  kuni: { kuni: [0, 0, 0, 0, -0.14, -0.03, 1] },
  tender: { tender: [0, 0, 0, 0.06, -0.28, 0, 1] },
  lab: { lab: [0, 0, 0, 0, -0.22, 0, 1] },
  compliance: { compliance: [0, 0, 0, 0, -0.22, 0.02, 1] },
};

// Caja donde cabe el grupo, en px del canvas: [x0, y0, x1, y1, holgura].
export const BOXES = {
  right: (w, h) => [Math.max(w * 0.47, Math.min(640, w * 0.62)), h * 0.1, w * 0.975, h * 0.95, 0.93],
  top: (w, h) => [w * 0.03, h * 0.07, w * 0.97, h * 0.46, 0.96],
  center: (w, h) => [0, 0, w, h, 0.92],
  porvoz: (w, h) => [0, 0, w, h * 0.98, 1],
  kuni: (w, h) => [0, 0, w, h * 0.97, 1.04],
  helpdesk: (w, h) => [0, 0, w, h * 0.98, 1.04],
  tender: (w, h) => [0, 0, w, h, 0.98],
  lab: (w, h) => [0, 0, w, h, 0.98],
  compliance: (w, h) => [0, 0, w, h, 1],
};
