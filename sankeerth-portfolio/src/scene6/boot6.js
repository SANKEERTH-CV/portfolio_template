// The finale's lifecycle:
// Frame 1: Giant red-fog SANKEERTH closing shot with Sankeerth's portrait.
// Frame 2: Slides in from the left on scroll (or via "Contact" nav) with the
// live Formspark-powered Get in Touch section from Contact.tsx.

import { createGL } from '../gl/renderer.js';
import { Finale } from './finale.js';
import { sample6, T6 } from './timeline6.js';

const FORMSPARK_FORM_ID = 'zgMztAu58';
const damp = (v, to, k, dt) => v + (to - v) * (1 - Math.exp(-k * dt));

export async function initFinale() {
  const section = document.getElementById('fin');
  const back = document.getElementById('finBack');
  const front = document.getElementById('finMan');
  if (!section || !back || !front) return null;

  const glB = createGL(back);
  const glF = glB ? createGL(front, { alpha: true }) : null;
  if (!glB || !glF) {
    section.classList.add('is-fallback', 'is-set');
  }

  const fin = glB && glF ? new Finale(back, glB, front, glF) : null;
  if (fin) await fin.load();

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const caps = [...section.querySelectorAll('.f-cap')];
  caps.forEach((el, i) => el.style.setProperty('--li', String(i)));

  // ---- Frame 2: Interactive Contact Stage ----------------------------------
  const stage1 = document.getElementById('finStage1');
  const dim = document.getElementById('finDim');
  const frame2 = document.getElementById('finFrame2');
  const frame2Ready = !!frame2;
  if (frame2) frame2.hidden = false;

  // Wire up Formspark submission (matching Contact.tsx)
  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('contactSubmit');
  const errBox = document.getElementById('contactError');
  const okBox = document.getElementById('contactSuccess');
  const resetBtn = document.getElementById('contactReset');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (errBox) { errBox.hidden = true; errBox.textContent = ''; }
    if (submitBtn) { submitBtn.disabled = true; submitBtn.classList.add('is-busy'); }

    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch(`https://submit-form.com/${FORMSPARK_FORM_ID}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const detail = res.status === 500 ? 'Check your Formspark ID' : res.statusText;
        throw new Error(`Server error (${res.status}): ${detail}`);
      }
      form.hidden = true;
      if (okBox) okBox.hidden = false;
    } catch (err) {
      if (errBox) {
        errBox.textContent = err?.message || 'Failed to submit. Please try again.';
        errBox.hidden = false;
      }
    } finally {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.classList.remove('is-busy'); }
    }
  });

  resetBtn?.addEventListener('click', () => {
    form?.reset();
    if (form) form.hidden = false;
    if (okBox) okBox.hidden = true;
  });

  const sstep = (v) => v * v * v * (v * (v * 6 - 15) + 10);
  let p2 = 0;

  let resizeId;
  function place() {
    if (fin) {
      fin.resize(window.innerWidth, window.innerHeight,
        Math.min(window.devicePixelRatio || 1, 2));
    }
    section.classList.toggle('is-portrait',
      window.innerWidth / window.innerHeight < 0.75);
  }
  place();
  window.addEventListener('resize', () => {
    clearTimeout(resizeId);
    resizeId = setTimeout(place, 140);
  });

  const ptr = { tx: 0, ty: 0, x: 0, y: 0, inside: false };
  section.addEventListener('pointermove', (e) => {
    const r = section.getBoundingClientRect();
    ptr.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    ptr.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    ptr.inside = true;
  }, { passive: true });
  section.addEventListener('pointerleave', () => { ptr.inside = false; });

  const state = { started: 0, running: false, visible: false, raf: 0, last: 0 };

  const frame = (now) => {
    if (!state.running) return;
    const dt = Math.min(0.05, (now - state.last) / 1000 || 0.016);
    state.last = now;
    const t = reduced ? T6.live + 2 : (now - state.started) / 1000;
    const s = sample6(t);

    ptr.x = damp(ptr.x, ptr.inside ? ptr.tx : 0, 2.6, dt);
    ptr.y = damp(ptr.y, ptr.inside ? ptr.ty : 0, 2.6, dt);
    if (fin) {
      fin.par.x = ptr.x;
      fin.par.y = ptr.y;
      fin.render(t, s);
    }

    if (frame2Ready) {
      const r = section.getBoundingClientRect();
      const room = section.offsetHeight - window.innerHeight;
      const raw = room > 4 ? Math.min(1, Math.max(0, -r.top / room)) : 0;
      p2 = reduced ? raw : damp(p2, raw, 6.0, dt);
      const e = sstep(Math.min(1, Math.max(0, (p2 - 0.14) / 0.72)));
      frame2.style.transform = `translate3d(${((e - 1) * 103).toFixed(3)}%, 0, 0)`;
      frame2.style.pointerEvents = e > 0.4 ? 'auto' : 'none';
      frame2.setAttribute('aria-hidden', e > 0.4 ? 'false' : 'true');
      if (!reduced && e > 0.001 && e < 0.995) {
        frame2.style.filter =
          `blur(${((1 - e) * 6).toFixed(2)}px) brightness(${(0.72 + 0.28 * e).toFixed(3)})`;
      } else if (frame2.style.filter) {
        frame2.style.filter = '';
      }
      if (stage1) stage1.style.transform = `translate3d(${(e * 4.5).toFixed(3)}%, 0, 0)`;
      if (dim) dim.style.opacity = (e * 0.58).toFixed(3);
    }

    if (s.caps > 0) section.classList.add('is-caps');
    if (s.bar > 0) section.classList.add('is-bar');
    state.raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (state.running) return;
    state.running = true;
    state.last = performance.now();
    if (!state.started) state.started = performance.now();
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

  window.__finale = fin;
  return { fin, section };
}
