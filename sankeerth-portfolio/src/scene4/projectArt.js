// Procedural dark-cinema cover art generator for GitHub projects
// that do not have custom screenshots, matching the #000 / #de1b1c / amber aesthetic.

export function buildProjectCover(card) {
  const W = 640;
  const H = 400;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');

  const [r, gr, b] = card.tint.map((v) => Math.round(v * 255));
  const accent = `rgb(${r}, ${gr}, ${b})`;
  const accentSoft = `rgba(${r}, ${gr}, ${b}, 0.26)`;
  const accentGlow = `rgba(${r}, ${gr}, ${b}, 0.45)`;

  // Deep obsidian background
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0d0b0e');
  bg.addColorStop(1, '#040406');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // Accent radial glow
  const rad = g.createRadialGradient(W * 0.62, H * 0.36, 12, W * 0.62, H * 0.36, 280);
  rad.addColorStop(0, accentGlow);
  rad.addColorStop(0.55, accentSoft);
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, W, H);

  // Architectural perspective grid
  g.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  g.lineWidth = 1;
  for (let x = 40; x < W; x += 40) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();
  }
  for (let y = 40; y < H; y += 40) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
  }

  // Concentric technical radar rings on right half
  const cx = W * 0.68;
  const cy = H * 0.38;
  for (const radius of [58, 96, 138]) {
    g.strokeStyle = `rgba(${r}, ${gr}, ${b}, ${radius === 96 ? 0.45 : 0.22})`;
    g.lineWidth = radius === 96 ? 1.8 : 1;
    g.beginPath();
    g.arc(cx, cy, radius, 0, Math.PI * 2);
    g.stroke();
  }

  // Subtle geometric nodes around the ring
  g.fillStyle = accent;
  for (let k = 0; k < 5; k++) {
    const ang = (k / 5) * Math.PI * 2 + (Number(card.num) || 1) * 0.7;
    const nx = cx + Math.cos(ang) * 96;
    const ny = cy + Math.sin(ang) * 96;
    g.beginPath();
    g.arc(nx, ny, 3.5, 0, Math.PI * 2);
    g.fill();
  }

  // Emblem badge in the center of the ring
  g.fillStyle = 'rgba(255, 255, 255, 0.9)';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '700 32px Oswald, "Arial Narrow", sans-serif';
  g.fillText(card.badge || card.num, cx, cy);

  // Subtle top-left repo tag
  g.textAlign = 'left';
  g.fillStyle = 'rgba(255, 255, 255, 0.45)';
  g.font = '500 13px Oswald, "Arial Narrow", sans-serif';
  g.fillText((card.repo || '').toUpperCase(), 26, 30);

  return c.toDataURL('image/png');
}
