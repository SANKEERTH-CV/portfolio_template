// Portrait sequence player for /sequence/000.webp .. 119.webp.
// Mirrors the Clip interface used by Stage so boot, scrub, and render work cleanly.

export class SequenceClip {
  constructor({ count = 120, baseUrl = 'public/sequence_cutout/', pad = 3, ext = '.webp' } = {}) {
    this.count = count;
    this.baseUrl = baseUrl;
    this.pad = pad;
    this.ext = ext;
    this.frames = new Array(count).fill(null);
    this.w = 800;
    this.h = 450;
    this.ready = false;
    this.isSequence = true;
    this.el = null;
    this.current = 0;
    this.target = 0;
    this.uploadedIdx = -1;
    this.playing = false;
  }

  _url(i) {
    return `${this.baseUrl}${String(i).padStart(this.pad, '0')}${this.ext}`;
  }

  _loadFrame(i) {
    if (this.frames[i]) return Promise.resolve(this.frames[i]);
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        this.frames[i] = img;
        if (img.naturalWidth) {
          this.w = img.naturalWidth;
          this.h = img.naturalHeight;
        }
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = this._url(i);
    });
  }

  async whenReady() {
    // Load key bootstrap frames first so initial render starts fast without delay.
    const keyIndices = [];
    for (let i = 0; i < this.count; i += 6) keyIndices.push(i);
    if (!keyIndices.includes(this.count - 1)) keyIndices.push(this.count - 1);

    await Promise.all(keyIndices.map((i) => this._loadFrame(i)));
    this.el = this.frames[0] || this.frames.find(Boolean);
    this.ready = !!this.el;

    // Stream remaining frames quietly in the background for silky scrolling.
    const rest = [];
    for (let i = 0; i < this.count; i++) {
      if (!this.frames[i]) rest.push(i);
    }
    (async () => {
      for (let i = 0; i < rest.length; i += 8) {
        await Promise.all(rest.slice(i, i + 8).map((idx) => this._loadFrame(idx)));
      }
    })();
  }

  async play() {
    this.playing = true;
    return true;
  }

  pause() {
    this.playing = false;
  }

  setTarget(norm) {
    this.target = Math.max(0, Math.min(1, norm)) * (this.count - 1);
  }

  step(dt, idleTime = 0, scrollProgress = 0) {
    // When at top of page, breathe gently across early frames; scrolling scrubs 0..119.
    if (scrollProgress <= 0.01) {
      const wave = (Math.sin(idleTime * 0.45 - Math.PI / 2) * 0.5 + 0.5) * 28;
      this.target = wave;
    } else {
      this.target = Math.max(0, Math.min(1, scrollProgress)) * (this.count - 1);
    }
    const k = 1 - Math.exp(-8.5 * Math.min(0.05, dt));
    this.current += (this.target - this.current) * k;
  }

  nearestReady(idx) {
    if (this.frames[idx]) return idx;
    for (let d = 1; d < this.count; d++) {
      if (idx - d >= 0 && this.frames[idx - d]) return idx - d;
      if (idx + d < this.count && this.frames[idx + d]) return idx + d;
    }
    return 0;
  }

  poll() {
    if (!this.ready) return false;
    const want = Math.max(0, Math.min(this.count - 1, Math.round(this.current)));
    const idx = this.nearestReady(want);
    if (idx !== this.uploadedIdx && this.frames[idx]) {
      this.el = this.frames[idx];
      this.uploadedIdx = idx;
      return true;
    }
    return false;
  }

  box() {
    // Full 16:9 RGBA cutout frame
    return [0.0, 0.0, 1.0, 1.0];
  }

  seamFade() {
    return 1;
  }
}
