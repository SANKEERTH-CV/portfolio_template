// The finale's two canvases, both carrying the reference's own pixels.
//
//   back   the plate (wordmark + red fog + his smoke), staged and breathing
//   front  the man, matted out of the artwork, plus a quiet veil of
//          foreground smoke
//
// Both layers use the same cover mapping, so at rest the reassembly is the
// reference image exactly; the split is what buys the reveal and the few
// pixels of parallax depth between him, the title and the fog.

import { program, unitQuad, texture, upload, bind, loadImage } from '../gl/renderer.js';
import { V6, F6_PLATE, F6_MAN, F6_SMOKE } from '../gl/shaders6.js';

const FRAME = [1600, 900];

export class Finale {
  constructor(back, glB, front, glF) {
    this.back = { canvas: back, gl: glB };
    this.front = { canvas: front, gl: glF };
    this.pB = { plate: program(glB, V6, F6_PLATE, 'plate6') };
    this.pF = {
      man: program(glF, V6, F6_MAN, 'man6'),
      smoke: program(glF, V6, F6_SMOKE, 'smoke6'),
    };
    this.quadB = unitQuad(glB);
    this.quadF = unitQuad(glF);
    this.texB = { plate: texture(glB), grain: texture(glB, { wrap: 'repeat' }) };
    this.texF = { man: texture(glF), grain: texture(glF, { wrap: 'repeat' }) };
    this.par = { x: 0, y: 0 };
    // the man's box in frame px, from fin.json - set by boot6
    this.manBox = [580, 170, 450, 730];
  }

  async load() {
    const [grunge, grain, portrait] = await Promise.all([
      loadImage('public/tex/grunge.png'),
      loadImage('public/tex/grain.png'),
      loadImage('public/sequence_cutout/060.webp'),
    ]);
    await document.fonts?.ready;
    const plateCanvas = buildFinalePlate(grunge);
    const manCanvas = buildFinalePortrait(portrait);
    this.manBox = [330, 270, 940, 630];

    upload(this.back.gl, this.texB.plate, plateCanvas);
    upload(this.back.gl, this.texB.grain, grain);
    upload(this.front.gl, this.texF.man, manCanvas);
    upload(this.front.gl, this.texF.grain, grain);
  }

  resize(w, h, dpr) {
    for (const side of [this.back, this.front]) {
      const W = Math.round(w * dpr);
      const H = Math.round(h * dpr);
      if (side.canvas.width !== W || side.canvas.height !== H) {
        side.canvas.width = W;
        side.canvas.height = H;
      }
      side.gl.viewport(0, 0, W, H);
    }
    this.cssW = w;
    this.cssH = h;
    const s = Math.max(w / FRAME[0], h / FRAME[1]);
    this.fit = { s, ox: (w - FRAME[0] * s) / 2, oy: (h - FRAME[1] * s) / 2 };
  }

  render(t, s) {
    const aspect = this.cssW / this.cssH;
    const f = this.fit;
    const sx = this.cssW / (FRAME[0] * f.s);
    const sy = this.cssH / (FRAME[1] * f.s);
    const ox = -f.ox / (FRAME[0] * f.s);
    const oy = -f.oy / (FRAME[1] * f.s);

    {
      const gl = this.back.gl;
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindVertexArray(this.quadB);
      const pr = this.pB.plate;
      gl.useProgram(pr.p);
      gl.uniform1i(pr.u.uPlate, bind(gl, this.texB.plate, 0));
      gl.uniform1i(pr.u.uGrain, bind(gl, this.texB.grain, 1));
      gl.uniform4f(pr.u.uCover, sx, sy, ox, oy);
      gl.uniform1f(pr.u.uTime, t);
      gl.uniform1f(pr.u.uAspect, aspect);
      gl.uniform1f(pr.u.uGlow, s.glow);
      gl.uniform1f(pr.u.uWord, s.word);
      gl.uniform2f(pr.u.uPar, this.par.x, this.par.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindVertexArray(null);
    }

    {
      const gl = this.front.gl;
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindVertexArray(this.quadF);

      if (s.man > 0.001) {
        // his quad: the frame box cover-mapped, drifting a couple of pixels
        // WITH the pointer (nearer than the plate) and rising as he arrives
        const b = this.manBox;
        const rise = (1 - s.man) * 0.03;
        const rect = [
          (b[0] * f.s + f.ox) / this.cssW + this.par.x * 0.004,
          (b[1] * f.s + f.oy) / this.cssH + this.par.y * 0.0025 + rise,
          b[2] * f.s / this.cssW,
          b[3] * f.s / this.cssH,
        ];
        const pr = this.pF.man;
        gl.useProgram(pr.p);
        gl.uniform1i(pr.u.uMan, bind(gl, this.texF.man, 0));
        gl.uniform4f(pr.u.uRect, ...rect);
        gl.uniform1f(pr.u.uOp, s.man);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      gl.blendFunc(gl.ONE, gl.ONE);
      {
        const pr = this.pF.smoke;
        gl.useProgram(pr.p);
        gl.uniform1i(pr.u.uGrain, bind(gl, this.texF.grain, 0));
        gl.uniform1f(pr.u.uTime, t);
        gl.uniform1f(pr.u.uAspect, aspect);
        gl.uniform1f(pr.u.uOp, s.fog);
        gl.uniform2f(pr.u.uPar, this.par.x, this.par.y);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.bindVertexArray(null);
    }
  }
}

function buildFinalePlate(grunge) {
  const W = 1600;
  const H = 900;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');

  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);

  // Deep crimson furnace bloom behind the wordmark
  const rad = g.createRadialGradient(W * 0.5, H * 0.52, 40, W * 0.5, H * 0.52, W * 0.48);
  rad.addColorStop(0, 'rgba(222, 27, 28, 0.58)');
  rad.addColorStop(0.45, 'rgba(130, 10, 12, 0.34)');
  rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, W, H);

  // Offscreen giant ultra-tall SANKEERTH lettering with vertical cream->crimson gradient
  const tc = document.createElement('canvas');
  tc.width = W;
  tc.height = H;
  const tg = tc.getContext('2d');
  tg.font = '400 540px Anton, "Arial Narrow", Impact, sans-serif';
  tg.textAlign = 'center';
  tg.textBaseline = 'middle';
  const text = 'SANKEERTH';
  const naturalW = tg.measureText(text).width || 1400;
  const scaleX = (W * 0.72) / naturalW;
  const scaleY = 1.48;

  tg.save();
  tg.translate(W * 0.5, H * 0.52);
  tg.scale(scaleX, scaleY);
  const grad = tg.createLinearGradient(0, -240, 0, 240);
  grad.addColorStop(0, '#fff5ec');
  grad.addColorStop(0.28, '#f0b8a8');
  grad.addColorStop(0.58, '#de1b1c');
  grad.addColorStop(1, '#580608');
  tg.fillStyle = grad;
  tg.fillText(text, 0, 0);
  tg.restore();

  // Overlay distressed texture inside the letterforms
  tg.globalCompositeOperation = 'source-atop';
  tg.globalAlpha = 0.28;
  const pat = tg.createPattern(grunge, 'repeat');
  if (pat) {
    tg.fillStyle = pat;
    tg.fillRect(0, 0, W, H);
  }
  tg.globalCompositeOperation = 'source-over';
  tg.globalAlpha = 1;

  g.drawImage(tc, 0, 0);
  return c;
}

function buildFinalePortrait(img) {
  const W = 940;
  const H = 630;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');

  // Draw the pre-segmented RGBA portrait cutout cleanly with only a soft bottom fade
  g.drawImage(img, 0, 0, W, H);

  const id = g.getImageData(0, 0, W, H);
  const d = id.data;
  for (let y = 0; y < H; y++) {
    const botFade = Math.min(1, Math.max(0, (1.0 - y / H) / 0.18));
    if (botFade >= 0.999) continue;
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4;
      d[idx + 3] = Math.round(d[idx + 3] * botFade);
    }
  }
  g.putImageData(id, 0, 0);
  return c;
}
