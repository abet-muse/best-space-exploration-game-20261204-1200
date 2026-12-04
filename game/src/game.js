// Game state and rules — flight physics, scanning, landing, surface driving,
// resources, hazards and the win / lose loop for Driftlight Verge.
import { CONFIG } from './config.js';
import { generateStarSystem, nearestPlanet } from './world.js';
import { thrustVector } from './input.js';
import { playBlip, playDiscoveryChime, playWarningBuzz } from './audio.js';

export function createGame(seed = 1) {
  const world = generateStarSystem(seed);
  const start = world.planets[0];
  const state = {
    world, seed, mode: 'title', showHelp: false, showTitle: true, time: 0, day: 1, dayTimer: 0,
    ship: { x: start.x - 190, y: start.y + 90, vx: 24, vy: -12, angle: -0.5, thrusting: false, flame: 0 },
    camera: { x: 0, y: 0 }, scanning: false, scanPulse: 0,
    fuel: CONFIG.startFuel, hull: CONFIG.maxHull, cores: 2, samples: 0,
    artifacts: 0, cataloged: 0, landedPlanet: null,
    rover: { x: 460, y: 330, angle: 0 }, log: [], message: '',
    shake: 0, hitCooldown: 0, ended: false,
  };
  addLog(state, 'Expedition launched toward Driftlight.', 'info');
  addLog(state, 'Goal: catalog 10 planets, recover 5 artifacts.', 'goal');
  addLog(state, `First beacon: ${start.name} — ${start.biome.label}.`, 'info');
  return state;
}
export function logTagFor(text, kind = 'info') {
  const t = String(text).toLowerCase();
  if (kind === 'danger' || t.includes('strike') || t.includes('hazard') || t.includes('breach')) return 'HAZARD';
  if (kind === 'scan' || t.startsWith('scanned') || t.startsWith('scanning')) return 'SCAN';
  if (kind === 'land' || t.startsWith('landed') || t.startsWith('launched')) return 'LAND';
  if (t.includes('artifact recovered') || t.includes('lost artifact')) return 'ARTIFACT';
  return 'INFO';
}
export function addLog(state, text, kind = 'info') {
  const stamp = `Day ${state.day} · ${String(Math.floor(state.time / 60)).padStart(2, '0')}:${String(Math.floor(state.time % 60)).padStart(2, '0')}`;
  state.log.unshift({ stamp, text, kind, tag: logTagFor(text, kind) });
  if (state.log.length > 14) state.log.pop();
}
export function startExpedition(state) { state.mode = 'flight'; state.showTitle = false; addLog(state, 'Engines lit. The Verge is yours to map.', 'goal'); }
export function togglePause(state) { if (state.mode === 'flight' || state.mode === 'surface') { state.pausedFrom = state.mode; state.mode = 'paused'; } else if (state.mode === 'paused') state.mode = state.pausedFrom || 'flight'; }
function checkEndings(state) {
  if (state.ended) return;
  if (state.cataloged >= CONFIG.planetsToCatalog && state.artifacts >= CONFIG.artifactsToWin) { state.mode = 'victory'; state.ended = true; addLog(state, 'Expedition complete — every world cataloged!', 'win'); playDiscoveryChime(); return; }
  if (state.hull <= 0) { state.mode = 'gameover'; state.ended = true; state.message = 'Hull breached among the rocks.'; return; }
  if (state.fuel <= 0.01 && Math.hypot(state.ship.vx, state.ship.vy) < 4) { state.mode = 'gameover'; state.ended = true; state.message = 'Drifting dark with empty tanks.'; }
}
export function updateFlight(state, input, dt) {
  const ship = state.ship; const thrust = thrustVector(input);
  ship.thrusting = thrust.active && state.fuel > 0;
  if (ship.thrusting) {
    ship.vx += thrust.x * CONFIG.thrustAccel * dt; ship.vy += thrust.y * CONFIG.thrustAccel * dt;
    state.fuel = Math.max(0, state.fuel - CONFIG.thrustFuelPerSecond * dt); ship.flame = 1;
    ship.angle = Math.atan2(thrust.y, thrust.x);
  } else if (input.mouseDown || input.isDown('ShiftLeft')) {
    ship.angle = Math.atan2(input.mouseY - 360, input.mouseX - 480);
  } else ship.flame = Math.max(0, ship.flame - dt * 6);
  ship.vx *= CONFIG.driftDamping; ship.vy *= CONFIG.driftDamping;
  ship.x += ship.vx * dt; ship.y += ship.vy * dt;
  ship.x = Math.max(30, Math.min(CONFIG.worldWidth - 30, ship.x)); ship.y = Math.max(30, Math.min(CONFIG.worldHeight - 30, ship.y));
  state.scanning = (input.isDown('Space') || input.mouseDown) && state.fuel > 0;
  if (state.scanning) {
    state.fuel = Math.max(0, state.fuel - CONFIG.scanFuelPerSecond * dt); state.scanPulse = (state.scanPulse + dt * 90) % CONFIG.scanRadius;
    const { planet, distance } = nearestPlanet(state.world, ship.x, ship.y);
    if (planet && distance < CONFIG.scanRadius + planet.radius && !planet.scanned) {
      planet.scanned = true; state.cataloged++; state.cores += 2;
      addLog(state, `Scanned ${planet.name}: ${planet.biome.label}, ${planet.hazard}.`, 'scan'); addLog(state, `${planet.flavor}. +2 data cores.`, 'find'); playDiscoveryChime();
    }
  }
  for (const rock of state.world.asteroids) {
    rock.x += rock.vx * dt; rock.y += rock.vy * dt;
    if (state.hitCooldown <= 0 && Math.hypot(rock.x - ship.x, rock.y - ship.y) < rock.r + CONFIG.shipRadius) {
      state.hull = Math.max(0, state.hull - CONFIG.asteroidDamage); state.hitCooldown = 1.2; state.shake = 8;
      addLog(state, `Asteroid strike! Hull at ${Math.round(state.hull)}%.`, 'danger'); playWarningBuzz();
    }
  }
  state.hitCooldown = Math.max(0, state.hitCooldown - dt);
  const { planet, distance } = nearestPlanet(state.world, ship.x, ship.y);
  if (planet && planet.isGasGiant && distance < planet.radius + 70 && state.fuel < CONFIG.maxFuel) {
    state.fuel = Math.min(CONFIG.maxFuel, state.fuel + CONFIG.gasGiantScoopPerSecond * dt);
    if (Math.floor(state.time * 2) !== Math.floor((state.time - dt) * 2)) state.message = `Scooping fuel at ${planet.name}…`;
  }
  const dockDist = Math.hypot(state.world.station.x - ship.x, state.world.station.y - ship.y);
  if (input.wasPressed('KeyE')) {
    if (dockDist < 95) dockAtStation(state);
    else if (planet && distance < planet.radius + CONFIG.landDistance && !planet.isGasGiant) landOnPlanet(state, planet);
    else state.message = 'Too far to dock or land — close in first.';
  }
  state.camera.x = ship.x - 481; state.camera.y = ship.y - 360;
}
export function dockAtStation(state) {
  if (state.cores >= CONFIG.stationRefuelCores && state.fuel < CONFIG.maxFuel - 5) {
    state.cores -= CONFIG.stationRefuelCores; state.fuel = Math.min(CONFIG.maxFuel, state.fuel + CONFIG.stationFuelPack); state.hull = Math.min(CONFIG.maxHull, state.hull + 18);
    addLog(state, `Lantern Dock: +${CONFIG.stationFuelPack} fuel, hull patched.`, 'find'); playBlip(520, 0.1);
  } else addLog(state, 'Lantern Dock needs 3 cores for a fuel pack.', 'info');
}
export function landOnPlanet(state, planet) {
  state.mode = 'surface'; state.landedPlanet = planet; planet.visited = true;
  state.rover = { x: 460, y: 330, angle: 0 };
  addLog(state, `Landed on ${planet.name} — ${planet.biome.label}.`, 'land'); playBlip(330, 0.12);
}
export function updateSurface(state, input, dt) {
  const rover = state.rover; const move = thrustVector(input);
  rover.x += move.x * CONFIG.surfaceSpeed * dt; rover.y += move.y * CONFIG.surfaceSpeed * dt;
  if (move.active) rover.angle = Math.atan2(move.y, move.x);
  rover.x = Math.max(24, Math.min(936, rover.x)); rover.y = Math.max(74, Math.min(640, rover.y));
  const planet = state.landedPlanet; if (!planet) return;
  for (const site of planet.sites) {
    if (!site.collected && Math.hypot(site.x - rover.x, site.y - rover.y) < 34) {
      site.collected = true;
      if (site.kind === 'artifact') { state.artifacts++; state.cores += CONFIG.artifactValueCores; addLog(state, `Lost artifact recovered on ${planet.name}! (${state.artifacts}/5)`, 'win'); }
      else if (site.kind === 'cache') { state.fuel = Math.min(CONFIG.maxFuel, state.fuel + 12); state.cores += 1; addLog(state, `Supply cache opened on ${planet.name}: +12 fuel.`, 'find'); }
      else { state.samples++; state.cores += CONFIG.sampleValueCores; addLog(state, `Sample gathered on ${planet.name}. Samples: ${state.samples}.`, 'find'); }
      playDiscoveryChime();
    }
  }
  if (input.wasPressed('KeyE') || input.wasPressed('Escape')) { state.mode = 'flight'; addLog(state, `Launched from ${planet.name}. Back to the star map.`, 'land'); }
}
export function updateGame(state, input, dt) {
  state.time += dt; state.dayTimer += dt; state.shake = Math.max(0, state.shake - dt * 14);
  if (state.dayTimer > 45) { state.dayTimer = 0; state.day++; if (state.day > CONFIG.expeditionDays && !state.ended) { state.mode = 'gameover'; state.ended = true; state.message = 'The expedition window closed.'; } }
  if (input.wasPressed('KeyH')) state.showHelp = !state.showHelp;
  if (input.wasPressed('KeyP') || input.wasPressed('Escape') && state.mode === 'flight') { if (state.mode !== 'surface') togglePause(state); }
  if (state.mode === 'flight') updateFlight(state, input, dt);
  else if (state.mode === 'surface') updateSurface(state, input, dt);
  if (state.mode === 'flight' || state.mode === 'surface') checkEndings(state);
}
