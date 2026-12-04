// Deterministic screenshot scenes — ?shot=<name>&seed=1 freezes a rich,
// representative moment so every screenshot shows ship, map, planets,
// resource figures and the discovery log in a single frame.
import { addLog } from './game.js';

function seedLog(state, entries) { for (const [text, kind] of entries) addLog(state, text, kind); }
function placeShipNear(state, planetIndex, dx = -230, dy = 110) {
  const p = state.world.planets[planetIndex];
  state.ship.x = p.x + dx; state.ship.y = p.y + dy; state.ship.angle = -0.4; state.ship.flame = 1; state.ship.thrusting = true;
  state.camera.x = state.ship.x - 481; state.camera.y = state.ship.y - 360;
  return p;
}
export function applyShotScene(state, name) {
  const ringed = state.world.planets[5];
  if (name === 'cover') {
    state.mode = 'flight'; state.showTitle = true; state.fuel = 86; state.cores = 14; state.samples = 3; state.artifacts = 2; state.cataloged = 6; state.day = 4;
    for (const p of state.world.planets.slice(0, 7)) p.scanned = true;
    // Living-story staging: the ringed world looms large at centre-right,
    // three distinctly coloured worlds share the frame, an asteroid cluster
    // drifts above, and the ship thrusts toward the ringed world on an arc.
    ringed.radius = 92;
    const violet = state.world.planets[4]; violet.x = ringed.x - 400; violet.y = ringed.y - 90; violet.radius = 40;
    const tealMoon = state.world.planets[6]; tealMoon.x = ringed.x + 215; tealMoon.y = ringed.y - 208; tealMoon.radius = 36;
    const frost = state.world.planets[2]; frost.x = ringed.x + 215; frost.y = ringed.y + 230; frost.radius = 30;
    state.world.asteroids.forEach((rock, i) => {
      if (i < 7) { rock.x = ringed.x - 305 + i * 30; rock.y = ringed.y - 175 + (i % 3) * 24; rock.r = 7 + (i % 4) * 3; }
    });
    placeShipNear(state, 5, -310, 140);
    state.ship.angle = Math.atan2(ringed.y - state.ship.y, ringed.x - state.ship.x); state.ship.flame = 1.3;
    // Ringed world centre-screen at (625, 365); central playfield wide open.
    state.camera.x = ringed.x - 625; state.camera.y = ringed.y - 365;
    seedLog(state, [['Scanned Low Lantern: Violet Mire, glass storms.', 'scan'], ['Sample gathered on Ondine. Samples: 3.', 'find'], ['Landed on Threnody — Ochre Dunes.', 'land'], ['Lost artifact recovered on Ivo! (2/5)', 'win'], ['Asteroid strike! Hull at 91%.', 'danger']]);
  } else if (name === 'flight') {
    state.mode = 'flight'; state.showTitle = false; state.scanning = true; state.scanPulse = 150; state.fuel = 64; state.hull = 82; state.cores = 18; state.samples = 4; state.artifacts = 3; state.cataloged = 7; state.day = 6;
    for (const p of state.world.planets.slice(0, 7)) p.scanned = true; ringed.scanned = false;
    placeShipNear(state, 5, -215, 95);
    // Asteroid belt staged as one textured band crossing the bottom-right
    // corner, tagged so the hull hazard reads at a glance.
    state.world.asteroids.forEach((rock, i) => {
      if (i < 11) { rock.x = ringed.x + 55 + i * 19; rock.y = ringed.y + 300 + i * 11 + (i % 3) * 14; rock.r = 8 + (i % 4) * 3.5; rock.vx = 0; rock.vy = 0; }
    });
    state.beltTag = { x: ringed.x + 168, y: ringed.y + 282 };
    // Two raw signals inside the scan ring resolve with labels, so the scan
    // visibly answers: an artifact signature and a metal-vein return.
    state.scanSignals = [
      { x: state.ship.x + 40, y: state.ship.y - 120, label: '? SIGNAL — Artifact signature', color: '#ffd700' },
      { x: state.ship.x - 88, y: state.ship.y + 118, label: '◆ SIGNAL — Dense metal veins', color: '#7ef0e0' },
    ];
    seedLog(state, [['Scanning Low Lantern — rings detected…', 'scan'], ['Scanned Sable Reach: Teal Shallows, calm skies.', 'scan'], ['Supply cache opened: +12 fuel.', 'find'], ['Lantern Dock: +45 fuel, hull patched.', 'find']]);
  } else if (name === 'surface') {
    const target = state.world.planets[1]; target.scanned = true; target.visited = true;
    state.mode = 'surface'; state.showTitle = false; state.landedPlanet = target; state.fuel = 58; state.cores = 21; state.samples = 5; state.artifacts = 4; state.cataloged = 8; state.day = 7;
    state.artifactBanner = '★ ARTIFACT RECOVERED — 4/5';
    target.sites = [{ id: 0, x: 640, y: 260, kind: 'artifact', collected: false }, { id: 1, x: 300, y: 470, kind: 'sample', collected: false }, { id: 2, x: 760, y: 500, kind: 'cache', collected: false }, { id: 3, x: 180, y: 230, kind: 'sample', collected: false }];
    state.rover = { x: 520, y: 330, angle: -0.4 };
    seedLog(state, [[`Landed on ${target.name} — ${target.biome.label}.`, 'land'], ['Sample gathered — Bright mineral veins.', 'find'], ['Artifact signal strong to the east…', 'scan'], ['Lost artifact recovered! (4/5)', 'win'], ['Rover nominal. Watch the glass storms.', 'info']]);
  } else if (name === 'victory') {
    state.mode = 'victory'; state.showTitle = false; state.ended = true; state.fuel = 37; state.hull = 76; state.cores = 34; state.samples = 11; state.artifacts = 5; state.cataloged = 10; state.day = 11;
    state.highlights = ['Moth Garden — The fifth artifact, home at last.', 'Low Lantern — Rings charted, dock lights green.', 'Pale Cartographer — Frost rivers, fully mapped.'];
    for (const p of state.world.planets) p.scanned = true;
    placeShipNear(state, 2, -240, 100);
    seedLog(state, [['Expedition complete — every world cataloged!', 'win'], ['Fifth artifact recovered on Moth Garden!', 'win'], ['Scanned Pale Cartographer: Frost Hollow.', 'scan'], ['Final sample logged. Samples: 11.', 'find']]);
  }
  return state;
}
export function readShotRequest() {
  const params = new URLSearchParams(window.location.search);
  return { shot: params.get('shot'), seed: Number(params.get('seed') || 1) };
}
