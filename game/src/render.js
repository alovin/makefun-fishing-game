// Painting the night: sky, moon, lantern dock, water, fish shadows, the line.
import { W, H, WATER_Y, ROD_TIP, SPOTS, RARITY_COLOR } from './config.js';
import { clamp } from './rng.js';

export function drawScene(ctx, state) {
  drawSky(ctx, state);
  drawHills(ctx, state);
  drawWater(ctx, state);
  drawFishShadows(ctx, state);
  drawDockAndAngler(ctx, state);
  drawLineAndBobber(ctx, state);
  if (state.hooked) drawFish(ctx, state.hooked.fish, state.hooked.fish.x, state.hooked.fish.y, 1.5, state.t, true);
  drawFx(ctx, state);
  drawVignette(ctx);
}

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, '#071228'); g.addColorStop(0.55, '#0d2447'); g.addColorStop(1, '#1b3a63');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, WATER_Y);
  for (const s of state.stars) {
    ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(state.t * 0.8 + s.tw));
    ctx.fillStyle = '#dfeaff'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // moon + halo
  const halo = ctx.createRadialGradient(1085, 158, 10, 1085, 158, 190);
  halo.addColorStop(0, 'rgba(255,240,200,0.5)'); halo.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = halo; ctx.fillRect(870, 40, 410, 330);
  ctx.fillStyle = '#fdf3d0'; ctx.beginPath(); ctx.arc(1085, 158, 46, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(210,190,140,0.55)';
  for (const [x, y, r] of [[1068, 142, 9], [1102, 176, 7], [1088, 134, 5]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill(); }
}

function drawHills(ctx, state) {
  ctx.fillStyle = '#0a1e38';
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, WATER_Y - 66 - Math.sin(x * 0.006 + 2) * 44 - Math.sin(x * 0.017) * 14);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#081830';
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, WATER_Y - 26 - Math.sin(x * 0.009 + 5) * 26);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  // pine silhouettes
  ctx.fillStyle = '#06142a';
  for (let i = 0; i < 22; i++) {
    const x = 430 + i * 40 + Math.sin(i * 7.3) * 12, h = 34 + (Math.sin(i * 3.1) * 0.5 + 0.5) * 40;
    const base = WATER_Y - 30 - Math.sin(x * 0.009 + 5) * 26;
    ctx.beginPath(); ctx.moveTo(x, base - h); ctx.lineTo(x - 11, base); ctx.lineTo(x + 11, base); ctx.closePath(); ctx.fill();
  }
  // reeds at the near shore
  ctx.strokeStyle = 'rgba(90,160,130,0.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 30; i++) {
    const x = 408 + i * 9 + Math.sin(i * 5.7) * 5, sway = Math.sin(state.t * 1.2 + i) * 4;
    ctx.beginPath(); ctx.moveTo(x, WATER_Y + 16);
    ctx.quadraticCurveTo(x + sway, WATER_Y - 26, x + sway * 1.8, WATER_Y - 48 - (i % 5) * 7); ctx.stroke();
  }
}

function drawWater(ctx, state) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, '#14406e'); g.addColorStop(0.35, '#0d2c52'); g.addColorStop(1, '#061a36');
  ctx.fillStyle = g; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // moon glitter path
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + i * 7.4;
    const wob = Math.sin(state.t * 1.6 + i * 1.7) * (10 + i * 0.9);
    const len = 26 + i * 2.6 + Math.sin(state.t * 2.3 + i) * 14;
    ctx.strokeStyle = `rgba(255,238,190,${0.34 - i * 0.006})`; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(1085 + wob - len / 2, y); ctx.lineTo(1085 + wob + len / 2, y); ctx.stroke();
  }
  // surface shimmer lines
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 34; i++) {
    const y = WATER_Y + 6 + (i * 37) % 320;
    const x = ((i * 173 + state.t * (8 + (i % 5) * 4)) % 1400) - 60;
    ctx.strokeStyle = `rgba(160,210,255,${0.10 + (i % 4) * 0.035})`;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34 + (i % 6) * 12, y); ctx.stroke();
  }
  // spot markers: lantern buoys
  SPOTS.forEach((spot, i) => {
    const bobY = WATER_Y + Math.sin(state.t * 1.8 + i * 2.1) * 3;
    const active = state.spot === i;
    const glow = ctx.createRadialGradient(spot.x, bobY - 14, 2, spot.x, bobY - 14, active ? 92 : 54);
    glow.addColorStop(0, active ? 'rgba(255,190,80,0.55)' : 'rgba(255,190,80,0.28)');
    glow.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = glow; ctx.fillRect(spot.x - 100, bobY - 110, 200, 200);
    ctx.fillStyle = '#5a3d22'; ctx.fillRect(spot.x - 13, bobY - 4, 26, 8);
    ctx.fillStyle = active ? '#ffd94d' : '#e8a33d';
    roundRect(ctx, spot.x - 8, bobY - 26, 16, 22, 5); ctx.fill();
    ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(spot.x, bobY - 15, 4.5, 0, 6.29); ctx.fill();
    if (active) {
      ctx.strokeStyle = 'rgba(255,217,77,0.75)'; ctx.lineWidth = 2; ctx.setLineDash([6, 7]);
      ctx.beginPath(); ctx.ellipse(spot.x, WATER_Y + 8, 86, 15, 0, 0, 6.29); ctx.stroke(); ctx.setLineDash([]);
    }
  });
  for (const r of state.ripples) {
    ctx.strokeStyle = `rgba(200,235,255,${clamp(r.a, 0, 1)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.24, 0, 0, 6.29); ctx.stroke();
  }
}

function drawFishShadows(ctx, state) {
  for (const f of state.fish) {
    const alpha = 0.32 + f.curious * 0.3;
    drawFish(ctx, f, f.x, f.y, f.size, state.t + f.phase, false, alpha);
  }
}

export function drawFish(ctx, f, x, y, scale, t, hooked = false, alpha = 1) {
  const sp = f.species || f;
  const dir = hooked ? -1 : (f.dir || 1);
  const len = (hooked ? 118 : 62) * scale * (sp.id === 'catfish' ? 1.35 : sp.id === 'eel' ? 1.2 : 1);
  const wig = Math.sin(t * (hooked ? 11 : 5)) * (hooked ? 0.34 : 0.16);
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.globalAlpha = alpha;
  if (hooked || sp.rarity === 'legendary') {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, len * 0.95);
    glow.addColorStop(0, 'rgba(255,220,120,0.4)'); glow.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = glow; ctx.fillRect(-len, -len * 0.7, len * 2, len * 1.4);
  }
  // tail
  ctx.fillStyle = sp.color;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.72, -len * 0.3 + wig * len * 0.4, -len * 0.78, -len * 0.34 + wig * len * 0.55);
  ctx.quadraticCurveTo(-len * 0.66, 0, -len * 0.78, len * 0.34 + wig * len * 0.55);
  ctx.quadraticCurveTo(-len * 0.72, len * 0.3 + wig * len * 0.4, -len * 0.42, 0);
  ctx.fill();
  // body
  const body = ctx.createLinearGradient(0, -len * 0.3, 0, len * 0.3);
  body.addColorStop(0, sp.color); body.addColorStop(1, sp.belly);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-len * 0.48, 0);
  ctx.quadraticCurveTo(-len * 0.1, -len * (sp.id === 'eel' ? 0.16 : 0.3), len * 0.34, -len * 0.13);
  ctx.quadraticCurveTo(len * 0.55, 0, len * 0.34, len * 0.13);
  ctx.quadraticCurveTo(-len * 0.1, len * (sp.id === 'eel' ? 0.16 : 0.3), -len * 0.48, 0);
  ctx.fill();
  // dorsal + pectoral fins
  ctx.globalAlpha = alpha * 0.85; ctx.fillStyle = sp.color;
  ctx.beginPath(); ctx.moveTo(-len * 0.12, -len * 0.24);
  ctx.quadraticCurveTo(len * 0.02, -len * 0.46, len * 0.16, -len * 0.2);
  ctx.quadraticCurveTo(0, -len * 0.14, -len * 0.12, -len * 0.24); ctx.fill();
  ctx.beginPath(); ctx.moveTo(len * 0.08, len * 0.12);
  ctx.quadraticCurveTo(-len * 0.06, len * 0.36 + wig * len * 0.2, len * 0.2, len * 0.2); ctx.fill();
  ctx.globalAlpha = alpha;
  // stripes / spots by species flavour
  ctx.strokeStyle = 'rgba(20,40,70,0.35)'; ctx.lineWidth = Math.max(2, len * 0.035);
  if (sp.id === 'perch' || sp.id === 'pike') {
    for (let i = 0; i < 4; i++) { const sx = -len * 0.25 + i * len * 0.16; ctx.beginPath(); ctx.moveTo(sx, -len * 0.2); ctx.quadraticCurveTo(sx + 6, 0, sx, len * 0.2); ctx.stroke(); }
  }
  if (sp.id === 'koi' || sp.id === 'tide') {
    ctx.fillStyle = sp.id === 'koi' ? '#ff7d9c' : '#ff9a3d';
    for (const [sx, sy, r] of [[-0.2, -0.08, 0.1], [0.05, 0.06, 0.13], [0.24, -0.05, 0.08]]) {
      ctx.beginPath(); ctx.arc(len * sx, len * sy, len * r, 0, 6.29); ctx.fill();
    }
  }
  if (sp.id === 'catfish') {  // whiskers
    ctx.strokeStyle = sp.belly; ctx.lineWidth = 2.4;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(len * 0.48, len * 0.05 * s); ctx.quadraticCurveTo(len * 0.72, len * 0.16 * s, len * 0.86, len * 0.3 * s); ctx.stroke(); }
  }
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(20,40,70,0.4)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(len * 0.22, 0, len * 0.17, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#10233f'; ctx.beginPath(); ctx.arc(len * 0.36, -len * 0.07, Math.max(2.6, len * 0.045), 0, 6.29); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(len * 0.375, -len * 0.085, Math.max(1, len * 0.016), 0, 6.29); ctx.fill();
  ctx.restore();
}

function drawDockAndAngler(ctx, state) {
  // dock planks
  ctx.fillStyle = '#3d2a18'; ctx.fillRect(0, WATER_Y + 26, 392, 20);
  ctx.fillStyle = '#553a20'; ctx.fillRect(0, WATER_Y + 18, 392, 12);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let x = 24; x < 392; x += 44) { ctx.beginPath(); ctx.moveTo(x, WATER_Y + 18); ctx.lineTo(x, WATER_Y + 46); ctx.stroke(); }
  for (const x of [70, 210, 350]) { ctx.fillStyle = '#2c1d10'; ctx.fillRect(x, WATER_Y + 40, 16, 130); }
  // crate + bucket of catches
  ctx.fillStyle = '#6b4a26'; roundRect(ctx, 52, WATER_Y - 26, 62, 44, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.strokeRect(52, WATER_Y - 26, 62, 44);
  ctx.beginPath(); ctx.moveTo(52, WATER_Y - 4); ctx.lineTo(114, WATER_Y - 4); ctx.stroke();
  ctx.fillStyle = '#8a97a8'; ctx.beginPath();
  ctx.moveTo(128, WATER_Y - 22); ctx.lineTo(172, WATER_Y - 22); ctx.lineTo(166, WATER_Y + 18); ctx.lineTo(134, WATER_Y + 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#bfe8ff'; ctx.beginPath(); ctx.ellipse(150, WATER_Y - 22, 22, 5, 0, 0, 6.29); ctx.fill();
  if (state.catches.length) drawFish(ctx, { species: state.catches[state.catches.length - 1].species, dir: 1 }, 150, WATER_Y - 26, 0.5, state.t, false, 1);
  // hanging lantern on a post
  ctx.fillStyle = '#2c1d10'; ctx.fillRect(318, WATER_Y - 168, 9, 188);
  ctx.fillRect(318, WATER_Y - 168, 62, 8);
  const lx = 372, ly = WATER_Y - 128 + Math.sin(state.t * 1.4) * 3;
  const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 150);
  glow.addColorStop(0, 'rgba(255,196,90,0.65)'); glow.addColorStop(1, 'rgba(255,196,90,0)');
  ctx.fillStyle = glow; ctx.fillRect(lx - 155, ly - 155, 310, 310);
  ctx.strokeStyle = '#1c1208'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(372, WATER_Y - 160); ctx.lineTo(lx, ly - 24); ctx.stroke();
  ctx.fillStyle = '#ffb84d'; roundRect(ctx, lx - 15, ly - 24, 30, 42, 9); ctx.fill();
  ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.ellipse(lx, ly - 3, 7, 12, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#7a4a16'; ctx.fillRect(lx - 17, ly - 29, 34, 7); ctx.fillRect(lx - 17, ly + 16, 34, 7);
  // angler: hooded silhouette with a warm rim
  const ax = 238, ay = WATER_Y + 18;
  const lean = state.phase === 'reeling' ? -0.16 : state.phase === 'charging' ? 0.1 : 0;
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(lean);
  ctx.fillStyle = '#14263f';
  ctx.beginPath(); // coat
  ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-30, -78, -12, -104);
  ctx.quadraticCurveTo(10, -116, 22, -96); ctx.quadraticCurveTo(30, -50, 26, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1d3a5f'; ctx.beginPath(); ctx.arc(4, -116, 21, 0, 6.29); ctx.fill();   // hood
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(13, -112, 13, 0, 6.29); ctx.fill();  // face
  ctx.fillStyle = '#24476e'; ctx.beginPath(); ctx.arc(2, -124, 20, Math.PI * 0.95, Math.PI * 1.95); ctx.fill(); // hood top
  ctx.strokeStyle = '#f2c79b'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(14, -78); ctx.quadraticCurveTo(52, -88, 84, -104); ctx.stroke(); // arm to rod
  ctx.strokeStyle = 'rgba(255,196,90,0.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(24, -96); ctx.quadraticCurveTo(31, -50, 27, -4); ctx.stroke();  // lantern rim
  ctx.restore();
  // rod, bending under tension
  const bend = state.phase === 'reeling' && state.hooked ? state.hooked.tension * 46 : state.phase === 'charging' ? -state.power * 26 : 6;
  ctx.strokeStyle = '#c98d4b'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax + 66, ay - 96);
  ctx.quadraticCurveTo(ROD_TIP.x - 46, ROD_TIP.y - 34 + bend * 0.4, ROD_TIP.x, ROD_TIP.y + bend);
  ctx.stroke();
  state.rodTipNow = { x: ROD_TIP.x, y: ROD_TIP.y + bend };
  // fireflies
  for (const f of state.fireflies) {
    const x = f.x + Math.sin(state.t * f.s + f.p) * 26, y = f.y + Math.cos(state.t * f.s * 0.8 + f.p) * 12;
    ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(state.t * 1.7 + f.p));
    ctx.fillStyle = '#ffe98a'; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawLineAndBobber(ctx, state) {
  const tip = state.rodTipNow || ROD_TIP;
  let end = null;
  if (state.phase === 'reeling' && state.hooked) end = { x: state.hooked.fish.x - 52, y: state.hooked.fish.y - 6 };
  else if (state.bobber) end = state.bobber;
  if (!end) return;
  const taut = state.phase === 'reeling';
  const sag = taut ? 6 : Math.max(18, Math.abs(end.x - tip.x) * 0.16);
  ctx.strokeStyle = taut && state.hooked.tension > 0.75 ? 'rgba(255,120,110,0.95)' : 'rgba(235,245,255,0.85)';
  ctx.lineWidth = taut ? 2.4 : 1.8;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.max(tip.y, end.y) + sag, end.x, end.y);
  ctx.stroke();
  if (state.bobber && state.phase !== 'reeling') {
    const b = state.bobber;
    const dip = state.phase === 'bite' ? 9 : state.phase === 'waiting' ? Math.sin(state.t * 3.2) * 2.5 : 0;
    ctx.fillStyle = '#e8452c'; ctx.beginPath(); ctx.arc(b.x, b.y + dip, 9, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fdf6e3'; ctx.beginPath(); ctx.arc(b.x, b.y + dip, 9, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(b.x, b.y + dip - 8); ctx.lineTo(b.x, b.y + dip - 20); ctx.stroke();
    ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(b.x, b.y + dip - 22, 4, 0, 6.29); ctx.fill();
    if (state.phase === 'bite') {
      ctx.fillStyle = '#ffd94d'; ctx.font = '900 54px Georgia, serif'; ctx.textAlign = 'center';
      const pop = 1 + Math.sin(state.t * 18) * 0.12;
      ctx.save(); ctx.translate(b.x, b.y - 66); ctx.scale(pop, pop);
      ctx.strokeStyle = 'rgba(60,30,0,0.9)'; ctx.lineWidth = 7; ctx.strokeText('!', 0, 0);
      ctx.fillText('!', 0, 0); ctx.restore();
    }
  }
}

function drawFx(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = clamp(p.life * 1.6, 0, 1);
    ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawVignette(ctx) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(2,6,16,0.5)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export { RARITY_COLOR };
