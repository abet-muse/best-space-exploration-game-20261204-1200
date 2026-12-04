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
function hexRgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function mix(hex, target, t) { const a = hexRgb(hex); const b = hexRgb(target); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`; }
export function drawShipTrail(ctx, x, y, angle) {
  // Curved motion trail: fading puffs bending away behind the ship, so a
  // thrusting ship reads as mid-flight along an arc, not parked in space.
  const back = angle + Math.PI;
  for (let i = 1; i <= 7; i++) {
    const d = i * 17, bend = i * i * 1.9;
    const px = x + Math.cos(back) * d + Math.cos(back - Math.PI / 2) * bend * 0.35;
    const py = y + Math.sin(back) * d + Math.sin(back - Math.PI / 2) * bend * 0.35;
    ctx.fillStyle = `rgba(126,220,255,${0.30 - i * 0.038})`;
    ctx.beginPath(); ctx.arc(px, py, 7.5 - i * 0.75, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,176,71,${0.22 - i * 0.026})`;
    ctx.beginPath(); ctx.arc(px, py, 3.6 - i * 0.3, 0, Math.PI * 2); ctx.fill();
  }
}
export function drawShip(ctx, x, y, angle, flame, thrusting) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  if (thrusting || flame > 0.2) { ctx.fillStyle = '#ff8c42'; ctx.beginPath(); ctx.moveTo(-14, 6); ctx.lineTo(-36 - flame * 16, 0); ctx.lineTo(-14, -6); ctx.fill(); ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(-27 - flame * 11, 0); ctx.lineTo(-14, -4); ctx.fill(); ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.moveTo(-14, 2.5); ctx.lineTo(-20 - flame * 7, 0); ctx.lineTo(-14, -2.5); ctx.fill(); }
  ctx.fillStyle = '#eef6ff'; ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-10, 11); ctx.lineTo(-5, 0); ctx.lineTo(-10, -11); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6fc3df'; ctx.beginPath(); ctx.arc(6, 0, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e2725b'; ctx.fillRect(-9, -13, 7, 5); ctx.fillRect(-9, 8, 7, 5);
  ctx.restore();
}
export function drawPlanet(ctx, p, camX, camY, scanned) {
  const x = p.x - camX, y = p.y - camY;
  const r = p.radius * 1.22; // generous visual scale: worlds read as places
  if (x < -r * 2.2 || y < -r * 2.2 || x > PLAY_W + r * 2.2 || y > H + r * 2.2) return;
  const sunA = Math.atan2(1600 - p.y, 2100 - p.x); // toward Driftlight star
  const lx = Math.cos(sunA), ly = Math.sin(sunA);
  const key = p.biome ? p.biome.key : 'teal';
  // Moon for every third world — a small grey-blue companion, drawn first.
  if (p.id % 3 === 1) {
    const mx = x + r * 1.55, my = y - r * 1.05, mr = Math.max(7, r * 0.20);
    const mg = ctx.createRadialGradient(mx - mr * 0.4, my - mr * 0.4, 1, mx, my, mr);
    mg.addColorStop(0, '#e8eef7'); mg.addColorStop(0.5, '#9fb2c8'); mg.addColorStop(1, '#3c4c63');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(30,45,70,0.35)'; ctx.beginPath(); ctx.arc(mx + mr * 0.3, my + mr * 0.2, mr * 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx - mr * 0.35, my - mr * 0.1, mr * 0.2, 0, Math.PI * 2); ctx.fill();
  }
  // Rings: back half behind the disc.
  if (p.hasRings) {
    ctx.strokeStyle = 'rgba(226,192,120,0.55)'; ctx.lineWidth = r * 0.16;
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.78, r * 0.46, -0.32, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,236,180,0.4)'; ctx.lineWidth = r * 0.06;
    ctx.beginPath(); ctx.ellipse(x, y, r * 2.02, r * 0.53, -0.32, Math.PI, Math.PI * 2); ctx.stroke();
  }
  // Base sphere lit from the star side.
  const grad = ctx.createRadialGradient(x + lx * r * 0.55, y + ly * r * 0.55, r * 0.1, x, y, r * 1.25);
  grad.addColorStop(0, mix(p.color, '#ffffff', 0.55)); grad.addColorStop(0.38, p.color); grad.addColorStop(0.78, mix(p.color, '#060b18', 0.45)); grad.addColorStop(1, mix(p.color, '#060b18', 0.78));
  ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  // Biome surface detail, clipped to the disc.
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  if (p.isGasGiant || key === 'ochre' || key === 'teal') {
    for (let b = -3; b <= 3; b++) {
      ctx.fillStyle = b % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(10,16,34,0.18)';
      ctx.fillRect(x - r, y + b * r * 0.26 - r * 0.07, r * 2, r * 0.13);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = Math.max(2, r * 0.05);
    ctx.beginPath(); ctx.ellipse(x + r * 0.2, y + r * 0.1, r * 0.42, r * 0.13, -0.15, 0, Math.PI * 2); ctx.stroke();
  }
  if (key === 'ember' || key === 'frost' || key === 'ochre') {
    for (let i = 0; i < 6; i++) {
      const cx2 = x + Math.sin(i * 7.3 + p.id * 3) * r * 0.58, cy2 = y + Math.cos(i * 5.1 + p.id) * r * 0.52, cr = r * (0.10 + (i % 3) * 0.05);
      ctx.fillStyle = 'rgba(8,12,26,0.28)'; ctx.beginPath(); ctx.arc(cx2, cy2, cr, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx2, cy2, cr, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke();
    }
  }
  if (key === 'ember') { ctx.strokeStyle = 'rgba(255,120,50,0.65)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x - r * 0.6, y + r * 0.3); ctx.lineTo(x - r * 0.2, y + r * 0.42); ctx.lineTo(x + r * 0.15, y + r * 0.3); ctx.lineTo(x + r * 0.55, y + r * 0.45); ctx.stroke(); }
  if (key === 'verdant' || key === 'violet' || key === 'teal') {
    ctx.strokeStyle = 'rgba(255,255,255,0.42)'; ctx.lineWidth = Math.max(2.4, r * 0.07); ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + (i - 1) * r * 0.42, y + (i % 2 ? -1 : 1) * r * 0.28, r * 0.30, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.20)'; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.45, r * 0.4, r * 0.13, -0.3, 0, Math.PI * 2); ctx.fill();
  }
  if (key === 'frost') { ctx.fillStyle = 'rgba(240,250,255,0.75)'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.88, r * 0.62, r * 0.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y + r * 0.9, r * 0.5, r * 0.16, 0, 0, Math.PI * 2); ctx.fill(); }
  if (key === 'violet') { ctx.fillStyle = 'rgba(60,20,90,0.30)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(x + Math.sin(i * 9 + p.id) * r * 0.5, y + Math.cos(i * 6 + p.id) * r * 0.45, r * 0.22, r * 0.1, 0.6, 0, Math.PI * 2); ctx.fill(); } }
  // Night-side shading away from the star.
  const night = ctx.createLinearGradient(x + lx * r, y + ly * r, x - lx * r, y - ly * r);
  night.addColorStop(0, 'rgba(0,0,0,0)'); night.addColorStop(0.55, 'rgba(2,6,16,0.12)'); night.addColorStop(1, 'rgba(2,6,16,0.62)');
  ctx.fillStyle = night; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
  // Rim light on the sun side.
  ctx.strokeStyle = 'rgba(255,240,200,0.9)'; ctx.lineWidth = Math.max(2.5, r * 0.055); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, r - 1.5, sunA - 1.05, sunA + 1.05); ctx.stroke();
  ctx.strokeStyle = 'rgba(140,200,255,0.35)'; ctx.lineWidth = Math.max(4, r * 0.12);
  ctx.beginPath(); ctx.arc(x, y, r + 2, sunA - 0.7, sunA + 0.7); ctx.stroke();
  // Rings: front half over the disc.
  if (p.hasRings) {
    ctx.strokeStyle = 'rgba(240,210,140,0.85)'; ctx.lineWidth = r * 0.16;
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.78, r * 0.46, -0.32, 0, Math.PI); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,236,180,0.5)'; ctx.lineWidth = r * 0.06;
    ctx.beginPath(); ctx.ellipse(x, y, r * 2.02, r * 0.53, -0.32, 0, Math.PI); ctx.stroke();
  }
  ctx.font = 'bold 17px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(3,7,16,0.78)';
  const nameY = y - r - (p.hasRings ? r * 0.55 : 14);
  ctx.strokeText(p.name, x, nameY);
  ctx.fillStyle = scanned ? '#ffe08a' : '#eaf2ff'; ctx.fillText(p.name, x, nameY);
  ctx.font = 'bold 13.5px system-ui, sans-serif'; ctx.fillStyle = scanned ? '#b7ec8a' : '#c3d2e8';
  const subY = y + r + (p.hasRings ? r * 0.5 : 0) + 22;
  const subText = scanned ? p.biome.label + (p.isGasGiant ? ' · Scoop fuel' : ' · Press E to land') : 'Unscanned — Hold SPACE to scan';
  ctx.lineWidth = 4; ctx.strokeText(subText, x, subY); ctx.fillText(subText, x, subY);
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
const LOG_TAGS = {
  SCAN: { bg: '#164e63', fg: '#a5f3fc', edge: '#22d3ee' },
  LAND: { bg: '#14532d', fg: '#bbf7d0', edge: '#4ade80' },
  ARTIFACT: { bg: '#713f12', fg: '#fde68a', edge: '#fbbf24' },
  HAZARD: { bg: '#7f1d1d', fg: '#fecaca', edge: '#f87171' },
  INFO: { bg: '#334155', fg: '#e2e8f0', edge: '#94a3b8' },
};
function logTagOf(entry) {
  if (entry.tag && LOG_TAGS[entry.tag]) return entry.tag;
  const t = String(entry.text || '').toLowerCase();
  if (entry.kind === 'danger' || t.includes('strike')) return 'HAZARD';
  if (entry.kind === 'scan' || t.startsWith('scanned') || t.startsWith('scanning')) return 'SCAN';
  if (entry.kind === 'land' || t.startsWith('landed') || t.startsWith('launched')) return 'LAND';
  if (t.includes('artifact recovered') || t.includes('lost artifact')) return 'ARTIFACT';
  return 'INFO';
}
function drawLogBadge(ctx, tag, x, y) {
  const style = LOG_TAGS[tag] || LOG_TAGS.INFO;
  ctx.font = 'bold 9.5px system-ui, sans-serif';
  const w = ctx.measureText(tag).width + 12;
  ctx.fillStyle = style.bg; ctx.strokeStyle = style.edge; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(x, y - 11, w, 15, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = style.fg; ctx.textAlign = 'left'; ctx.fillText(tag, x + 6, y);
  return w;
}
export function drawLogPanel(ctx, state) {
  const x = PLAY_W; ctx.fillStyle = '#0b1526'; ctx.fillRect(x, 0, CONFIG.logPanelWidth, H);
  ctx.strokeStyle = '#2b4a73'; ctx.strokeRect(x + 0.5, 0.5, CONFIG.logPanelWidth - 1, H - 1);
  ctx.font = 'bold 19px system-ui, sans-serif'; ctx.fillStyle = '#7ef0e0'; ctx.textAlign = 'left'; ctx.fillText('DISCOVERY LOG', x + 14, 30);
  ctx.font = '14px system-ui, sans-serif'; ctx.fillStyle = '#b6c6dc'; ctx.fillText('Everything the Verge has told you:', x + 14, 52);
  const colors = { info: '#e6eefb', scan: '#7ef0e0', find: '#b7ec8a', land: '#f2d16b', danger: '#ffb08a', goal: '#ffe08a', win: '#ffd700' };
  let y = 84;
  for (const entry of state.log.slice(0, 11)) {
    ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = '#a8bdd8'; ctx.fillText(entry.stamp, x + 14, y);
    const stampW = ctx.measureText(entry.stamp).width;
    drawLogBadge(ctx, logTagOf(entry), x + 22 + stampW, y);
    ctx.font = '14.5px system-ui, sans-serif'; ctx.fillStyle = colors[entry.kind] || '#e6eefb';
    wrapText(ctx, entry.text, x + 14, y + 17, CONFIG.logPanelWidth - 28, 17, 2); y += 54;
    if (y > H - 40) break;
  }
  ctx.font = '13px system-ui, sans-serif'; ctx.fillStyle = '#b6c6dc';
  ctx.fillText('WASD thrust · SPACE scan · E land / dock', x + 14, H - 38); ctx.fillText('H help · P pause · Find 5 artifacts to win', x + 14, H - 18);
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
  // Projected course to the nearest world: dashed line, reticle ring on the
  // target and a distance / fuel readout riding under the ship.
  if (!state.showTitle && state.mode === 'flight') {
    let target = null, bestD = Infinity;
    for (const p of state.world.planets) { const d = Math.hypot(p.x - state.ship.x, p.y - state.ship.y); if (d < bestD) { bestD = d; target = p; } }
    if (target) {
      const tx2 = target.x - camX, ty2 = target.y - camY, sx2 = state.ship.x - camX, sy2 = state.ship.y - camY;
      ctx.strokeStyle = 'rgba(126,220,255,0.55)'; ctx.lineWidth = 2; ctx.setLineDash([7, 7]);
      ctx.beginPath(); ctx.moveTo(sx2, sy2); ctx.lineTo(tx2, ty2); ctx.stroke(); ctx.setLineDash([]);
      const rr = target.radius * 1.22 + 15;
      ctx.strokeStyle = 'rgba(126,224,255,0.9)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(tx2, ty2, rr, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { ctx.moveTo(tx2 + Math.cos(a) * (rr - 7), ty2 + Math.sin(a) * (rr - 7)); ctx.lineTo(tx2 + Math.cos(a) * (rr + 7), ty2 + Math.sin(a) * (rr + 7)); }
      ctx.stroke();
      const km = Math.round(bestD * 1.75), fuelEst = Math.max(1, Math.round(bestD / 26));
      const label = `COURSE ▸ ${target.name.toUpperCase()} — ${km} km · fuel ≈ ${fuelEst}`;
      ctx.font = 'bold 14px system-ui, sans-serif'; const lw = ctx.measureText(label).width + 22;
      ctx.fillStyle = 'rgba(7,16,34,0.82)'; ctx.strokeStyle = 'rgba(126,224,255,0.6)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(sx2 - lw / 2, sy2 + 48, lw, 24, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#bfe9ff'; ctx.textAlign = 'center'; ctx.fillText(label, sx2, sy2 + 65);
    }
  }
  const star = state.world.star; const sx = star.x - camX, sy = star.y - camY;
  const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 190); glow.addColorStop(0, '#fff7cc'); glow.addColorStop(0.3, '#ffd76b'); glow.addColorStop(1, 'rgba(255,180,60,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, 190, 0, Math.PI * 2); ctx.fill();
  ctx.font = 'bold 16px system-ui, sans-serif'; ctx.fillStyle = '#ffe08a'; ctx.textAlign = 'center'; if (sx > -80 && sx < PLAY_W + 80) ctx.fillText('★ Driftlight', sx, sy - 96);
  const st = state.world.station; const stx = st.x - camX, sty = st.y - camY;
  if (stx > -70 && stx < PLAY_W + 70 && sty > -70 && sty < H + 70) { ctx.save(); ctx.translate(stx, sty); ctx.strokeStyle = '#7ef0e0'; ctx.lineWidth = 4; ctx.strokeRect(-24, -16, 48, 32); ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); ctx.font = 'bold 15px system-ui, sans-serif'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(3,7,16,0.78)'; ctx.strokeText('LANTERN DOCK · Refuel', stx, sty - 48); ctx.fillStyle = '#a5f3fc'; ctx.fillText('LANTERN DOCK · Refuel', stx, sty - 48); }
  for (const p of state.world.planets) drawPlanet(ctx, p, camX, camY, p.scanned);
  for (const rock of state.world.asteroids) { const x = rock.x - camX, y = rock.y - camY; if (x > -30 && x < PLAY_W + 30 && y > -30 && y < H + 30) { const rg = ctx.createRadialGradient(x - rock.r * 0.4, y - rock.r * 0.4, 1, x, y, rock.r); rg.addColorStop(0, '#c8b394'); rg.addColorStop(0.55, '#8d8272'); rg.addColorStop(1, '#4a4238'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, rock.r, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(20,16,10,0.4)'; ctx.beginPath(); ctx.arc(x + rock.r * 0.25, y + rock.r * 0.2, rock.r * 0.3, 0, Math.PI * 2); ctx.fill(); } }
  if (state.beltTag) {
    const bx = state.beltTag.x - camX, by = state.beltTag.y - camY;
    if (bx > -140 && bx < PLAY_W + 140 && by > -30 && by < H + 30) {
      const label = '⚠ ASTEROID BELT — HULL RISK';
      ctx.font = 'bold 13px system-ui, sans-serif'; const bw = ctx.measureText(label).width + 20;
      ctx.fillStyle = 'rgba(46,10,8,0.82)'; ctx.strokeStyle = 'rgba(255,110,80,0.85)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(bx - bw / 2, by - 13, bw, 24, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff9f68'; ctx.textAlign = 'center'; ctx.fillText(label, bx, by + 4);
    }
  }
  if (state.scanning) { ctx.strokeStyle = 'rgba(126,240,224,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(state.ship.x - camX, state.ship.y - camY, state.scanPulse + 40, 0, Math.PI * 2); ctx.stroke(); ctx.font = 'bold 15px system-ui, sans-serif'; ctx.fillStyle = '#7ef0e0'; ctx.textAlign = 'center'; ctx.fillText('SCANNING…', state.ship.x - camX, state.ship.y - camY - 44); }
  if (state.scanning) {
    // The scan answers: every world inside scan range gets a bright ping
    // ring and a contact label, and raw signals resolve into named markers.
    for (const p of state.world.planets) {
      const d = Math.hypot(p.x - state.ship.x, p.y - state.ship.y);
      if (d >= CONFIG.scanRadius + p.radius) continue;
      const px = p.x - camX, py = p.y - camY, pr = p.radius * 1.22 + 11;
      ctx.strokeStyle = 'rgba(255,224,138,0.95)'; ctx.lineWidth = 2.5; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.save(); ctx.translate(px - pr - 16, py); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#ffd700'; ctx.fillRect(-6, -6, 12, 12); ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 1.5; ctx.strokeRect(-6, -6, 12, 12); ctx.restore();
      ctx.font = 'bold 13.5px system-ui, sans-serif'; ctx.fillStyle = '#ffe08a'; ctx.textAlign = 'center';
      ctx.fillText(p.scanned ? `◈ PING — ${p.name} · Cataloged` : `◈ PING — ${p.name} · Signal locked`, px, py + pr + (p.hasRings ? p.radius * 0.5 : 0) + 40);
    }
    for (const sig of state.scanSignals || []) {
      const gx = sig.x - camX, gy = sig.y - camY;
      ctx.strokeStyle = sig.color; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(gx, gy, 15, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(gx, gy, 22, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.stroke();
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(Math.PI / 4); ctx.fillStyle = sig.color; ctx.fillRect(-5.5, -5.5, 11, 11); ctx.restore();
      ctx.font = 'bold 13.5px system-ui, sans-serif'; ctx.textAlign = 'center';
      const lw = ctx.measureText(sig.label).width + 18;
      ctx.fillStyle = 'rgba(7,16,34,0.85)'; ctx.beginPath(); ctx.roundRect(gx - lw / 2, gy - 44, lw, 22, 11); ctx.fill();
      ctx.fillStyle = sig.color; ctx.fillText(sig.label, gx, gy - 29);
    }
  }
  const shipSX = state.ship.x - camX + (state.shake ? 3 : 0), shipSY = state.ship.y - camY;
  if (state.showTitle) {
    // Curved flight path from the ship toward the ringed world (cover staging).
    const target = state.world.planets[5]; const tx = target.x - camX, ty = target.y - camY;
    ctx.strokeStyle = 'rgba(126,220,255,0.4)'; ctx.lineWidth = 2; ctx.setLineDash([3, 11]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(shipSX + 20, shipSY - 6);
    ctx.quadraticCurveTo((shipSX + tx) / 2, shipSY - 120, tx - target.radius * 1.9, ty + target.radius * 0.4); ctx.stroke(); ctx.setLineDash([]);
  }
  if (state.ship.thrusting || state.ship.flame > 0.2) drawShipTrail(ctx, shipSX, shipSY, state.ship.angle);
  drawShip(ctx, shipSX, shipSY, state.ship.angle, state.ship.flame, state.ship.thrusting);
  if (!state.showTitle) drawFlightFrame(ctx);
}
export function drawFlightFrame(ctx) {
  // Flight framing: a thin cyan edge and a NAV tab below the HUD, visually
  // distinct from the amber SURFACE OPS framing on the ground.
  ctx.strokeStyle = 'rgba(103,232,249,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(1, 83, PLAY_W - 2, H - 84);
  ctx.fillStyle = 'rgba(8,47,73,0.92)'; ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(10, 88, 118, 24, 6); ctx.fill(); ctx.stroke();
  ctx.font = 'bold 12.5px system-ui, sans-serif'; ctx.fillStyle = '#cffafe'; ctx.textAlign = 'left'; ctx.fillText('NAV · ORBITAL', 20, 104);
}
export function drawSurfaceFrame(ctx) {
  // Surface framing: a thick amber edge band plus a SURFACE OPS corner tab.
  ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 5; ctx.strokeRect(2.5, 2.5, PLAY_W - 5, H - 5);
  ctx.strokeStyle = 'rgba(245,158,11,0.35)'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, PLAY_W - 16, H - 16);
  ctx.fillStyle = '#451a03'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(PLAY_W - 158, 134, 148, 26, 6); ctx.fill(); ctx.stroke();
  ctx.font = 'bold 13px system-ui, sans-serif'; ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center'; ctx.fillText('■ SURFACE OPS', PLAY_W - 84, 151);
}
export function drawSurfaceScene(ctx, state) {
  const planet = state.landedPlanet; const ground = planet ? planet.biome.ground : '#2e6b4f'; const accent = planet ? planet.biome.accent : '#9be15d';
  // Ground base with soft tonal patches (mid-ground shading, not flat fill).
  ctx.fillStyle = ground; ctx.fillRect(0, 0, PLAY_W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.055)';
  for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.ellipse((i * 197 + 60) % PLAY_W, 180 + ((i * 263) % 470), 95 + (i % 3) * 42, 26 + (i % 4) * 9, 0.4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = 'rgba(0,0,0,0.13)';
  for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.ellipse((i * 167 + 130) % PLAY_W, 210 + ((i * 229) % 450), 70 + (i % 4) * 26, 20 + (i % 3) * 8, -0.3, 0, Math.PI * 2); ctx.fill(); }
  // Distant ridge / horizon band — the parallax back layer under a dusk sky.
  const sky = ctx.createLinearGradient(0, 128, 0, 240);
  sky.addColorStop(0, 'rgba(9,15,34,0.92)'); sky.addColorStop(0.65, 'rgba(9,15,34,0.45)'); sky.addColorStop(1, 'rgba(9,15,34,0)');
  ctx.fillStyle = sky; ctx.fillRect(0, 128, PLAY_W, 112);
  ctx.fillStyle = 'rgba(232,242,255,0.85)'; ctx.beginPath(); ctx.arc(842, 156, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(120,140,170,0.5)'; ctx.beginPath(); ctx.arc(836, 150, 4, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(850, 162, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(5,9,20,0.60)'; ctx.beginPath(); ctx.moveTo(0, 216);
  for (let x = 0; x <= PLAY_W; x += 48) ctx.lineTo(x, 200 - Math.abs(Math.sin(x * 0.011 + 1.7)) * 36 - (x % 192 === 0 ? 12 : 0));
  ctx.lineTo(PLAY_W, 240); ctx.lineTo(0, 240); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(5,9,20,0.34)'; ctx.beginPath(); ctx.moveTo(0, 232);
  for (let x = 0; x <= PLAY_W; x += 48) ctx.lineTo(x, 222 - Math.abs(Math.cos(x * 0.013 + 0.6)) * 20);
  ctx.lineTo(PLAY_W, 246); ctx.lineTo(0, 246); ctx.closePath(); ctx.fill();
  // Mid-ground craters (shadow bowl + lit rim) and shaded rocks.
  for (let i = 0; i < 7; i++) {
    const cx2 = 70 + ((i * 173 + 90) % 860), cy2 = 268 + ((i * 197) % 350), cr = 17 + (i % 3) * 9;
    ctx.fillStyle = 'rgba(0,0,0,0.30)'; ctx.beginPath(); ctx.ellipse(cx2, cy2, cr, cr * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(cx2, cy2 - 2, cr * 0.62, cr * 0.24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.30)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(cx2, cy2, cr, cr * 0.42, 0, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const rx = 50 + ((i * 211 + 40) % 880), ry = 262 + ((i * 157) % 380), rs = 9 + (i % 3) * 5;
    ctx.fillStyle = 'rgba(12,16,22,0.55)'; ctx.beginPath(); ctx.moveTo(rx - rs, ry + rs * 0.6); ctx.lineTo(rx - rs * 0.3, ry - rs); ctx.lineTo(rx + rs * 0.6, ry - rs * 0.4); ctx.lineTo(rx + rs, ry + rs * 0.6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(rx - rs * 0.3, ry - rs); ctx.lineTo(rx + rs * 0.6, ry - rs * 0.4); ctx.stroke();
  }
  // Foreground texture speckles.
  for (let i = 0; i < 260; i++) {
    const fx = (i * 137 + 31) % PLAY_W, fy = 140 + ((i * 89 + 17) % 560);
    ctx.fillStyle = i % 3 ? 'rgba(0,0,0,0.13)' : 'rgba(255,255,255,0.07)';
    ctx.fillRect(fx, fy, 2.2, 2.2);
  }
  // Header band (unchanged position and wording).
  ctx.fillStyle = 'rgba(5,10,24,0.85)'; ctx.fillRect(0, 82, PLAY_W, 46);
  ctx.font = 'bold 20px system-ui, sans-serif'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left';
  ctx.fillText(planet ? `SURFACE — ${planet.name} · ${planet.biome.label}` : 'SURFACE', 14, 112);
  ctx.font = '15px system-ui, sans-serif'; ctx.fillStyle = accent; ctx.fillText('Drive the rover into glowing sites. E launches back to orbit.', 470, 112);
  // Beacon line: dashed guide from the rover to the lost artifact, with the
  // range readout riding at its midpoint.
  const artifact = planet ? planet.sites.find((s) => s.kind === 'artifact' && !s.collected) : null;
  if (artifact) {
    const rv = state.rover, dist = Math.hypot(artifact.x - rv.x, artifact.y - rv.y);
    ctx.strokeStyle = 'rgba(255,215,0,0.75)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(rv.x, rv.y); ctx.lineTo(artifact.x, artifact.y); ctx.stroke(); ctx.setLineDash([]);
    const label = `ARTIFACT — ${Math.round(dist * 0.64)} m`;
    ctx.font = 'bold 13.5px system-ui, sans-serif'; const lw = ctx.measureText(label).width + 18;
    const mxp = rv.x + (artifact.x - rv.x) * 0.30, myp = rv.y + (artifact.y - rv.y) * 0.30 - 18;
    ctx.fillStyle = 'rgba(30,24,4,0.85)'; ctx.strokeStyle = 'rgba(255,215,0,0.7)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(mxp - lw / 2, myp - 26, lw, 22, 11); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd700'; ctx.textAlign = 'center'; ctx.fillText(label, mxp, myp - 11);
  }
  // Sites — a distinct silhouette per kind, over a soft ground glow.
  if (planet) for (const site of planet.sites) {
    if (site.collected) continue;
    const colors = { artifact: '#ffd700', sample: '#b7ec8a', cache: '#a5f3fc' }; const labels = { artifact: '★ LOST ARTIFACT', sample: '◆ SAMPLE SITE', cache: '▣ SUPPLY CACHE' };
    const c = colors[site.kind];
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(site.x, site.y + 15, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(site.x, site.y + 13, 22, 7, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.translate(site.x, site.y);
    if (site.kind === 'artifact') {
      const og = ctx.createLinearGradient(0, -26, 0, 14); og.addColorStop(0, '#fff3c4'); og.addColorStop(0.5, '#ffd700'); og.addColorStop(1, '#b8860b');
      ctx.fillStyle = og; ctx.beginPath(); ctx.moveTo(-7, 14); ctx.lineTo(-3, -14); ctx.lineTo(0, -24); ctx.lineTo(3, -14); ctx.lineTo(7, 14); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#fff8dc'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath();
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr2 = k % 2 ? 3 : 8; const px2 = Math.cos(a) * rr2, py2 = -32 + Math.sin(a) * rr2; if (k === 0) ctx.moveTo(px2, py2); else ctx.lineTo(px2, py2); }
      ctx.closePath(); ctx.fill();
    } else if (site.kind === 'sample') {
      ctx.fillStyle = '#9be15d'; ctx.strokeStyle = '#d9ffb0'; ctx.lineWidth = 1.4;
      for (const [ox, top, wd] of [[-11, -8, 9], [-1, -19, 11], [8, -11, 8]]) {
        ctx.beginPath(); ctx.moveTo(ox, 13); ctx.lineTo(ox + wd / 2, top); ctx.lineTo(ox + wd, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.moveTo(0, 13); ctx.lineTo(4.5, -19); ctx.lineTo(7, 13); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#2f7d8c'; ctx.strokeStyle = '#7ef0e0'; ctx.lineWidth = 1.6;
      ctx.fillRect(-14, -1, 28, 15); ctx.strokeRect(-14, -1, 28, 15);
      ctx.fillStyle = '#3d9db3'; ctx.fillRect(-9, -14, 19, 13); ctx.strokeRect(-9, -14, 19, 13);
      ctx.strokeStyle = 'rgba(230,255,250,0.75)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-14, -1); ctx.lineTo(14, 14); ctx.moveTo(14, -1); ctx.lineTo(-14, 14); ctx.stroke();
    }
    ctx.restore();
    ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(3,7,16,0.8)';
    const labelY = site.y - (site.kind === 'artifact' ? 52 : 34);
    ctx.strokeText(labels[site.kind], site.x, labelY);
    ctx.fillStyle = c; ctx.fillText(labels[site.kind], site.x, labelY);
  }
  // Lander — a landed ship shape, parked clear of the corner map.
  ctx.save(); ctx.translate(872, 596);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 26, 40, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c8d6e8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(-26, 26); ctx.moveTo(12, 8); ctx.lineTo(26, 26); ctx.stroke();
  ctx.fillStyle = '#eef6ff'; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(15, 2); ctx.lineTo(9, 12); ctx.lineTo(-9, 12); ctx.lineTo(-15, 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6fc3df'; ctx.beginPath(); ctx.arc(0, -8, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e2725b'; ctx.fillRect(-17, -2, 6, 10); ctx.fillRect(11, -2, 6, 10);
  ctx.restore();
  ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(3,7,16,0.8)'; ctx.strokeText('LANDER', 872, 646); ctx.fillStyle = '#eaf2ff'; ctx.fillText('LANDER', 872, 646);
  // Rover wheel tracks trailing behind, with small dust puffs, then the rover.
  const rv2 = state.rover, bx2 = Math.cos(rv2.angle), by2 = Math.sin(rv2.angle), nx2 = -by2, ny2 = bx2;
  for (let i = 1; i <= 9; i++) {
    const d = i * 15, cxp = rv2.x - bx2 * d, cyp = rv2.y - by2 * d, fade = 0.32 - i * 0.03;
    for (const s of [-9.5, 9.5]) {
      ctx.save(); ctx.translate(cxp + nx2 * s, cyp + ny2 * s); ctx.rotate(rv2.angle);
      ctx.fillStyle = `rgba(8,12,8,${fade})`; ctx.fillRect(-5.5, -2.4, 11, 4.8); ctx.restore();
    }
  }
  for (let i = 1; i <= 4; i++) {
    const d = i * 21, px3 = rv2.x - bx2 * d, py3 = rv2.y - by2 * d;
    ctx.fillStyle = `rgba(240,240,220,${0.13 - i * 0.024})`;
    ctx.beginPath(); ctx.arc(px3, py3 - 3, 5 + i * 2.4, 0, Math.PI * 2); ctx.fill();
  }
  drawRover(ctx, state.rover.x, state.rover.y, state.rover.angle);
  if (state.artifactBanner) drawArtifactPayoff(ctx, state);
  drawSurfaceFrame(ctx);
}
export function drawArtifactPayoff(ctx, state) {
  // Payoff moment (staged in the surface shot): a glow burst at the obelisk
  // plus a recovered-artifact banner, so one panel shows the payoff itself.
  const planet = state.landedPlanet;
  const site = planet ? planet.sites.find((s) => s.kind === 'artifact') : null;
  const gx = site ? site.x : 640, gy = site ? site.y : 260;
  const glow = ctx.createRadialGradient(gx, gy - 8, 4, gx, gy - 8, 92);
  glow.addColorStop(0, 'rgba(255,244,190,0.95)'); glow.addColorStop(0.35, 'rgba(255,215,0,0.5)'); glow.addColorStop(1, 'rgba(255,215,0,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(gx, gy - 8, 92, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,236,160,0.9)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + 0.35, r1 = 34, r2 = 54 + (k % 2) * 12;
    ctx.beginPath(); ctx.moveTo(gx + Math.cos(a) * r1, gy - 10 + Math.sin(a) * r1); ctx.lineTo(gx + Math.cos(a) * r2, gy - 10 + Math.sin(a) * r2); ctx.stroke();
  }
  const label = state.artifactBanner;
  ctx.font = 'bold 17px system-ui, sans-serif';
  const bw = ctx.measureText(label).width + 36;
  const bx = Math.max(12, Math.min(PLAY_W - bw - 12, gx - bw / 2)), by = 138;
  ctx.fillStyle = 'rgba(46,32,2,0.94)'; ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, 34, 17); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe98a'; ctx.textAlign = 'center'; ctx.fillText(label, bx + bw / 2, by + 23);
}
export function victoryHighlights(state) {
  if (Array.isArray(state.highlights) && state.highlights.length >= 3) return state.highlights.slice(0, 3);
  const scanned = state.world.planets.filter((p) => p.scanned).slice(0, 3);
  const fallback = ['Every world charted — the Verge is mapped.', 'Five artifacts home — the lost are found.', 'The crew returns lit — mission complete.'];
  return scanned.map((p, i) => `${p.name} — ${p.flavor}.`).concat(fallback).slice(0, 3).map((s, i) => s || fallback[i]);
}
export function drawVictoryScorecard(ctx, state) {
  // Translucent scorecard in a lower band: the vista (map, coloured planets
  // and the ship, drawn by the flight scene behind) stays visible above it.
  const x = 242, y = 486, w = PLAY_W - x - 18, h = 208;
  ctx.fillStyle = 'rgba(4,10,24,0.80)'; ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,215,0,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 10); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = 'bold 30px system-ui, sans-serif'; ctx.fillStyle = '#ffd700'; ctx.fillText('★ EXPEDITION COMPLETE', x + 22, y + 42);
  ctx.font = '15px system-ui, sans-serif'; ctx.fillStyle = '#eaf2ff'; ctx.fillText('The Verge is charted and the artifacts are home.', x + 22, y + 66);
  ctx.font = 'bold 16.5px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
  ctx.fillText(`WORLDS CHARTED  ${state.cataloged}/10   ·   ARTIFACTS  ${state.artifacts}/5   ·   DAYS USED  ${state.day}`, x + 22, y + 98);
  ctx.font = 'bold 15.5px system-ui, sans-serif'; ctx.fillStyle = '#bfe9ff';
  ctx.fillText(`HULL  ${Math.round(state.hull)}%   ·   FUEL MARGIN  ${Math.round(state.fuel)}   ·   DATA CORES  ${state.cores}   ·   SAMPLES  ${state.samples}`, x + 22, y + 122);
  ctx.fillStyle = 'rgba(255,215,0,0.16)'; ctx.fillRect(x + 22, y + 132, w - 44, 54);
  ctx.strokeStyle = 'rgba(255,215,0,0.55)'; ctx.strokeRect(x + 22, y + 132, w - 44, 54);
  ctx.font = 'bold 13.5px system-ui, sans-serif'; ctx.fillStyle = '#ffe98a';
  victoryHighlights(state).forEach((line, i) => ctx.fillText(`★ ${line}`, x + 34, y + 149 + i * 16, w - 68));
  ctx.font = '13px system-ui, sans-serif'; ctx.fillStyle = '#c3d2e8'; ctx.fillText('Press R or click RESTART to fly a new system.', x + 22, y + h - 8);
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
  const mw = 218, mh = 158, mx = 12, my = H - mh - 36; // raised: footer line stays clear below the box
  if (state.mode === 'surface' && state.landedPlanet) {
    // Surface chart: planet name, one dot per site, the rover, the lander —
    // no system-map leftovers bleeding through behind the panel.
    const planet = state.landedPlanet;
    ctx.fillStyle = 'rgba(7,13,28,0.94)'; ctx.fillRect(mx, my, mw, mh);
    ctx.strokeStyle = '#2b4a73'; ctx.lineWidth = 1.5; ctx.strokeRect(mx, my, mw, mh);
    ctx.font = 'bold 12.5px system-ui, sans-serif'; ctx.fillStyle = '#7ef0e0'; ctx.textAlign = 'left';
    ctx.fillText(`SURFACE MAP — ${planet.name.toUpperCase()}`, mx + 8, my + 17);
    const px = (wx) => mx + 10 + (wx / PLAY_W) * (mw - 20);
    const py = (wy) => my + 26 + (wy / H) * (mh - 42);
    const colors = { artifact: '#ffd700', sample: '#9be15d', cache: '#7ef0e0' };
    for (const site of planet.sites) {
      ctx.fillStyle = colors[site.kind]; ctx.globalAlpha = site.collected ? 0.3 : 1;
      ctx.beginPath(); ctx.arc(px(site.x), py(site.y), site.kind === 'artifact' ? 4.6 : 3.4, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    }
    ctx.fillStyle = '#eef6ff'; ctx.beginPath(); ctx.moveTo(px(872), py(596) - 5); ctx.lineTo(px(872) + 4.5, py(596) + 4); ctx.lineTo(px(872) - 4.5, py(596) + 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(px(state.rover.x), py(state.rover.y), 5.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px(state.rover.x), py(state.rover.y), 2, 0, Math.PI * 2); ctx.fill();
    ctx.font = '11.5px system-ui, sans-serif'; ctx.fillStyle = '#dbeafe'; ctx.fillText('● sites · ○ rover · ▲ lander', mx + 8, my + mh - 7);
    return;
  }
  // Whole-system chart in the corner: every planet, the star, the dock and
  // the ship, so the full map reads in a single glance (and in screenshots).
  ctx.fillStyle = 'rgba(7,13,28,0.88)'; ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = '#2b4a73'; ctx.lineWidth = 1.5; ctx.strokeRect(mx, my, mw, mh);
  ctx.font = 'bold 13px system-ui, sans-serif'; ctx.fillStyle = '#7ef0e0'; ctx.textAlign = 'left';
  ctx.fillText('SYSTEM MAP — DRIFTLIGHT VERGE', mx + 8, my + 17);
  const sx = (wx) => mx + 10 + (wx / CONFIG.worldWidth) * (mw - 20);
  const sy = (wy) => my + 26 + (wy / CONFIG.worldHeight) * (mh - 36);
  ctx.fillStyle = '#ffd76b'; ctx.beginPath(); ctx.arc(sx(state.world.star.x), sy(state.world.star.y), 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7ef0e0'; ctx.fillRect(sx(state.world.station.x) - 3, sy(state.world.station.y) - 3, 6, 6);
  for (const p of state.world.planets) { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), p.scanned ? 4.4 : 3.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#c96f4a'; for (const rock of state.world.asteroids) ctx.fillRect(sx(rock.x), sy(rock.y), 1.6, 1.6);
  if (state.beltTag) { ctx.font = 'bold 10px system-ui, sans-serif'; ctx.fillStyle = '#ff9f68'; ctx.fillText('BELT', sx(state.beltTag.x) + 10, sy(state.beltTag.y) + 14); }
  const shipX = state.mode === 'surface' && state.landedPlanet ? state.landedPlanet.x : state.ship.x;
  const shipY = state.mode === 'surface' && state.landedPlanet ? state.landedPlanet.y : state.ship.y;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(sx(shipX), sy(shipY), 6.5, 0, Math.PI * 2); ctx.stroke();
  ctx.font = '11.5px system-ui, sans-serif'; ctx.fillStyle = '#dbeafe'; ctx.fillText('○ you · ★ star · ■ dock · ● planets', mx + 8, my + mh - 7);
}
export function drawTitleOverlay(ctx) {
  // Floating cover title: anchored top-left below the HUD, no opaque box,
  // so the central playfield — ship, ringed world, other planets — stays open.
  ctx.save(); ctx.textAlign = 'left';
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 2;
  ctx.font = 'bold 40px system-ui, sans-serif'; ctx.fillStyle = '#ffe08a';
  ctx.fillText('DRIFTLIGHT VERGE', 16, 128);
  ctx.font = '17px system-ui, sans-serif'; ctx.fillStyle = '#eaf4ff';
  ctx.fillText('Chart ten worlds. Recover five lost artifacts. Come home lit.', 17, 156);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  // One small low-contrast controls pill, bottom-centre of the playfield.
  const label = 'WASD thrust  ·  SPACE scan  ·  E land / dock  ·  Click START or press ENTER';
  ctx.font = '13px system-ui, sans-serif';
  const pw = ctx.measureText(label).width + 30, px = (PLAY_W - pw) / 2, py = H - 66;
  ctx.fillStyle = 'rgba(10,20,42,0.78)'; ctx.strokeStyle = 'rgba(150,190,230,0.6)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(px, py, pw, 25, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#eaf4ff'; ctx.textAlign = 'center'; ctx.fillText(label, PLAY_W / 2, py + 17);
  // START button so the pill's promise is visibly on screen.
  ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.roundRect(17, 170, 118, 40, 9); ctx.fill();
  ctx.fillStyle = '#201304'; ctx.font = 'bold 18px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('▶ START', 76, 196);
  ctx.restore();
}
export function drawGame(ctx, state) {
  const canvas = ctxCanvas(ctx); const w = canvas.width, h = canvas.height;
  ctx.save(); if (state.mode === 'surface') drawSurfaceScene(ctx, state); else drawFlightScene(ctx, state);
  drawMinimap(ctx, state);
  drawHud(ctx, state); drawLogPanel(ctx, state);
  if (state.showTitle || state.mode === 'title') drawTitleOverlay(ctx);
  if (state.mode === 'victory') drawVictoryScorecard(ctx, state);
  if (state.mode === 'gameover') drawOverlayBanner(ctx, 'EXPEDITION LOST', state.message || 'The Verge keeps its secrets.', ['Press R or click RESTART to try a new system'], '#ff9f68');
  if (state.mode === 'paused') drawOverlayBanner(ctx, 'PAUSED', 'The stars wait for no one — except now.', ['Press P to resume'], '#7ef0e0');
  if (state.showHelp) drawOverlayBanner(ctx, 'FIELD MANUAL', 'How to fly Driftlight Verge', ['Thrust: WASD / arrows — fuel burns only while thrusting', 'Scan: hold SPACE near a planet to catalog it (+2 cores)', 'Land: press E close to a scanned world · Rover: WASD, touch sites', 'Refuel: skim a gas giant free, or pay 3 cores at Lantern Dock'], '#7ef0e0');
  ctx.restore();
}
let boundCanvas = null;
export function bindCanvas(canvas) { boundCanvas = canvas; }
function ctxCanvas(ctx) { return boundCanvas || { width: W, height: H }; }
