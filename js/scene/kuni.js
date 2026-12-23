// Kuni: celular con la pantalla de inicio de la app, dos avisos que flotan y una vela encendida.
import * as THREE from 'three';
import { rect, softExtrude, canvasTexture } from './geometry.js';
import { font, box, write, face, plate } from './draw.js';

const DEEP = '#2e1a47', PURPLE = '#553675', LILAC = '#f6f2fc', INK = '#22152f', GOLD = '#ffc45a';

function drawApp(x) {
  x.fillStyle = LILAC; x.fillRect(0, 0, 648, 1280);
  write(x, 'kuni', 152, 116, font(800, 58), PURPLE);
  write(x, 'Good morning, Ana', 44, 216, font(700, 50), INK);

  box(x, 40, 254, 568, 308, 40, DEEP);
  box(x, 76, 292, 148, 48, 24, '#c8323c');
  write(x, 'Live', 150, 326, font(700, 30), '#fff', 'center');
  write(x, 'Live rosary', 76, 404, font(700, 54), '#fff');
  write(x, 'Tonight, 8:00 pm', 76, 450, font(500, 33), '#d9c9f5');
  box(x, 76, 476, 152, 60, 30, '#c9b0f5');
  write(x, 'Join', 152, 517, font(700, 32), DEEP, 'center');

  box(x, 40, 590, 568, 372, 40, '#fff');
  write(x, 'Prayer of the day', 76, 654, font(700, 34), PURPLE);
  ['Jesus, I trust in you.', 'Teach me to stay', 'with you in', 'silence.'].forEach((l, i) => write(x, l, 76, 728 + i * 62, font(600, 50), INK));

  box(x, 40, 990, 568, 112, 56, PURPLE);
  write(x, 'Pray for someone', 324, 1062, font(700, 44), '#fff', 'center');

  // barra inferior: inicio, en vivo, iglesias y cuenta
  x.fillStyle = '#fff'; x.fillRect(0, 1134, 648, 146);
  x.lineWidth = 6; x.lineCap = x.lineJoin = 'round';
  const icon = (cx, on, path) => { x.save(); x.translate(cx, 1196); x.strokeStyle = on ? PURPLE : '#a99bbb'; x.beginPath(); path(); x.stroke(); x.restore(); };
  icon(100, true, () => { x.moveTo(-24, 0); x.lineTo(0, -24); x.lineTo(24, 0); x.moveTo(-17, -4); x.lineTo(-17, 24); x.lineTo(17, 24); x.lineTo(17, -4); });
  icon(249, false, () => { x.arc(0, 0, 7, 0, 7); x.moveTo(19, -17); x.arc(0, 0, 25, -0.75, 0.75); x.moveTo(-19, 17); x.arc(0, 0, 25, Math.PI - 0.75, Math.PI + 0.75); });
  icon(399, false, () => { x.moveTo(0, -30); x.lineTo(0, -12); x.moveTo(-8, -23); x.lineTo(8, -23); x.moveTo(-20, 24); x.lineTo(-20, 4); x.lineTo(0, -12); x.lineTo(20, 4); x.lineTo(20, 24); x.closePath(); });
  icon(548, false, () => { x.arc(0, -10, 13, 0, 7); x.moveTo(-23, 25); x.arc(0, 25, 23, Math.PI, 0); });
}

export function makeKuni(M, tex) {
  const g = new THREE.Group(), phone = new THREE.Group(), W = 1.62, H = 3.2;
  g.add(phone);

  const frame = new THREE.MeshPhysicalMaterial({ color: 0x1b1226, roughness: 0.38 });
  phone.add(new THREE.Mesh(softExtrude(rect(W + 0.14, H + 0.14, 0.35), 0.14, 0.07), frame));
  const map = canvasTexture(648, 1280, drawApp);
  const screen = face(W, H, 0.28, map);
  screen.position.z = 0.145;
  phone.add(screen);
  const logo = new Image();
  logo.onload = () => { // el logo trae fondo blanco: "multiply" lo deja sobre el lila
    const x = map.image.getContext('2d');
    x.globalCompositeOperation = 'multiply';
    x.drawImage(logo, 40, 52, 96, 96 * (logo.height / logo.width));
    x.globalCompositeOperation = 'source-over';
    map.needsUpdate = true;
  };
  logo.src = new URL('../../assets/projects/kuni-logo.webp', import.meta.url).href;

  const notices = [
    [plate(M, 'Your prayer is lit', 'People pray with you', '#fff0d2', '#e8a33a', 1.76), 1.24, 1.62],
    [plate(M, 'Verified church', 'Near you', '#dff3e8', '#2f8f5b', 1.56), -1.32, -0.66],
  ];
  notices.forEach(([n, x, y]) => { n.position.set(x, y, 0.5); g.add(n); });

  const candle = new THREE.Group();
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.74, 40), M.wax);
  const flame = new THREE.Mesh(
    new THREE.LatheGeometry([[0, 0], [0.1, 0.07], [0.13, 0.17], [0.085, 0.31], [0, 0.5]].map(([x, y]) => new THREE.Vector2(x, y)), 24),
    new THREE.MeshBasicMaterial({ color: 0xffa41b, toneMapped: false }),
  );
  flame.position.y = 0.4;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.halo, color: GOLD, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }));
  halo.position.y = 0.6;
  candle.add(wax, flame, halo);
  candle.position.set(1.32, -1.28, 0.6);
  g.add(candle);

  return {
    obj: g,
    tick(t) {
      notices.forEach(([n, , y], i) => {
        n.position.y = y + 0.07 * Math.sin(t * 1.1 + i * 2.4);
        n.rotation.set(0, 0.08 * Math.sin(t * 0.7 + i), 0.03 * Math.sin(t * 0.9 + i * 2));
      });
      flame.scale.set(1, 1 + 0.14 * Math.sin(t * 9) + 0.07 * Math.sin(t * 17), 1);
      flame.rotation.z = 0.1 * Math.sin(t * 5);
      halo.scale.setScalar(1.25 + 0.1 * Math.sin(t * 7));
    },
  };
}
