// Lantern Tide data: species, spots, gear, and the shape of a night.
export const W = 1280, H = 800;
export const WATER_Y = 452;            // surface line
export const ANGLER = { x: 238, y: 446 };   // dock edge where the rod hand sits
export const ROD_TIP = { x: 356, y: 322 };

export const SPECIES = [
  { id: 'minnow',  name: 'Lantern Minnow',  rarity: 'common',    kg: [0.2, 0.8],  coins: 6,   fight: 0.25, color: '#ffd98a', belly: '#fff3cf', depth: [0.08, 0.3],  spots: [0, 1, 2] },
  { id: 'perch',   name: 'Reed Perch',      rarity: 'common',    kg: [0.6, 1.8],  coins: 12,  fight: 0.4,  color: '#8fd18b', belly: '#e6f4c8', depth: [0.2, 0.5],   spots: [0, 1] },
  { id: 'carp',    name: 'Moon Carp',       rarity: 'uncommon',  kg: [1.5, 4.2],  coins: 26,  fight: 0.55, color: '#e8b4d8', belly: '#fbe7f4', depth: [0.35, 0.7],  spots: [1, 2] },
  { id: 'pike',    name: 'Glass Pike',      rarity: 'uncommon',  kg: [1.2, 3.6],  coins: 34,  fight: 0.75, color: '#9fd8e8', belly: '#e2f6fb', depth: [0.3, 0.65],  spots: [0, 2] },
  { id: 'eel',     name: 'Ember Eel',       rarity: 'rare',      kg: [0.9, 2.6],  coins: 58,  fight: 0.85, color: '#ff9a5c', belly: '#ffd9a8', depth: [0.55, 0.9],  spots: [2] },
  { id: 'koi',     name: 'Starfall Koi',    rarity: 'rare',      kg: [2.0, 5.5],  coins: 84,  fight: 0.7,  color: '#fff1f6', belly: '#ffffff', depth: [0.25, 0.55], spots: [1] },
  { id: 'catfish', name: 'Old Bell Catfish',rarity: 'epic',      kg: [4.5, 11],   coins: 150, fight: 1.0,  color: '#7d8fd4', belly: '#cfd8f5', depth: [0.65, 0.95], spots: [2] },
  { id: 'tide',    name: 'Tide Lanternfish',rarity: 'legendary', kg: [3.0, 7.0],  coins: 320, fight: 1.15, color: '#ffe066', belly: '#fffbe0', depth: [0.4, 0.8],   spots: [0, 1, 2] },
];
export const RARITY_COLOR = { common: '#cfe3d8', uncommon: '#8fe3b0', rare: '#7cc7ff', epic: '#c99aff', legendary: '#ffd94d' };

export const SPOTS = [
  { name: 'Reed Shallows', key: '1', x: 560, note: 'calm · small fish, fast bites', bite: 1.25, size: 0.8 },
  { name: 'Lantern Pool',  key: '2', x: 820, note: 'balanced · koi drift here',    bite: 1.0,  size: 1.0 },
  { name: 'Deep Bell Hole',key: '3', x: 1080, note: 'slow · monsters below',        bite: 0.7,  size: 1.45 },
];

export const GEAR = [
  { id: 'bait', name: 'Glow Bait',   desc: 'bites come 35% sooner',      price: 40, max: 3 },
  { id: 'line', name: 'Silk Line',   desc: 'tension forgives +18%',      price: 55, max: 3 },
  { id: 'reel', name: 'Brass Reel',  desc: 'reel 25% faster',            price: 50, max: 3 },
  { id: 'lamp', name: 'Bright Lantern', desc: 'rare fish notice you',    price: 70, max: 3 },
];

export const NIGHT_SECONDS = 300;      // one night of fishing
export const QUOTA_COINS = 420;        // what the ferryman asks by dawn
