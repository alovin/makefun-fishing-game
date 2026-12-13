// The cast, the wait, the bite, and the fight on the line.
import { SPOTS, WATER_Y, ROD_TIP } from './config.js';
import { spawnFish, recordCatch, addRipple, burst } from './world.js';
import { clamp } from './rng.js';

export function startCharge(state) {
  if (state.phase !== 'aim') return;
  state.phase = 'charging'; state.power = 0; state.powerDir = 1;
  state.message = 'Release in the gold to land on the spot…';
}

export function releaseCast(state, audio) {
  if (state.phase !== 'charging') return;
  const spot = SPOTS[state.spot];
  const targetX = spot.x + (state.power - 0.72) * 560;   // gold zone sits near 0.72
  const flight = 0.85;
  state.bobber = {
    x: ROD_TIP.x, y: ROD_TIP.y,
    vx: (targetX - ROD_TIP.x) / flight,
    vy: (WATER_Y - ROD_TIP.y) / flight - 0.5 * 900 * flight,
    splash: 0,
  };
  state.phase = 'flying'; state.casts += 1;
  state.accuracy = clamp(1 - Math.abs(state.power - 0.72) / 0.28, 0, 1);
  state.message = state.accuracy > 0.85 ? 'Perfect cast — right in the lantern light.' : 'The bobber settles. Watch it.';
  audio.cast();
}

export function updateFishing(state, dt, input, audio) {
  const { rng } = state;
  if (state.phase === 'charging') {
    state.power += state.powerDir * dt * 1.15;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  }
  if (state.phase === 'flying' && state.bobber) {
    const b = state.bobber;
    b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y >= WATER_Y && b.vy > 0) {
      b.y = WATER_Y; state.phase = 'waiting';
      const spot = SPOTS[state.spot];
      const wait = rng.range(2.2, 5.2) / (spot.bite * (1 + state.gear.bait * 0.35) * (0.6 + state.accuracy * 0.7));
      state.biteTimer = wait; state.nibble = rng.range(0.8, Math.max(1, wait - 0.6));
      addRipple(state, b.x, WATER_Y + 4, true); burst(state, b.x, WATER_Y, '#bfe8ff', 10);
      audio.splash();
    }
  }
  if (state.phase === 'waiting') {
    state.biteTimer -= dt; state.nibble -= dt;
    if (state.nibble <= 0 && state.biteTimer > 0.5) {   // a teasing nibble — not yet
      state.nibble = rng.range(0.7, 1.6);
      addRipple(state, state.bobber.x, WATER_Y + 3);
      state.message = 'A nibble… not yet. Wait for the plunge.';
      audio.nibble();
    }
    if (state.biteTimer <= 0) {
      state.phase = 'bite'; state.hookWindow = 0.85;
      state.message = 'BITE! Press SPACE / click to strike!';
      addRipple(state, state.bobber.x, WATER_Y + 4, true);
      burst(state, state.bobber.x, WATER_Y, '#ffe9a8', 14);
      audio.bite();
    }
  }
  if (state.phase === 'bite') {
    state.hookWindow -= dt;
    if (state.hookWindow <= 0) {
      state.phase = 'aim'; state.bobber = null; state.combo = 0;
      state.message = 'Too slow — it stole the bait. Cast again.';
      audio.escape();
    }
  }
  if (state.phase === 'reeling' && state.hooked) updateReel(state, dt, input, audio);
}

export function strike(state, audio) {
  if (state.phase !== 'bite') return false;
  const spot = SPOTS[state.spot];
  const fish = spawnFish(state);
  fish.x = state.bobber.x; fish.y = WATER_Y + 60;
  const sizeRoll = state.rng.range(0.75, 1.3) * spot.size;
  const kg = +(clamp(state.rng.range(fish.species.kg[0], fish.species.kg[1]) * sizeRoll, fish.species.kg[0] * 0.7, fish.species.kg[1] * 1.35)).toFixed(1);
  state.hooked = {
    fish, kg, dist: clamp(Math.abs(state.bobber.x - ROD_TIP.x) / 720, 0.35, 1),
    tension: 0.25, runTimer: state.rng.range(0.8, 1.6), running: 0, stamina: 1,
  };
  state.phase = 'reeling';
  state.message = `Hooked! Hold to reel — ease off when it runs.`;
  burst(state, state.bobber.x, WATER_Y, '#ffffff', 18);
  audio.hook();
  return true;
}

function updateReel(state, dt, input, audio) {
  const h = state.hooked, sp = h.fish.species;
  h.runTimer -= dt;
  if (h.runTimer <= 0) { h.running = h.running > 0 ? 0 : state.rng.range(0.7, 1.4); h.runTimer = h.running > 0 ? h.running : state.rng.range(1, 2.2); }
  const fighting = h.running > 0;
  const reelSpeed = 0.16 * (1 + state.gear.reel * 0.25);
  if (input.held) {
    h.dist -= reelSpeed * dt * (fighting ? 0.25 : 1);
    h.tension += dt * (fighting ? 0.85 : 0.34) * sp.fight * (1 + h.kg / 14);
  } else {
    h.tension -= dt * 0.75;
    h.dist += dt * (fighting ? 0.05 * sp.fight : 0.008);
  }
  h.tension = clamp(h.tension, 0, 1.25);
  h.dist = clamp(h.dist, 0, 1.05);
  h.fish.x = ROD_TIP.x + 90 + h.dist * 640;
  h.fish.y = WATER_Y + 44 + Math.sin(state.t * 7) * 16 + h.dist * 90;
  if (state.rng.chance(dt * 6)) addRipple(state, h.fish.x, WATER_Y + 4, fighting);
  const limit = 1 + state.gear.line * 0.18;
  if (h.tension >= limit) {
    state.phase = 'aim'; state.hooked = null; state.bobber = null; state.combo = 0; state.escaped += 1;
    state.message = `The line snapped — that ${sp.name} was too much. Ease off during runs.`;
    audio.snap(); return;
  }
  if (h.dist <= 0.02) {
    const coins = Math.round(sp.coins * (0.7 + h.kg / Math.max(sp.kg[1], 1)) * (1 + state.combo * 0.1));
    recordCatch(state, h.fish, h.kg, coins);
    state.combo += 1;
    state.phase = 'caught'; state.caughtTimer = 3.2;
    state.message = `${sp.name} — ${h.kg} kg, +${coins} coins!`;
    burst(state, ROD_TIP.x + 70, WATER_Y - 30, '#ffd94d', 26);
    audio.catchFish();
    state.hooked = null; state.bobber = null;
  }
}

export function updateCaught(state, dt) {
  if (state.phase !== 'caught') return;
  state.caughtTimer -= dt;
  if (state.caughtTimer <= 0) {
    state.phase = 'aim';
    state.message = state.coins >= state.quota
      ? 'Quota met! Keep fishing for the log, or press L to admire it.'
      : 'Cast again — the night is still young.';
  }
}
