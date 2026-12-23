const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Escenas 3D: el robot del inicio y las de los proyectos, que se crean al acercarse.
// Si no hay WebGL o no carga Three.js, la página queda completa sin ellas.
const engine = Promise.all([import('./hero3d.js'), document.fonts.load('600 40px "Host Grotesk"')]).then(([m]) => m);
const noWebgl = () => document.documentElement.classList.add('no-webgl');
// Una escena a la vez, con una pausa en medio, para que la página responda mientras cargan.
let queue = Promise.resolve();
const load = (canvas, arrangement) => {
  queue = queue.then(() => engine).then((m) => m.initHero(canvas, { reducedMotion, arrangement })).catch(noWebgl)
    .then(() => new Promise((done) => setTimeout(done, 30)));
};
load(document.getElementById('hero-canvas'));
const near = new IntersectionObserver((entries) => entries.filter((e) => e.isIntersecting).forEach(({ target }) => {
  near.unobserve(target);
  load(target, target.dataset.scene);
}), { rootMargin: '400px' });
document.querySelectorAll('canvas[data-scene]').forEach((c) => near.observe(c));

// Las pantallas se inclinan hacia el cursor
if (!reducedMotion && matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.tile__art').forEach((art) => {
    const tile = art.closest('.tile');
    tile.addEventListener('pointermove', (e) => {
      const r = tile.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      art.style.transform = `perspective(1100px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg)`;
    });
    tile.addEventListener('pointerleave', () => { art.style.transform = ''; });
  });
}

// Foto del remo: técnica correcta o error lumbar
const demo = document.getElementById('row');
const rowButtons = demo.querySelectorAll('[data-row]');
rowButtons.forEach((btn) => btn.addEventListener('click', () => {
  demo.dataset.state = btn.dataset.row;
  rowButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
}));
