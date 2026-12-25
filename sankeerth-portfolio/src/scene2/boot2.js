// Scene two's lifecycle — Sankeerth's Skills & Tech Universe.
// Uses the procedural WebGL 3D room (universe.js) paired with a crisp
// interactive Skill Matrix overlay containing all 5 categories from Skills.tsx.

import { createGL } from '../gl/renderer.js';
import { Universe } from './universe.js';
import { T2 } from './timeline2.js';
import { TECH_SKILLS, SKILL_CATEGORIES } from './techLogos.js';

export async function initUniverse() {
  const section = document.getElementById('universe');
  const canvas = document.getElementById('uniStage');
  const matrixGrid = document.getElementById('skillsMatrixGrid');
  const matrixToggle = document.getElementById('skillsToggle');
  const matrixClose = document.getElementById('skillsClose');
  const matrixModal = document.getElementById('skillsMatrix');
  const hoverHint = document.getElementById('uniActiveSkill');
  if (!section || !canvas) return null;

  // Populate the full 5-category Skill Matrix drawer
  if (matrixGrid) {
    matrixGrid.innerHTML = SKILL_CATEGORIES.map((cat) => `
      <article class="sk-cat">
        <h3>${cat.title}</h3>
        <ul>${cat.skills.map((s) => `<li><span>▹</span><span>${s}</span></li>`).join('')}</ul>
      </article>
    `).join('');
  }

  const setMatrix = (open) => {
    if (!matrixModal || !matrixToggle) return;
    matrixModal.hidden = !open;
    section.classList.toggle('is-matrix', open);
    matrixToggle.setAttribute('aria-expanded', String(open));
  };
  matrixToggle?.addEventListener('click', () => setMatrix(matrixModal?.hidden !== false));
  matrixClose?.addEventListener('click', () => setMatrix(false));
  matrixModal?.addEventListener('click', (e) => {
    if (e.target === matrixModal) setMatrix(false);
  });

  const gl = createGL(canvas);
  if (!gl) {
    section.classList.add('is-fallback', 'is-on');
    setMatrix(true);
    return null;
  }

  const uni = new Universe(canvas, gl);
  await uni.load();

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarseMQ = matchMedia('(pointer: coarse)');
  const state = { started: 0, running: false, visible: false, raf: 0, last: 0 };

  function place() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    uni.resize(window.innerWidth, window.innerHeight, dpr);
  }
  place();
  let resizeId;
  window.addEventListener('resize', () => {
    clearTimeout(resizeId);
    resizeId = setTimeout(place, 140);
  });

  section.addEventListener('pointermove', (e) => {
    if (coarseMQ.matches) return;
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    uni.pointer.tx = (x / r.width) * 2 - 1;
    uni.pointer.ty = (y / r.height) * 2 - 1;
    uni.pointer.inside = true;
    const hit = uni.pick(x, y);
    uni.hovered = hit;
    canvas.style.cursor = hit >= 0 ? 'pointer' : '';
    if (hoverHint) {
      if (hit >= 0 && TECH_SKILLS[hit]) {
        const sk = TECH_SKILLS[hit];
        hoverHint.textContent = `${sk.title} — ${sk.sub}`;
        hoverHint.classList.add('is-visible');
      } else {
        hoverHint.classList.remove('is-visible');
      }
    }
  }, { passive: true });

  section.addEventListener('pointerleave', () => {
    uni.pointer.inside = false;
    uni.hovered = -1;
    canvas.style.cursor = '';
    hoverHint?.classList.remove('is-visible');
  });

  canvas.addEventListener('click', () => {
    if (uni.hovered >= 0) setMatrix(true);
  });

  const frame = (now) => {
    if (!state.running) return;
    const dt = Math.min(0.05, (now - state.last) / 1000 || 0.016);
    state.last = now;
    const t = reduced ? T2.settled + 1 : (now - state.started) / 1000;
    const r = section.getBoundingClientRect();
    const room = Math.max(1, section.offsetHeight - window.innerHeight);
    const scroll = Math.min(1, Math.max(0, -r.top / room));
    uni.render(t, dt, scroll);
    state.raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (state.running) return;
    state.running = true;
    state.last = performance.now();
    if (!state.started) state.started = performance.now();
    section.classList.add('is-on');
    state.raf = requestAnimationFrame(frame);
  };
  const stop = () => { state.running = false; cancelAnimationFrame(state.raf); };

  new IntersectionObserver((entries) => {
    for (const e of entries) {
      state.visible = e.isIntersecting;
      if (e.isIntersecting) start(); else stop();
    }
  }, { threshold: 0.15 }).observe(section);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') stop();
    else if (state.visible) start();
  });

  window.__uni = uni;
  return { uni, section };
}
