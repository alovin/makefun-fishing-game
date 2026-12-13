// World state: the night, the fish under the surface, the catch log, the purse.
import { SPECIES, SPOTS, GEAR, NIGHT_SECONDS, QUOTA_COINS, WATER_Y } from './config.js';
import { makeRng, clamp } from './rng.js';

export function newNight(seed = 20261213) {
  const rng = makeRng(seed);
  const state = {
    rng, t: 0, nightLeft: NIGHT_SECONDS, quota: QUOTA_COINS,
    phase: 'aim',           // aim | charging | flying | waiting | bite | reeling | caught | escaped | dawn
    spot: 1, power: 0, powerDir: 1,
    bobber: null,           // {x, y, vx, vy, splash}
    fish: [],               // shadows under the water
    hooked: null,           // the fish on the line
    biteTimer: 0, nibble: 0, hookWindow: 0, message: 'Pick a spot (1/2/3), hold SPACE to charge the cast.',
    coins: 0, catches: [], log: new Map(), gear: { bait: 0, line: 0, reel: 0, lamp: 0 },
    showLog: false, lastCatch: null, combo: 0, casts: 0, escaped: 0,
    ripples: [], particles: [], stars: [], fireflies: [],
  };
  for (let i = 0; i < 130; i++) state.stars.push({ x: rng.range(0, 1280), y: rng.range(0, 400), r: rng.range(0.6, 1.9), tw: rng.range(0, 6.28) });
  for (let i = 0; i < 26; i++) state.fireflies.push({ x: rng.range(60, 1240), y: rng.range(300, 440), p: rng.range(0, 6.28), s: rng.range(0.4, 1) });
  for (let i = 0; i < 14; i++) state.fish.push(spawnFish(state, true));
  return state;
}

export function spawnFish(state, anywhere = false) {
  const { rng } = state;
  const lampBonus = state.gear.lamp * 0.05;
  const pool = SPECIES.filter((s) => s.spots.includes(state.spot) || anywhere);
  const weights = pool.map((s) => ({ common: 34, uncommon: 20, rare: 8 + lampBonus * 40, epic: 3 + lampBonus * 20, legendary: 0.8 + lampBonus * 8 }[s.rarity]));
  let roll = rng.next() * weights.reduce((a, b) => a + b, 0), species = pool[0];
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) { species = pool[i]; break; } }
  const depth = rng.range(species.depth[0], species.depth[1]);
  return {
    species, x: anywhere ? rng.range(430, 1240) : rng.range(430, 1240),
    y: WATER_Y + 26 + depth * 300, depth,
    dir: rng.chance(0.5) ? 1 : -1, speed: rng.range(14, 34) * (1.2 - depth * 0.5),
    size: rng.range(0.8, 1.25), phase: rng.range(0, 6.28), curious: 0,
  };
}

export function updateFish(state, dt) {
  const bob = state.bobber;
  for (const f of state.fish) {
    f.phase += dt * (2 + f.speed / 18);
    let vx = f.dir * f.speed;
    if (bob && state.phase === 'waiting') {
      const dx = bob.x - f.x, dy = (WATER_Y + 14) - f.y;
      const d = Math.hypot(dx, dy);
      if (d < 340 && f.species.spots.includes(state.spot)) {
        f.curious = clamp(f.curious + dt * 0.35, 0, 1);
        vx += (dx / Math.max(d, 1)) * 46 * f.curious;
        f.y += (dy / Math.max(d, 1)) * 16 * f.curious * dt;
      } else f.curious = clamp(f.curious - dt * 0.2, 0, 1);
    }
    f.x += vx * dt;
    f.y += Math.sin(f.phase) * 5 * dt;
    if (f.x < 420) { f.x = 420; f.dir = 1; }
    if (f.x > 1252) { f.x = 1252; f.dir = -1; }
    f.y = clamp(f.y, WATER_Y + 18, 772);
  }
}

export function recordCatch(state, fish, kg, coins) {
  const entry = { species: fish.species, kg, coins, spot: SPOTS[state.spot].name, at: state.t };
  state.catches.push(entry);
  state.coins += coins;
  const prev = state.log.get(fish.species.id) || { count: 0, bestKg: 0, coins: 0 };
  prev.count += 1; prev.bestKg = Math.max(prev.bestKg, kg); prev.coins += coins;
  state.log.set(fish.species.id, prev);
  state.lastCatch = entry;
  return entry;
}

export function buyGear(state, index) {
  const gear = GEAR[index];
  if (!gear || state.gear[gear.id] >= gear.max) return 'Already at its best.';
  const price = gear.price * (state.gear[gear.id] + 1);
  if (state.coins < price) return `Need ${price} coins for ${gear.name}.`;
  state.coins -= price; state.gear[gear.id] += 1;
  return `${gear.name} upgraded to Lv ${state.gear[gear.id]}.`;
}

export function addRipple(state, x, y, big = false) {
  state.ripples.push({ x, y, r: big ? 8 : 4, a: 0.75, big });
}
export function burst(state, x, y, color, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = state.rng.range(0, 6.28), sp = state.rng.range(30, 150);
    state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70, life: state.rng.range(0.4, 0.9), color, r: state.rng.range(1.5, 3.5) });
  }
}
export function updateFx(state, dt) {
  for (const r of state.ripples) { r.r += dt * (r.big ? 66 : 40); r.a -= dt * 0.55; }
  state.ripples = state.ripples.filter((r) => r.a > 0);
  for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt; }
  state.particles = state.particles.filter((p) => p.life > 0);
}
