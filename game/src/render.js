// VELA DRIFT — map rendering: starfield, orbits, sites, ship, trajectory.
// One job: draw the Reach so a site is a place and the ship is a silhouette
// you know. Panels live in hud.js; this file only draws the space itself.

import { SITES, STAR_NAME, siteById } from './data.js';

// Fixed bearing for each site, so the map is the same every run: the Reach
// is a place you learn, not a shuffle.
const BEARINGS = {
  homestead: -90, kethra: -52, choir: -18, sable: 8, halcyon: 38, ember: 66,
  tarnished: 96, frosthold: 128, glass: 158, albatross: 188, hulk: 218, farlight: 248,
};

export const MAP_SCALE = 25; // pixels per AU on the main chart

// Orbit radius: a fixed inner offset plus a linear term, so the inner worlds
// are not piled on top of the star and the outer ones still fit the frame.
export function orbitRadius(au) {
  return 55 + au * MAP_SCALE;
}

export function siteAngle(siteId) {
  return ((BEARINGS[siteId] ?? 0) * Math.PI) / 180;
}

// Deterministic starfield: seeded so every screenshot of the same scene
// shows the same sky.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function drawStarfield(ctx, rect, seed, time) {
  const rnd = mulberry32(seed);
  ctx.save();
  ctx.fillStyle = '#04060f';
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  // Deep nebula wash: two soft radial glows, cheap and static.
  const glow = (x, y, r, color) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(4,6,15,0)');
    ctx.fillStyle = g;
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  };
  glow(rect.x + rect.w * 0.78, rect.y + rect.h * 0.22, 260, 'rgba(217,95,142,0.10)');
  glow(rect.x + rect.w * 0.15, rect.y + rect.h * 0.8, 240, 'rgba(110,231,255,0.07)');
  for (let i = 0; i < 170; i++) {
    const x = rect.x + rnd() * rect.w;
    const y = rect.y + rnd() * rect.h;
    const r = rnd() * 1.4 + 0.3;
    const tw = 0.55 + 0.45 * Math.sin(time * 1.7 + i * 1.3);
    ctx.globalAlpha = tw * (0.35 + rnd() * 0.6);
    ctx.fillStyle = rnd() > 0.85 ? '#ffe9b0' : '#dfe9ff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function mapCenter(rect) {
  return { x: rect.x + rect.w * 0.5, y: rect.y + rect.h * 0.52 };
}

export function sitePoint(rect, site, scale = MAP_SCALE) {
  const c = mapCenter(rect);
  const a = siteAngle(site.id);
  const r = orbitRadius(site.au);
  void scale;
  return { x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r };
}

export function shipPoint(rect, state, scale = MAP_SCALE) {
  const c = mapCenter(rect);
  let au = state.shipAu;
  let angle;
  if (state.flight) {
    const from = siteById(state.atSiteId);
    const to = siteById(state.flight.toSiteId);
    const p = Math.min(1, state.flight.progress);
    const a0 = siteAngle(from.id);
    const a1 = siteAngle(to.id);
    // Shortest-arc interpolation so the ship swings round the star.
    let d = a1 - a0;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    angle = a0 + d * p;
    au = state.flight.fromAu + (state.flight.toAu - state.flight.fromAu) * p;
  } else {
    const at = siteById(state.atSiteId);
    angle = siteAngle(at.id);
  }
  const r = orbitRadius(au);
  void scale;
  return { x: c.x + Math.cos(angle) * r, y: c.y + Math.sin(angle) * r, angle: angle + Math.PI / 2 };
}

function drawOrbitRings(ctx, rect) {
  const c = mapCenter(rect);
  ctx.save();
  ctx.strokeStyle = 'rgba(140,170,220,0.16)';
  ctx.lineWidth = 1;
  for (const site of SITES) {
    const r = orbitRadius(site.au);
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // The star itself.
  const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 46);
  g.addColorStop(0, '#fff6d8');
  g.addColorStop(0.35, '#ffd27a');
  g.addColorStop(1, 'rgba(255,210,122,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(c.x, c.y, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(c.x, c.y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9d6ee';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(STAR_NAME, c.x + 18, c.y + 26);
  ctx.restore();
}

function drawSite(ctx, rect, site, state) {
  const p = sitePoint(rect, site);
  const visited = state.sitesVisited.includes(site.id);
  const scanned = state.sitesScanned.includes(site.id);
  const selected = state.selectedSiteId === site.id;
  const here = state.atSiteId === site.id;
  ctx.save();
  // Halo for the selected site, so the eye finds the decision first.
  if (selected) {
    ctx.strokeStyle = 'rgba(255,210,122,0.85)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, site.size + 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Body: a filled disc with a darker limb, reads as a planet at a glance.
  const g = ctx.createRadialGradient(p.x - site.size * 0.3, p.y - site.size * 0.3, 1, p.x, p.y, site.size);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.25, site.color);
  g.addColorStop(1, '#0a0f1e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(p.x, p.y, site.size, 0, Math.PI * 2);
  ctx.fill();
  if (site.kind === 'gas giant') {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, site.size + 7, site.size * 0.32, -0.4, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (site.kind === 'derelict dreadnought') {
    // The Hulk is a silhouette, not a ball: a long dark hull with red lights.
    ctx.fillStyle = '#1a1214';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, site.size + 10, site.size * 0.42, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff5a3c';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(p.x + i * 7, p.y + i * 2.5, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Labels: placed radially outward from the dot, so neighbours never stack
  // their names onto each other. Top/bottom sites centre their label;
  // side sites align it away from the star.
  const a = siteAngle(site.id);
  const ox = Math.cos(a);
  const oy = Math.sin(a);
  const tag = `${site.au.toFixed(1)} AU${visited ? (scanned ? ' · SCANNED' : ' · VISITED') : ''}`;
  if (Math.abs(ox) > 0.35) {
    const lx = p.x + ox * (site.size + 10);
    const ly = p.y - 4;
    ctx.textAlign = ox > 0 ? 'left' : 'right';
    ctx.font = `${here ? '700' : '600'} 12px system-ui, sans-serif`;
    ctx.fillStyle = here ? '#ffd27a' : '#dbe6f7';
    ctx.fillText(site.name, lx, ly);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = '#8fa3c8';
    ctx.fillText(tag, lx, ly + 13);
  } else {
    ctx.textAlign = 'center';
    const above = oy < 0;
    ctx.font = `${here ? '700' : '600'} 12px system-ui, sans-serif`;
    ctx.fillStyle = here ? '#ffd27a' : '#dbe6f7';
    ctx.fillText(site.name, p.x, p.y + (above ? -site.size - 6 : site.size + 18));
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = '#8fa3c8';
    ctx.fillText(tag, p.x, p.y + (above ? -site.size - 19 : site.size + 31));
  }
  ctx.restore();
  return p;
}

function drawTrajectory(ctx, rect, state) {
  const from = sitePoint(rect, siteById(state.atSiteId));
  if (!state.flight) {
    // No burn in progress: show the planned leg to the selected site as a
    // dotted line, so the map always shows the next decision.
    const sel = siteById(state.selectedSiteId);
    if (sel && sel.id !== state.atSiteId) {
      const to = sitePoint(rect, sel);
      ctx.save();
      ctx.setLineDash([3, 6]);
      ctx.strokeStyle = 'rgba(255,210,122,0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }
  const to = sitePoint(rect, siteById(state.flight.toSiteId));
  const ship = shipPoint(rect, state);
  ctx.save();
  // Dotted planned leg, solid flown leg: the burn is a line you can read.
  ctx.setLineDash([3, 6]);
  ctx.strokeStyle = 'rgba(255,210,122,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#ffd27a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(ship.x, ship.y);
  ctx.stroke();
  ctx.restore();
}

function drawShip(ctx, rect, state, time) {
  const p = shipPoint(rect, state);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  ctx.scale(1.35, 1.35);
  // Thrust: a flickering flame while burning, a faint drift glow otherwise.
  if (state.flight) {
    const flick = 14 + Math.sin(time * 31) * 4 + Math.random() * 3;
    const g = ctx.createLinearGradient(0, 8, 0, 8 + flick);
    g.addColorStop(0, '#fff3c4');
    g.addColorStop(0.5, '#ffb454');
    g.addColorStop(1, 'rgba(255,90,60,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-4, 8);
    ctx.lineTo(0, 8 + flick);
    ctx.lineTo(4, 8);
    ctx.closePath();
    ctx.fill();
  }
  // The Wayfarer: a dart silhouette with a gold spine, big enough to know.
  ctx.fillStyle = '#e8eefc';
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(7, 8);
  ctx.lineTo(2.5, 5);
  ctx.lineTo(0, 8);
  ctx.lineTo(-2.5, 5);
  ctx.lineTo(-7, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffb454';
  ctx.fillRect(-1, -11, 2, 16);
  ctx.fillStyle = '#6ee7ff';
  ctx.beginPath();
  ctx.arc(0, -4, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Ship tag while flying only, on a dark pill to the LEFT of the ship: the
  // open leg is empty there. Docked, the site's own label says where you are.
  if (state.flight) {
    ctx.save();
    ctx.font = '700 11px system-ui, sans-serif';
    const tag1 = 'ISV WAYFARER';
    const tag2 = `${Math.abs(state.flight.toAu - state.shipAu).toFixed(2)} AU TO GO`;
    const w1 = ctx.measureText(tag1).width;
    const w2 = ctx.measureText(tag2).width;
    const pw = Math.max(w1, w2) + 12;
    const ph = 40;
    const px = p.x - 24 - pw;
    const py = p.y - ph / 2;
    ctx.fillStyle = 'rgba(4,6,15,0.78)';
    ctx.fillRect(px, py, pw, ph);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd27a';
    ctx.fillText(tag1, px + pw / 2, py + 15);
    ctx.fillStyle = '#dbe6f7';
    ctx.fillText(tag2, px + pw / 2, py + 30);
    ctx.restore();
  }
}

function drawOffscreenArrows(ctx, rect, state) {
  // Far sites the frame cannot hold get a named arrow at the edge: the
  // threat and the prize are both measured, even off-screen.
  const c = mapCenter(rect);
  ctx.save();
  ctx.font = '700 11px system-ui, sans-serif';
  for (const site of SITES) {
    const p = sitePoint(rect, site);
    if (p.x > rect.x + 8 && p.x < rect.x + rect.w - 8 && p.y > rect.y + 8 && p.y < rect.y + rect.h - 8) continue;
    if (site.id === state.atSiteId) continue;
    const dx = p.x - c.x;
    const dy = p.y - c.y;
    const len = Math.hypot(dx, dy) || 1;
    const ex = c.x + (dx / len) * (Math.min(rect.w, rect.h) * 0.44);
    const ey = c.y + (dy / len) * (Math.min(rect.w, rect.h) * 0.44);
    const ang = Math.atan2(dy, dx);
    ctx.translate(ex, ey);
    ctx.rotate(ang);
    ctx.fillStyle = site.id === 'hulk' ? '#ff5a3c' : '#8fa3c8';
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-6, -6);
    ctx.lineTo(-6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.rotate(-ang);
    ctx.textAlign = 'center';
    ctx.fillText(`${site.name} ${site.au.toFixed(1)} AU`, 0, -12);
    ctx.translate(-ex, -ey);
  }
  ctx.restore();
}

export function drawMap(ctx, rect, state, time) {
  drawStarfield(ctx, rect, 20261204, time);
  drawOrbitRings(ctx, rect);
  for (const site of SITES) drawSite(ctx, rect, site, state);
  drawTrajectory(ctx, rect, state);
  drawShip(ctx, rect, state, time);
  drawOffscreenArrows(ctx, rect, state);
}
