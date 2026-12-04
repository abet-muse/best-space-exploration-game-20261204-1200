// World generation — builds the Driftlight Verge system: one star, ten named
// planets on wide orbits, an asteroid belt, a refuel station and surface sites.
import { CONFIG, BIOMES, PLANET_NAMES } from './config.js';
import { mulberry32, randRange, randInt, pickOne, shuffleCopy } from './random.js';

const PLANET_COLORS = ['#e2725b', '#6fc3df', '#f2d16b', '#9be15d', '#c792ea', '#ff9f68', '#7ef0e0', '#e88ca0', '#a3b18a', '#f4a259'];

export function generateStarSystem(seed) {
  const rng = mulberry32(seed);
  const cx = CONFIG.worldWidth / 2, cy = CONFIG.worldHeight / 2;
  const names = shuffleCopy(rng, PLANET_NAMES);
  const planets = [];
  for (let i = 0; i < CONFIG.planetCount; i++) {
    const angle = (i / CONFIG.planetCount) * Math.PI * 2 + randRange(rng, -0.3, 0.3);
    const dist = 420 + i * 150 + randRange(rng, -60, 60);
    const biome = BIOMES[i % BIOMES.length];
    const isGasGiant = i === 3 || i === 7;
    planets.push({
      id: i, name: names[i], biome,
      x: cx + Math.cos(angle) * dist, y: cy + Math.sin(angle) * dist * 0.78,
      radius: isGasGiant ? randInt(rng, 62, 78) : randInt(rng, 34, 54),
      color: PLANET_COLORS[i], isGasGiant, hasRings: i === 5 || i === 7,
      scanned: false, visited: false, hazard: pickOne(rng, ['ion squalls', 'thin air', 'glass storms', 'calm skies', 'magnetic chop', 'sulfur rain', 'silent lightning']),
      flavor: pickOne(rng, ['ruined beacons hum below', 'tide pools glitter at dusk', 'old survey stakes remain', 'wind carves bright dunes', 'frozen rivers catch starlight', 'a choir of ice bells rings at dawn', 'abandoned greenhouses still glow', 'stone arches spell an old calendar']),
      sites: [],
    });
  }
  for (const p of planets) {
    const siteCount = randInt(rng, 3, 5);
    for (let s = 0; s < siteCount; s++) {
      p.sites.push({ id: s, x: randRange(rng, 60, 860), y: randRange(rng, 90, 560), kind: s === 0 ? 'artifact' : (s % 2 ? 'sample' : 'cache'), collected: false });
    }
  }
  const asteroids = [];
  for (let i = 0; i < CONFIG.asteroidCount; i++) {
    const a = rng() * Math.PI * 2, d = randRange(rng, 980, 1180);
    asteroids.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.8, r: randRange(rng, 7, 20), spin: randRange(rng, -1, 1), vx: randRange(rng, -9, 9), vy: randRange(rng, -9, 9) });
  }
  const station = { x: cx - 620, y: cy - 520, name: 'Lantern Dock', radius: 30 };
  return { seed, star: { x: cx, y: cy, radius: 74, name: 'Driftlight' }, planets, asteroids, station };
}
export function nearestPlanet(world, x, y) {
  let best = null, bestD = Infinity;
  for (const p of world.planets) { const d = Math.hypot(p.x - x, p.y - y); if (d < bestD) { bestD = d; best = p; } }
  return { planet: best, distance: bestD };
}
