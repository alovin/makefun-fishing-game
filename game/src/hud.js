// Interface: title, night quota, spot cards, meters, catch card, log & shop.
import { W, H, SPOTS, GEAR, SPECIES, RARITY_COLOR } from './config.js';
import { roundRect, drawFish } from './render.js';
import { clamp } from './rng.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Segoe UI", system-ui, sans-serif';

export function drawHud(ctx, state) {
  drawTopBar(ctx, state);
  if (state.phase === 'aim' || state.phase === 'charging') drawSpotCards(ctx, state);
  if (state.phase === 'charging') drawPowerMeter(ctx, state);
  if (state.phase === 'reeling' && state.hooked) drawTensionMeter(ctx, state);
  if (state.phase === 'caught' && state.lastCatch) drawCatchCard(ctx, state);
  drawMessage(ctx, state);
  drawHelp(ctx, state);
  if (state.showLog) drawLogShop(ctx, state);
  if (state.phase === 'dawn') drawDawn(ctx, state);
}

function panel(ctx, x, y, w, h, alpha = 0.78) {
  ctx.fillStyle = `rgba(7,18,36,${alpha})`;
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,110,0.4)'; ctx.lineWidth = 1.6; ctx.stroke();
}

function drawTopBar(ctx, state) {
  panel(ctx, 22, 18, 1236, 74, 0.72);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9b0'; ctx.font = `700 37px ${SERIF}`;
  ctx.fillText('LANTERN TIDE', 44, 66);
  ctx.fillStyle = '#a9c6e8'; ctx.font = `italic 15.5px ${SERIF}`;
  ctx.fillText('one night, one lantern, a ferryman to pay by dawn', 352, 64);
  const mins = Math.max(0, Math.floor(state.nightLeft / 60)), secs = Math.max(0, Math.floor(state.nightLeft % 60));
  const cells = [
    ['NIGHT LEFT', `${mins}:${String(secs).padStart(2, '0')}`],
    ['COINS', `${state.coins}`],
    ['QUOTA', `${Math.min(state.coins, state.quota)} / ${state.quota}`],
    ['CAUGHT', `${state.catches.length} fish`],
  ];
  cells.forEach(([label, value], i) => {
    const x = 712 + i * 136;
    ctx.fillStyle = '#8fb0d8'; ctx.font = `700 13px ${SANS}`; ctx.fillText(label, x, 42);
    ctx.fillStyle = i === 2 && state.coins >= state.quota ? '#8fe3b0' : '#fff6d8';
    ctx.font = `800 24px ${SANS}`; ctx.fillText(value, x, 74);
  });
  // quota progress
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; roundRect(ctx, 984, 80, 128, 7, 4); ctx.fill();
  ctx.fillStyle = '#ffd94d'; roundRect(ctx, 984, 80, 128 * clamp(state.coins / state.quota, 0, 1), 7, 4); ctx.fill();
}

function drawSpotCards(ctx, state) {
  SPOTS.forEach((spot, i) => {
    const x = 452 + i * 272, y = 668, w = 256, h = 104;
    const active = state.spot === i;
    panel(ctx, x, y, w, h, active ? 0.9 : 0.68);
    if (active) { ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2.6; roundRect(ctx, x, y, w, h, 14); ctx.stroke(); }
    ctx.textAlign = 'left';
    ctx.fillStyle = active ? '#ffd94d' : '#a9c6e8'; ctx.font = `800 15px ${SANS}`;
    ctx.fillText(`[${spot.key}]  ${active ? 'CASTING HERE' : 'SPOT ' + spot.key}`, x + 18, y + 30);
    ctx.fillStyle = '#fff6d8'; ctx.font = `700 25px ${SERIF}`;
    ctx.fillText(spot.name, x + 18, y + 62);
    ctx.fillStyle = '#b9d2ee'; ctx.font = `16px ${SANS}`;
    ctx.fillText(spot.note, x + 18, y + 88);
  });
}

function drawPowerMeter(ctx, state) {
  const x = 452, y = 606, w = 776, h = 40;
  panel(ctx, x - 14, y - 34, w + 28, 92, 0.85);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffe9b0'; ctx.font = `800 16px ${SANS}`;
  ctx.fillText('CAST POWER — release in the gold', x, y - 12);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#2c6e8f'); grad.addColorStop(0.55, '#57b98a'); grad.addColorStop(0.72, '#ffd94d'); grad.addColorStop(1, '#e8452c');
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.fillStyle = grad; roundRect(ctx, x, y, w * state.power, h, 10); ctx.fill();
  ctx.fillStyle = 'rgba(255,217,77,0.9)';
  ctx.fillRect(x + w * 0.66, y - 5, 3, h + 10); ctx.fillRect(x + w * 0.78, y - 5, 3, h + 10);
  ctx.fillStyle = '#fff'; ctx.fillRect(x + w * state.power - 2, y - 7, 5, h + 14);
}

function drawTensionMeter(ctx, state) {
  const h = state.hooked, x = 452, y = 606, w = 776;
  panel(ctx, x - 14, y - 40, w + 28, 104, 0.88);
  ctx.textAlign = 'left';
  ctx.fillStyle = RARITY_COLOR[h.fish.species.rarity]; ctx.font = `800 19px ${SANS}`;
  ctx.fillText(`${h.fish.species.name} · ${h.kg} kg ${h.running > 0 ? '— IT RUNS! EASE OFF!' : '— hold to reel'}`, x, y - 14);
  // distance bar
  ctx.fillStyle = '#8fb0d8'; ctx.font = `700 13px ${SANS}`; ctx.fillText('DISTANCE', x, y + 14);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; roundRect(ctx, x + 92, y + 2, w - 92, 14, 7); ctx.fill();
  ctx.fillStyle = '#57c7e8'; roundRect(ctx, x + 92, y + 2, (w - 92) * (1 - h.dist), 14, 7); ctx.fill();
  // tension bar
  const limit = 1 + state.gear.line * 0.18;
  ctx.fillStyle = '#8fb0d8'; ctx.fillText('TENSION', x, y + 42);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; roundRect(ctx, x + 92, y + 30, w - 92, 14, 7); ctx.fill();
  const t = clamp(h.tension / limit, 0, 1);
  ctx.fillStyle = t > 0.8 ? '#ff5a4d' : t > 0.55 ? '#ffb84d' : '#8fe3b0';
  roundRect(ctx, x + 92, y + 30, (w - 92) * t, 14, 7); ctx.fill();
  if (t > 0.8) { ctx.fillStyle = '#ff8a7d'; ctx.font = `900 17px ${SANS}`; ctx.fillText('LINE ABOUT TO SNAP!', x + 560, y + 42); }
}

function drawCatchCard(ctx, state) {
  const c = state.lastCatch, x = 742, y = 150, w = 486, h = 300;
  panel(ctx, x, y, w, h, 0.92);
  ctx.strokeStyle = RARITY_COLOR[c.species.rarity]; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = RARITY_COLOR[c.species.rarity]; ctx.font = `800 16px ${SANS}`;
  ctx.fillText(`★ ${c.species.rarity.toUpperCase()} CATCH ★`, x + w / 2, y + 38);
  drawFish(ctx, { species: c.species, dir: 1 }, x + w / 2, y + 122, 2.1, state.t, false, 1);
  ctx.fillStyle = '#fff6d8'; ctx.font = `700 38px ${SERIF}`;
  ctx.fillText(c.species.name, x + w / 2, y + 216);
  ctx.fillStyle = '#cfe3ff'; ctx.font = `20px ${SANS}`;
  ctx.fillText(`${c.kg} kg · caught at ${c.spot}`, x + w / 2, y + 248);
  ctx.fillStyle = '#ffd94d'; ctx.font = `900 30px ${SANS}`;
  ctx.fillText(`+${c.coins} coins   ·   ${state.catches.length} in the bucket`, x + w / 2, y + 286);
}

function drawMessage(ctx, state) {
  ctx.textAlign = 'center';
  ctx.font = `700 25px ${SERIF}`;
  const w = ctx.measureText(state.message).width + 52;
  panel(ctx, W / 2 - w / 2, 104, w, 46, 0.66);
  ctx.fillStyle = state.phase === 'bite' ? '#ffd94d' : '#eaf3ff';
  ctx.fillText(state.message, W / 2, 136);
}

function drawHelp(ctx, state) {
  panel(ctx, 22, 668, 404, 104, 0.68);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffe9b0'; ctx.font = `800 15px ${SANS}`;
  ctx.fillText('HOW TO FISH', 42, 696);
  ctx.fillStyle = '#cfe3ff'; ctx.font = `16.5px ${SANS}`;
  ctx.fillText('1/2/3 spot · hold SPACE cast · strike on !', 42, 722);
  ctx.fillText('hold to reel, release when it runs', 42, 746);
  ctx.fillText('L log & shop · R new night', 42, 768);
}

export function drawLogShop(ctx, state) {
  ctx.fillStyle = 'rgba(3,8,20,0.62)'; ctx.fillRect(0, 0, W, H);
  const x = 150, y = 96, w = 980, h = 616;
  panel(ctx, x, y, w, h, 0.96);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9b0'; ctx.font = `700 36px ${SERIF}`;
  ctx.fillText("The Night's Log", x + 36, y + 54);
  ctx.fillStyle = '#a9c6e8'; ctx.font = `italic 18px ${SERIF}`;
  ctx.fillText(`what the water gave, and what it was worth — ${state.catches.length} fish, ${state.coins} coins in purse`, x + 36, y + 84);
  // species rows
  SPECIES.forEach((sp, i) => {
    const ry = y + 112 + i * 52;
    const rec = state.log.get(sp.id);
    ctx.globalAlpha = rec ? 1 : 0.42;
    drawFish(ctx, { species: sp, dir: 1 }, x + 86, ry + 18, 0.72, 1.2, false, 1);
    ctx.fillStyle = RARITY_COLOR[sp.rarity]; ctx.font = `700 21px ${SERIF}`;
    ctx.fillText(rec ? sp.name : '· · · undiscovered · · ·', x + 150, ry + 26);
    ctx.fillStyle = '#cfe3ff'; ctx.font = `17px ${SANS}`;
    ctx.fillText(rec ? `×${rec.count} · best ${rec.bestKg} kg · ${rec.coins}c` : sp.rarity, x + 408, ry + 26);
    ctx.globalAlpha = 1;
  });
  // shop column
  const sx = x + 640;
  ctx.fillStyle = '#ffe9b0'; ctx.font = `700 26px ${SERIF}`;
  ctx.fillText('Ferryman’s Shop', sx, y + 128);
  GEAR.forEach((g, i) => {
    const gy = y + 148 + i * 92, lvl = state.gear[g.id];
    const price = lvl >= g.max ? null : g.price * (lvl + 1);
    panel(ctx, sx, gy, 304, 80, 0.8);
    ctx.fillStyle = '#fff6d8'; ctx.font = `700 20px ${SANS}`;
    ctx.fillText(`${i + 4}. ${g.name}`, sx + 16, gy + 30);
    ctx.fillStyle = '#ffd94d'; ctx.font = `17px ${SANS}`;
    ctx.fillText('●'.repeat(lvl) + '○'.repeat(g.max - lvl), sx + 210, gy + 30);
    ctx.fillStyle = '#b9d2ee'; ctx.font = `15.5px ${SANS}`;
    ctx.fillText(g.desc, sx + 16, gy + 54);
    ctx.fillStyle = price === null ? '#8fe3b0' : state.coins >= price ? '#ffd94d' : '#ff8a7d';
    ctx.font = `800 16px ${SANS}`;
    ctx.fillText(price === null ? 'MAX' : `${price} coins — press ${i + 4}`, sx + 16, gy + 74);
  });
  ctx.fillStyle = '#a9c6e8'; ctx.font = `16px ${SANS}`;
  ctx.fillText('Press L or click to return to the water. The night keeps ticking.', x + 36, y + h - 24);
}

function drawDawn(ctx, state) {
  ctx.fillStyle = 'rgba(10,14,34,0.55)'; ctx.fillRect(0, 0, W, H);
  const x = 340, y = 190, w = 600, h = 400;
  panel(ctx, x, y, w, h, 0.95);
  const paid = state.coins >= state.quota;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0'; ctx.font = `700 46px ${SERIF}`;
  ctx.fillText(paid ? 'Dawn — Quota Paid' : 'Dawn Breaks', W / 2, y + 76);
  ctx.fillStyle = '#cfe3ff'; ctx.font = `21px ${SANS}`;
  const best = state.catches.reduce((a, c) => (!a || c.coins > a.coins ? c : a), null);
  const lines = [
    `${state.catches.length} fish caught · ${state.escaped} got away · ${state.casts} casts`,
    best ? `Best of the night: ${best.species.name}, ${best.kg} kg (+${best.coins})` : 'The bucket stayed empty tonight.',
    `Purse: ${state.coins} coins — the ferryman asked ${state.quota}.`,
    paid ? 'He tips his hat. The far shore is yours.' : 'He shakes his head… one more night, then.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, W / 2, y + 140 + i * 42));
  ctx.fillStyle = '#ffd94d'; ctx.font = `800 24px ${SANS}`;
  ctx.fillText('Press R to fish another night', W / 2, y + h - 48);
}
