// All drawing for Driftlight Verge — starfield, planets, ship, rover, HUD
// resource bar and the always-visible discovery log panel.
import { CONFIG } from './config.js';
const W = 1280, H = 720, PLAY_W = W - CONFIG.logPanelWidth;

function starfieldStars() {
  const stars = [];
  for (let i = 0; i < 170; i++) stars.push({ x: (i * 173) % 4200, y: (i * 291) % 3200, r: (i % 3) + 0.7, tw: i % 5 });
  return stars;
}
const STARS = starfieldStars();
export function drawShip(ctx, x, y, angle, flame, thrusting) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  if (thrusting || flame > 0.2) { ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.moveTo(-14, 5); ctx.lineTo(-30 - flame * 12, 0); ctx.lineTo(-14, -5); ctx.fill(); ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.moveTo(-14, 3); ctx.lineTo(-22 - flame * 8, 0); ctx.lineTo(-14, -3); ctx.fill(); }
  ctx.fillStyle = '#eef6ff'; ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-10, 11); ctx.lineTo(-5, 0); ctx.lineTo(-10, -11); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6fc3df'; ctx.beginPath(); ctx.arc(6, 0, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e2725b'; ctx.fillRect(-9, -13, 7, 5); ctx.fillRect(-9, 8, 7, 5);
  ctx.restore();
}
export function drawPlanet(ctx, p, camX, camY, scanned) {
  const x = p.x - camX, y = p.y - camY;
  if (x < -110 || y < -110 || x > PLAY_W + 110 || y > H + 110) return;
  if (p.hasRings) { ctx.strokeStyle = 'rgba(240,210,140,0.75)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(x, y, p.radius * 1.65, p.radius * 0.42, -0.35, 0, Math.PI * 2); ctx.stroke(); }
  const grad = ctx.createRadialGradient(x - p.radius * 0.4, y - p.radius * 0.4, 4, x, y, p.radius);
  grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.25, p.color); grad.addColorStop(1, '#101828');
  ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x, y, p.radius, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + Math.sin(i * 7 + p.id) * p.radius * 0.5, y + Math.cos(i * 5 + p.id) * p.radius * 0.45, p.radius * (0.14 + (i % 3) * 0.05), 0, Math.PI * 2); ctx.fill(); }
  if (p.isGasGiant) { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4; for (let b = -1; b <= 1; b++) { ctx.beginPath(); ctx.arc(x, y + b * p.radius * 0.4, p.radius * 0.82, 0.3, Math.PI - 0.3); ctx.stroke(); } }
  ctx.font = 'bold 16px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = scanned ? '#ffe08a' : '#dbeafe'; ctx.fillText(p.name, x, y - p.radius - 14);
  ctx.font = '13px system-ui, sans-serif'; ctx.fillStyle = scanned ? '#9be15d' : '#93a7c4';
  ctx.fillText(scanned ? p.biome.label + (p.isGasGiant ? ' · scoop fuel' : ' · press E to land') : 'unscanned — hold SPACE to scan', x, y + p.radius + 22);
}
export function drawRover(ctx, x, y, angle) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = '#f2d16b'; ctx.fillRect(-17, -11, 34, 22);
  ctx.fillStyle = '#26324a'; ctx.fillRect(2, -7, 12, 14);
  ctx.fillStyle = '#111827'; for (const wy of [-15, 11]) for (const wx of [-14, 6]) { ctx.beginPath(); ctx.arc(wx, wy, 5.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = '#eef6ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(22, -10); ctx.stroke();
  ctx.fillStyle = '#7ef0e0'; ctx.beginPath(); ctx.arc(22, -10, 3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
function bar(ctx, x, y, w, value, max, color, label) {
  ctx.fillStyle = '#1c2942'; ctx.fillRect(x, y, w, 14);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, value / max)), 14);
  ctx.font = 'bold 13px system-ui, sans-serif'; ctx.fillStyle = '#eef6ff'; ctx.textAlign = 'left'; ctx.fillText(label, x, y - 4);
}
export function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(7,13,28,0.92)'; ctx.fillRect(0, 0, PLAY_W, CONFIG.hudHeight + 28);
  ctx.font = 'bold 19px system-ui, sans-serif'; ctx.fillStyle = '#ffe08a'; ctx.textAlign = 'left'; ctx.fillText('DRIFTLIGHT VERGE', 14, 26);
  ctx.font = '15px system-ui, sans-serif'; ctx.fillStyle = '#dbeafe';
  ctx.fillText(`Day ${state.day}/${CONFIG.expeditionDays}   Cataloged ${state.cataloged}/10   Artifacts ${state.artifacts}/5`, 14, 48);
  bar(ctx, 470, 26, 120, state.fuel, CONFIG.maxFuel, '#ffb347', `FUEL ${Math.round(state.fuel)}`);
  bar(ctx, 610, 26, 110, state.hull, CONFIG.maxHull, '#e2725b', `HULL ${Math.round(state.hull)}%`);
  ctx.font = 'bold 16px system-ui, sans-serif'; ctx.fillStyle = '#7ef0e0'; ctx.fillText(`◆ DATA CORES ${state.cores}`, 742, 30);
  ctx.fillStyle = '#9be15d'; ctx.fillText(`▣ SAMPLES ${state.samples}`, 742, 52);
  if (state.message) { ctx.font = '15px system-ui, sans-serif'; ctx.fillStyle = '#ffd9a0'; ctx.fillText(state.message, 14, 74); }
}
export function drawLogPanel(ctx, state) {
  const x = PLAY_W; ctx.fillStyle = '#0b1526'; ctx.fillRect(x, 0, CONFIG.logPanelWidth, H);
  ctx.strokeStyle = '#2b4a73'; ctx.strokeRect(x + 0.5, 0.5, CONFIG.logPanelWidth - 1, H - 1);
  ctx.font = 'bold 19px system-ui, sans-serif'; ctx.fillStyle = '#7ef0e0'; ctx.textAlign = 'left'; ctx.fillText('DISCOVERY LOG', x + 14, 30);
  ctx.font = '14px system-ui, sans-serif'; ctx.fillStyle = '#93a7c4'; ctx.fillText('Everything the Verge has told you:', x + 14, 52);
  const colors = { info: '#dbeafe', scan: '#7ef0e0', find: '#9be15d', land: '#f2d16b', danger: '#ff9f68', goal: '#ffe08a', win: '#ffd700' };
  let y = 84;
  for (const entry of state.log.slice(0, 11)) {
    ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = '#7d90ad'; ctx.fillText(entry.stamp, x + 14, y);
    ctx.font = '14.5px system-ui, sans-serif'; ctx.fillStyle = colors[entry.kind] || '#dbeafe';
    wrapText(ctx, entry.text, x + 14, y + 17, CONFIG.logPanelWidth - 28, 17, 2); y += 54;
    if (y > H - 40) break;
  }
  ctx.font = '13px system-ui, sans-serif'; ctx.fillStyle = '#93a7c4';
  ctx.fillText('WASD thrust · SPACE scan · E land/dock', x + 14, H - 38); ctx.fillText('H help · P pause · Find 5 artifacts to win', x + 14, H - 18);
}
function wrapText(ctx, text, x, y, maxW, lineH, maxLines) {
  const words = text.split(' '); let line = '', lines = 0;
  for (const word of words) { const test = line ? line + ' ' + word : word; if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y + lines * lineH); line = word; lines++; if (lines >= maxLines) return; } else line = test; }
  if (line) ctx.fillText(line, x, y + lines * lineH);
}
export function drawFlightScene(ctx, state) {
  ctx.fillStyle = '#050a18'; ctx.fillRect(0, 0, PLAY_W, H);
  const camX = state.camera.x, camY = state.camera.y;
  // Soft nebula washes give the deep-space backdrop depth and colour.
  const nebulae = [['rgba(88,60,160,0.20)', 300, 210, 300], ['rgba(20,110,130,0.18)', 1500, 900, 380], ['rgba(160,70,90,0.14)', 2600, 400, 320], ['rgba(40,90,170,0.16)', 3300, 1500, 420]];
  for (const [color, nx, ny, nr] of nebulae) { const x = nx - camX * 0.85, y = ny - camY * 0.85; if (x > -nr && x < PLAY_W + nr && y > -nr && y < H + nr) { const g = ctx.createRadialGradient(x, y, 10, x, y, nr); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, nr, 0, Math.PI * 2); ctx.fill(); } }
  for (const s of STARS) { const x = s.x - camX * 0.6, y = s.y - camY * 0.6; if (x > -4 && x < PLAY_W && y > -4 && y < H) { ctx.fillStyle = s.tw % 2 ? '#cfe6ff' : '#7d90ad'; ctx.fillRect(x, y, s.r, s.r); } }
  const star = state.world.star; const sx = star.x - camX, sy = star.y - camY;
  const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 190); glow.addColorStop(0, '#fff7cc'); glow.addColorStop(0.3, '#ffd76b'); glow.addColorStop(1, 'rgba(255,180,60,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, 190, 0, Math.PI * 2); ctx.fill();
  ctx.font = 'bold 16px system-ui, sans-serif'; ctx.fillStyle = '#ffe08a'; ctx.textAlign = 'center'; if (sx > -80 && sx < PLAY_W + 80) ctx.fillText('★ Driftlight', sx, sy - 96);
  const st = state.world.station; const stx = st.x - camX, sty = st.y - camY;
  if (stx > -70 && stx < PLAY_W + 70 && sty > -70 && sty < H + 70) { ctx.save(); ctx.translate(stx, sty); ctx.strokeStyle = '#7ef0e0'; ctx.lineWidth = 4; ctx.strokeRect(-24, -16, 48, 32); ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); ctx.fillStyle = '#7ef0e0'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.fillText('LANTERN DOCK · refuel', stx, sty - 48); }
  for (const p of state.world.planets) drawPlanet(ctx, p, camX, camY, p.scanned);
  ctx.fillStyle = '#9aa7bd'; for (const rock of state.world.asteroids) { const x = rock.x - camX, y = rock.y - camY; if (x > -30 && x < PLAY_W + 30 && y > -30 && y < H + 30) { ctx.beginPath(); ctx.arc(x, y, rock.r, 0, Math.PI * 2); ctx.fill(); } }
  if (state.scanning) { ctx.strokeStyle = 'rgba(126,240,224,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(state.ship.x - camX, state.ship.y - camY, state.scanPulse + 40, 0, Math.PI * 2); ctx.stroke(); ctx.font = 'bold 15px system-ui, sans-serif'; ctx.fillStyle = '#7ef0e0'; ctx.textAlign = 'center'; ctx.fillText('SCANNING…', state.ship.x - camX, state.ship.y - camY - 44); }
  drawShip(ctx, state.ship.x - camX + (state.shake ? 3 : 0), state.ship.y - camY, state.ship.angle, state.ship.flame, state.ship.thrusting);
}
export function drawSurfaceScene(ctx, state) {
  const planet = state.landedPlanet; const ground = planet ? planet.biome.ground : '#2e6b4f'; const accent = planet ? planet.biome.accent : '#9be15d';
  ctx.fillStyle = ground; ctx.fillRect(0, 0, PLAY_W, H);
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.arc((i * 149) % PLAY_W, 90 + ((i * 211) % 540), 18 + (i % 4) * 9, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = 'rgba(5,10,24,0.85)'; ctx.fillRect(0, 82, PLAY_W, 46);
  ctx.font = 'bold 20px system-ui, sans-serif'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left';
  ctx.fillText(planet ? `SURFACE — ${planet.name} · ${planet.biome.label}` : 'SURFACE', 14, 112);
  ctx.font = '15px system-ui, sans-serif'; ctx.fillStyle = accent; ctx.fillText('Drive the rover into glowing sites. E launches back to orbit.', 470, 112);
  if (planet) for (const site of planet.sites) {
    if (site.collected) continue;
    const colors = { artifact: '#ffd700', sample: '#9be15d', cache: '#7ef0e0' }; const labels = { artifact: '★ LOST ARTIFACT', sample: '◆ sample site', cache: '▣ supply cache' };
    ctx.fillStyle = colors[site.kind]; ctx.beginPath(); ctx.arc(site.x, site.y, site.kind === 'artifact' ? 17 : 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = colors[site.kind]; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(site.x, site.y, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(labels[site.kind], site.x, site.y - 34);
  }
  ctx.fillStyle = '#eef6ff'; ctx.beginPath(); ctx.moveTo(120, 560); ctx.lineTo(152, 606); ctx.lineTo(88, 606); ctx.closePath(); ctx.fill();
  ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#dbeafe'; ctx.fillText('LANDER', 120, 626);
  drawRover(ctx, state.rover.x, state.rover.y, state.rover.angle);
}
export function drawOverlayBanner(ctx, title, subtitle, lines, accent = '#ffe08a') {
  ctx.fillStyle = 'rgba(4,8,20,0.62)'; ctx.fillRect(0, 150, PLAY_W, 330);
  ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.strokeRect(90, 176, PLAY_W - 180, 278);
  ctx.textAlign = 'center'; ctx.font = 'bold 46px system-ui, sans-serif'; ctx.fillStyle = accent; ctx.fillText(title, PLAY_W / 2, 248);
  ctx.font = '19px system-ui, sans-serif'; ctx.fillStyle = '#eef6ff'; ctx.fillText(subtitle, PLAY_W / 2, 284);
  ctx.font = '16.5px system-ui, sans-serif'; let y = 322;
  for (const line of lines) { ctx.fillStyle = '#dbeafe'; ctx.fillText(line, PLAY_W / 2, y); y += 26; }
}
export function drawMinimap(ctx, state) {
  // Whole-system chart in the corner: every planet, the star, the dock and
  // the ship, so the full map reads in a single glance (and in screenshots).
  const mw = 218, mh = 158, mx = 12, my = H - mh - 12;
  ctx.fillStyle = 'rgba(7,13,28,0.88)'; ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = '#2b4a73'; ctx.lineWidth = 1.5; ctx.strokeRect(mx, my, mw, mh);
  ctx.font = 'bold 13px system-ui, sans-serif'; ctx.fillStyle = '#7ef0e0'; ctx.textAlign = 'left';
  ctx.fillText('SYSTEM MAP — DRIFTLIGHT VERGE', mx + 8, my + 17);
  const sx = (wx) => mx + 10 + (wx / CONFIG.worldWidth) * (mw - 20);
  const sy = (wy) => my + 26 + (wy / CONFIG.worldHeight) * (mh - 36);
  ctx.fillStyle = '#ffd76b'; ctx.beginPath(); ctx.arc(sx(state.world.star.x), sy(state.world.star.y), 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7ef0e0'; ctx.fillRect(sx(state.world.station.x) - 3, sy(state.world.station.y) - 3, 6, 6);
  for (const p of state.world.planets) { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), p.scanned ? 4.4 : 3.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#9aa7bd'; for (const rock of state.world.asteroids) ctx.fillRect(sx(rock.x), sy(rock.y), 1.6, 1.6);
  const shipX = state.mode === 'surface' && state.landedPlanet ? state.landedPlanet.x : state.ship.x;
  const shipY = state.mode === 'surface' && state.landedPlanet ? state.landedPlanet.y : state.ship.y;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(sx(shipX), sy(shipY), 6.5, 0, Math.PI * 2); ctx.stroke();
  ctx.font = '11.5px system-ui, sans-serif'; ctx.fillStyle = '#dbeafe'; ctx.fillText('○ you · ★ star · ■ dock · ● planets', mx + 8, my + mh - 7);
}
export function drawGame(ctx, state) {
  const canvas = ctxCanvas(ctx); const w = canvas.width, h = canvas.height;
  ctx.save(); if (state.mode === 'surface') drawSurfaceScene(ctx, state); else drawFlightScene(ctx, state);
  drawMinimap(ctx, state);
  drawHud(ctx, state); drawLogPanel(ctx, state);
  if (state.showTitle || state.mode === 'title') drawOverlayBanner(ctx, 'DRIFTLIGHT VERGE', 'Chart ten worlds. Recover five lost artifacts. Come home lit.', ['WASD / arrows — thrust & drift      SPACE — scan      E — land / dock', 'Scoop fuel at gas giants · Trade cores at Lantern Dock · Dodge the belt', 'Click START or press ENTER to launch the expedition'], '#ffe08a');
  if (state.mode === 'victory') drawOverlayBanner(ctx, 'EXPEDITION COMPLETE ★', 'The Verge is charted and the artifacts are home.', [`Final tally — Data cores ${state.cores} · Samples ${state.samples} · Hull ${Math.round(state.hull)}% · Fuel ${Math.round(state.fuel)}`, `Cataloged ${state.cataloged}/10 planets · Artifacts ${state.artifacts}/5 · Days used ${state.day}`, 'Press R or click RESTART to fly a new system'], '#ffd700');
  if (state.mode === 'gameover') drawOverlayBanner(ctx, 'EXPEDITION LOST', state.message || 'The Verge keeps its secrets.', ['Press R or click RESTART to try a new system'], '#ff9f68');
  if (state.mode === 'paused') drawOverlayBanner(ctx, 'PAUSED', 'The stars wait for no one — except now.', ['Press P to resume'], '#7ef0e0');
  if (state.showHelp) drawOverlayBanner(ctx, 'FIELD MANUAL', 'How to fly Driftlight Verge', ['Thrust: WASD / arrows — fuel burns only while thrusting', 'Scan: hold SPACE near a planet to catalog it (+2 cores)', 'Land: press E close to a scanned world · Rover: WASD, touch sites', 'Refuel: skim a gas giant free, or pay 3 cores at Lantern Dock'], '#7ef0e0');
  ctx.restore();
}
let boundCanvas = null;
export function bindCanvas(canvas) { boundCanvas = canvas; }
function ctxCanvas(ctx) { return boundCanvas || { width: W, height: H }; }
