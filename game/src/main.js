// Lantern Tide — entry point: game loop, phases, and screenshot states (?shot=cover|cast|catch|log).
import { W, H, WATER_Y, SPECIES } from './config.js';
import { newNight, updateFish, updateFx, buyGear, recordCatch, spawnFish } from './world.js';
import { startCharge, releaseCast, updateFishing, strike, updateCaught } from './fishing.js';
import { drawScene } from './render.js';
import { drawHud } from './hud.js';
import { makeAudio } from './audio.js';
import { makeInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const audio = makeAudio();
let state = newNight();
let last = performance.now();
const shotName = new URLSearchParams(location.search).get('shot');

const input = makeInput(canvas, {
  press() {
    audio.unlock();
    if (state.showLog) { state.showLog = false; return; }
    if (state.phase === 'bite') strike(state, audio);
    else if (state.phase === 'aim') startCharge(state);
  },
  release() { if (state.phase === 'charging') releaseCast(state, audio); },
  number(n) {
    if (state.showLog && n >= 4 && n <= 7) { state.message = buyGear(state, n - 4); audio.buy(); return; }
    if (n >= 1 && n <= 3 && (state.phase === 'aim' || state.phase === 'charging')) {
      state.spot = n - 1;
      state.message = ['Reed Shallows — quick, small, honest.', 'Lantern Pool — the koi drift in the light.', 'Deep Bell Hole — something old lives down there.'][state.spot];
    }
  },
  toggleLog() { state.showLog = !state.showLog; },
  restart() { state = newNight(Date.now() % 100000); status.textContent = 'A new night begins.'; },
});

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.t += dt;
  if (!shotName && !state.showLog && state.phase !== 'dawn') {
    state.nightLeft -= dt;
    if (state.nightLeft <= 0 && state.phase !== 'reeling') state.phase = 'dawn';
    updateFishing(state, dt, input, audio);
    updateCaught(state, dt);
  }
  updateFish(state, dt);
  updateFx(state, dt);
  ctx.clearRect(0, 0, W, H);
  drawScene(ctx, state);
  drawHud(ctx, state);
  requestAnimationFrame(frame);
}

// Screenshot states: real game states, arranged deterministically for the cover sheet.
function arrangeShot(name) {
  state = newNight(777);
  state.t = 12.4;
  const seedCatches = [['perch', 1.4, 18], ['carp', 3.1, 34], ['pike', 2.6, 41], ['minnow', 0.5, 7], ['koi', 3.8, 96]];
  for (const [id, kg, coins] of seedCatches) {
    const fish = spawnFish(state, true);
    fish.species = fish.species.id === id ? fish.species : state.fish[0].species;
    const species = { perch: 1, carp: 2, pike: 3, minnow: 0, koi: 5 }[id];
    recordCatch(state, { species: (speciesByIndex(species)) }, kg, coins);
  }
  state.coins = 196; state.nightLeft = 187;
  if (name === 'cover') {
    // Mid-fight: a Starfall Koi on the line, tension high, bucket already counted.
    state.phase = 'reeling'; state.spot = 1;
    const fish = spawnFish(state, true); fish.species = speciesByIndex(5);
    fish.x = 880; fish.y = WATER_Y + 92;
    state.hooked = { fish, kg: 4.6, dist: 0.52, tension: 0.68, runTimer: 1, running: 0.9, stamina: 1 };
    state.message = 'It runs! Ease off — then reel when it tires.';
    state.bobber = { x: 880, y: WATER_Y };
  } else if (name === 'cast') {
    state.phase = 'charging'; state.spot = 2; state.power = 0.7;
    state.message = 'Deep Bell Hole — release in the gold…';
  } else if (name === 'catch') {
    state.phase = 'caught'; state.caughtTimer = 9; state.spot = 1;
    recordCatch(state, { species: speciesByIndex(6) }, 7.9, 168);
    state.coins = 364;
    state.message = 'Old Bell Catfish — 7.9 kg, +168 coins!';
  } else if (name === 'log') {
    state.showLog = true; state.phase = 'aim';
    recordCatch(state, { species: speciesByIndex(6) }, 7.9, 168);
    state.coins = 364;
    state.gear = { bait: 1, line: 1, reel: 0, lamp: 1 };
    state.message = 'The night so far.';
  }
  // settle fish positions for a composed frame
  state.fish.forEach((f, i) => { f.x = 500 + i * 58; f.y = WATER_Y + 60 + (i % 5) * 52; f.dir = i % 2 ? -1 : 1; });
}


function speciesByIndex(i) { return SPECIES[i]; }

if (shotName) arrangeShot(shotName);
requestAnimationFrame(frame);
