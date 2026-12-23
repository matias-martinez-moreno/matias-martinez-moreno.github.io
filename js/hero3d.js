// Escena 3D de la página y de los banners. Aquí está lo que se usa desde fuera (initHero y renderStill);
// cada objeto, los materiales y las posiciones están en js/scene/.
import * as THREE from 'three';
import { POSES } from './scene/layout.js';
import { buildScene } from './scene/scene.js';

function makeRenderer(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power', ...opts });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  return renderer;
}

// Un solo motor para toda la página: el navegador limita los contextos WebGL y, con uno por escena, varias
// pestañas abiertas dejaban bloques vacíos. Cada escena se dibuja aquí y se copia a su canvas.
let shared;
function drawShared(s, ctx) {
  const { width: w, height: h } = ctx.canvas, gl = shared.domElement;
  if (shared.getContext().isContextLost()) return; // queda el último cuadro en vez de un hueco
  if (gl.width < w || gl.height < h) shared.setSize(Math.max(gl.width, w), Math.max(gl.height, h), false);
  shared.setViewport(0, 0, w, h);
  shared.setScissor(0, 0, w, h);
  shared.setScissorTest(true);
  shared.render(s.scene, s.camera);
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(gl, 0, gl.height - h, w, h, 0, 0, w, h);
}

// arrangement: 'cluster' (robot del inicio) o la escena de un proyecto: 'tender', 'lab', 'compliance', 'helpdesk', 'porvoz' o 'kuni'.
export async function initHero(canvas, { reducedMotion = false, arrangement = 'cluster' } = {}) {
  const narrow = matchMedia('(pointer: coarse)').matches || innerWidth < 768;
  shared ??= makeRenderer(document.createElement('canvas')); // lanza error si no hay WebGL
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, narrow ? 1.5 : 1.5);
  const s = buildScene(shared, arrangement, { orbits: false });
  await shared.compileAsync(s.scene, s.camera); // compila sin congelar la página

  const pointer = { x: 0, y: 0 }, pointerTarget = { x: 0, y: 0 };
  let scroll = 0, scrollTarget = 0, time = 4, enter = reducedMotion ? 1 : 0, last = 0, raf = 0, onScreen = true;

  const draw = () => {
    s.update(time, pointer, scroll, 1 - (1 - enter) ** 4);
    drawShared(s, ctx);
  };

  const resize = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    s.layout(w, h, arrangement === 'cluster' ? 'center' : arrangement);
    draw(); // cambiar el tamaño borra el canvas
  };

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    time += dt;
    enter = Math.min(1, enter + dt / 1.1);
    const k = 1 - Math.exp(-dt * 3);
    pointer.x += (pointerTarget.x - pointer.x) * k;
    pointer.y += (pointerTarget.y - pointer.y) * k;
    scroll += (scrollTarget - scroll) * k;
    draw();
  };

  const start = () => {
    if (raf || reducedMotion || document.hidden || !onScreen) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  const onPointer = (e) => {
    const r = canvas.getBoundingClientRect(); // relativo al robot, para que mire de verdad al cursor
    pointerTarget.x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (innerWidth / 2)));
    pointerTarget.y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (innerHeight / 2)));
  };
  const onScroll = () => { scrollTarget = Math.min(scrollY / (canvas.clientHeight || innerHeight), 1.5); };
  const onVisibility = () => (document.hidden ? stop() : start());

  resize(); // primer cuadro, ya con los programas listos
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; onScreen ? start() : stop(); });
  io.observe(canvas);

  if (!reducedMotion) {
    addEventListener('pointermove', onPointer, { passive: true });
    if (arrangement === 'cluster') { addEventListener('scroll', onScroll, { passive: true }); onScroll(); }
    document.addEventListener('visibilitychange', onVisibility);
    start();
  }

  return {
    dispose() {
      stop();
      ro.disconnect();
      io.disconnect();
      removeEventListener('pointermove', onPointer);
      removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      s.dispose();
    },
  };
}

// Un solo cuadro con fondo transparente, para banners y la imagen OG.
// layout: 'right' (por defecto), 'top', 'center' (robot centrado), 'wide' (tubería de iconos en horizontal)
// o 'trio' (panel, chat y cámara en fila). 'wide' y 'trio' llenan el canvas centrados.
export function renderStill(canvas, { time = 4, width, height, layout = 'right', pixelRatio = 2, orbits = true } = {}) {
  const w = width ?? (canvas.clientWidth || 1);
  const h = height ?? (canvas.clientHeight || 1);
  const renderer = makeRenderer(canvas, { preserveDrawingBuffer: true });
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(w, h, width != null);
  const own = POSES[layout] ? layout : 'cluster';
  const s = buildScene(renderer, own, { orbits });
  s.layout(w, h, own === 'cluster' ? layout : 'center');
  s.update(time);
  renderer.render(s.scene, s.camera);
  s.dispose();
  renderer.dispose();
  return canvas;
}
