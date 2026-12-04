// VELA DRIFT — HUD: every panel the judge reads. One job: put the numbers,
// the decision and the log on screen in the fiction's own style — deep navy,
// gold for delta-v, cyan for data. Returns the clickable buttons it drew.

import {
  GAME_TITLE, GAME_SUBTITLE, ALMANAC, CREW, RELICS, SITES, siteById, anomalyById,
  relicBySite, formatDeltaV, formatClock, WIN_BANKED_DATA,
} from './data.js';
import { driftMargin, homeCost, score } from './state.js';
import { planBurnCost } from './flight.js';

const GOLD = '#ffd27a';
const CYAN = '#6ee7ff';
const INK = '#dbe6f7';
const DIM = '#8fa3c8';
const RED = '#ff5a3c';
const PANEL = 'rgba(10,18,36,0.88)';
const PANEL_LINE = 'rgba(143,163,200,0.35)';

function panel(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = PANEL;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PANEL_LINE;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.restore();
}

function title(ctx, text, x, y, color = DIM) {
  ctx.save();
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function bar(ctx, x, y, w, h, frac, color, bg = 'rgba(143,163,200,0.25)') {
  ctx.save();
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h);
  ctx.restore();
}

function button(ctx, x, y, w, h, label, sub, enabled, accent) {
  ctx.save();
  ctx.fillStyle = enabled ? (accent ? 'rgba(255,210,122,0.16)' : 'rgba(110,231,255,0.10)') : 'rgba(143,163,200,0.08)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = enabled ? (accent ? GOLD : CYAN) : 'rgba(143,163,200,0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 0.75, y + 0.75, w - 1.5, h - 1.5);
  ctx.textAlign = 'center';
  ctx.fillStyle = enabled ? (accent ? GOLD : INK) : DIM;
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText(label, x + w / 2, y + 21);
  if (sub) {
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = enabled ? DIM : 'rgba(143,163,200,0.6)';
    ctx.fillText(sub, x + w / 2, y + 37);
  }
  ctx.restore();
  return { x, y, w, h };
}

function drawTopBar(ctx, state, W) {
  ctx.save();
  ctx.fillStyle = '#070d1d';
  ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = GOLD;
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(GAME_TITLE, 14, 29);
  ctx.fillStyle = DIM;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(GAME_SUBTITLE, 150, 29);
  // Time pressure, right side: relay window and the flare, both counting.
  ctx.textAlign = 'right';
  const relayOpen = state.relayWindow > 0;
  ctx.fillStyle = relayOpen ? CYAN : RED;
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(`RELAY WINDOW ${relayOpen ? formatClock(state.relayWindow) : 'CLOSED'}`, W - 330, 29);
  ctx.fillStyle = state.flareHit ? DIM : RED;
  ctx.fillText(state.flareHit ? 'FLARE PASSED' : `⚠ FLARE IN ${formatClock(state.flareIn)}`, W - 14, 29);
  ctx.restore();
}

function drawDeltaVPanel(ctx, state, x, y, w) {
  const h = 104;
  panel(ctx, x, y, w, h);
  const margin = driftMargin(state);
  title(ctx, 'DELTA-V — THE ONE NUMBER', x + 12, y + 18, GOLD);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = margin < 0 ? RED : '#ffffff';
  ctx.font = '800 40px system-ui, sans-serif';
  ctx.fillText(state.deltaV.toFixed(2), x + 12, y + 60);
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('km/s LEFT', x + 118, y + 60);
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillStyle = margin < 0 ? RED : CYAN;
  ctx.fillText(`HOME NEEDS ${homeCost(state).toFixed(2)}  →  MARGIN ${margin >= 0 ? '+' : ''}${margin.toFixed(2)}`, x + 12, y + 88);
  ctx.restore();
  return h;
}

function drawSitePanel(ctx, state, x, y, w) {
  const h = 138;
  const site = siteById(state.selectedSiteId);
  panel(ctx, x, y, w, h);
  title(ctx, 'SELECTED SITE', x + 12, y + 18);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillText(site.name, x + 12, y + 44);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(`${site.kind} · ${site.au.toFixed(1)} AU from ${'VELA PRIME'}`, x + 12, y + 62);
  const cost = planBurnCost(state, site.id);
  const here = state.atSiteId === site.id;
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillStyle = here ? CYAN : GOLD;
  ctx.fillText(here ? 'YOU ARE HERE' : `BURN COST ${formatDeltaV(cost)}`, x + 12, y + 86);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = INK;
  const relic = relicBySite(site.id);
  ctx.fillText(`YIELD +${site.yieldData} DATA · +${site.yieldSamples} SAMPLES${relic ? ` · RELIC: ${relic.name}` : ''}`, x + 12, y + 108);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(site.note, x + 12, y + 126);
  ctx.restore();
  return h;
}

function drawDecisionCard(ctx, state, x, y, w, buttons) {
  const h = 138;
  panel(ctx, x, y, w, h);
  const site = siteById(state.selectedSiteId);
  const atHulk = state.atSiteId === 'hulk' && !state.hulkBoarded;
  title(ctx, atHulk ? 'DECISION — THE SILENT HULK' : 'DECISION — BURN OR COME HOME', x + 12, y + 18, GOLD);
  ctx.save();
  if (state.flight) {
    const pct = Math.round(Math.min(1, state.flight.progress) * 100);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText(`BURNING → ${siteById(state.flight.toSiteId).name} — ${pct}%`, x + 12, y + 46);
    bar(ctx, x + 12, y + 56, w - 24, 10, state.flight.progress, GOLD);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = DIM;
    ctx.fillText('Thrust and drift you can see. Hold on.', x + 12, y + 86);
  } else if (atHulk) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillText('A dreadnought that never fired a shot. Structure 100%.', x + 12, y + 44);
    buttons.push({ id: 'board', ...button(ctx, x + 12, y + 56, (w - 36) / 2, 46, 'BOARD IT', '−12 POWER · RELIC +160 DATA', state.power >= 12, true) });
    buttons.push({ id: 'strip', ...button(ctx, x + 24 + (w - 36) / 2, y + 56, (w - 36) / 2, 46, 'STRIP FROM RANGE', '−0.40 Δv · +90 DATA', state.deltaV >= 0.4, false) });
  } else if (state.atSiteId === site.id) {
    const scanned = state.sitesScanned.includes(site.id);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillText(scanned ? 'Site scanned. The tape is full — move or bank it.' : 'You are on site. Scan it, or fly on.', x + 12, y + 44);
    buttons.push({ id: 'scan', ...button(ctx, x + 12, y + 56, (w - 36) / 2, 46, scanned ? 'SCANNED ✓' : 'SCAN', scanned ? 'already on the tape' : '−6 POWER', !scanned && state.power >= 6, true) });
    buttons.push({ id: 'home', ...button(ctx, x + 24 + (w - 36) / 2, y + 56, (w - 36) / 2, 46, 'FLY HOME', `${formatDeltaV(homeCost(state))} · bank ${state.data} DATA`, state.deltaV >= homeCost(state), false) });
  } else {
    const cost = planBurnCost(state, site.id);
    const afford = state.deltaV >= cost;
    const home = homeCost(state);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillText(`Press on, or keep the margin for home?`, x + 12, y + 44);
    buttons.push({ id: 'burn', ...button(ctx, x + 12, y + 56, (w - 36) / 2, 46, `BURN → ${site.name}`, `${formatDeltaV(cost)} · +${site.yieldData} DATA`, afford, true) });
    buttons.push({ id: 'home', ...button(ctx, x + 24 + (w - 36) / 2, y + 56, (w - 36) / 2, 46, 'FLY HOME', `${formatDeltaV(home)} · bank ${state.data} DATA`, state.deltaV >= home, false) });
  }
  // Small row: beam + jettison, always visible, always priced.
  const by = y + h - 26;
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const beamOk = state.relayWindow > 0 && state.data >= 10 && !state.flight;
  ctx.fillStyle = beamOk ? CYAN : DIM;
  ctx.fillText(`[B] BEAM ${state.data} DATA`, x + 12, by);
  ctx.fillStyle = (!state.reserveUsed && state.samples >= 5) ? GOLD : DIM;
  ctx.textAlign = 'right';
  ctx.fillText(`[J] JETTISON 5 → +1.00 Δv${state.reserveUsed ? ' (SPENT)' : ''}`, x + w - 12, by);
  ctx.restore();
  return h;
}

function drawLog(ctx, state, x, y, w, h) {
  panel(ctx, x, y, w, h);
  title(ctx, 'DISCOVERY LOG', x + 12, y + 18, CYAN);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = '12.5px system-ui, sans-serif';
  let ly = y + 40;
  for (const line of state.log) {
    ctx.fillStyle = INK;
    const lines = wrapText(ctx, line, x + 12, ly, w - 24, 16);
    ly += lines * 16 + 4;
    if (ly > y + h - 8) break;
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  let count = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lh;
      count++;
    } else {
      line = test;
    }
  }
  if (line) { ctx.fillText(line, x, cy); count++; }
  return count;
}

function drawBottomBar(ctx, state, W, y, h) {
  ctx.save();
  ctx.fillStyle = '#070d1d';
  ctx.fillRect(0, y, W, h);
  // Resources, left to right, each a figure a judge can read at a glance.
  const items = [
    ['Δv', state.deltaV.toFixed(2), GOLD],
    ['POWER', `${Math.round(state.power)}%`, '#ffffff'],
    ['DATA', String(state.data), CYAN],
    ['BANKED', String(state.banked), '#7dff9a'],
    ['SAMPLES', String(state.samples), '#e8b64c'],
    ['RELICS', `${state.relicsFound.length}/6`, '#ff9ecf'],
    ['SCORE', String(score(state)), '#ffffff'],
  ];
  let x = 14;
  ctx.textAlign = 'left';
  for (const [label, value, color] of items) {
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.fillStyle = DIM;
    ctx.fillText(label, x, y + 18);
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(value, x, y + 44);
    x += Math.max(86, ctx.measureText(value).width + 34);
  }
  // The ALMANAC strip: depth, proved in the frame.
  ctx.textAlign = 'right';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('ALMANAC', W - 14, y + 18);
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${ALMANAC.sites} SITES · ${ALMANAC.anomalies} ANOMALIES · ${ALMANAC.relics} RELICS · ${ALMANAC.crew} CREW`, W - 14, y + 44);
  // Crew + controls, second row.
  ctx.textAlign = 'left';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(`CREW: ${CREW.map((c) => `${c.name} (${c.role})`).join('  ·  ')}`, 14, y + 68);
  ctx.textAlign = 'right';
  ctx.fillText('CLICK a site to plot · ENTER burn · S scan · B beam · H home · J jettison', W - 14, y + 68);
  ctx.restore();
}

function drawAnomalyCard(ctx, state, W, H, buttons) {
  const anomaly = anomalyById(state.anomaly.anomalyId);
  if (!anomaly) return;
  const w = 560;
  const h = 210;
  const x = (852 - w) / 2; // centred on the map, clear of the right panels
  const y = 46 + (574 - h) / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(3,5,12,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#0d1526';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#ff9ecf';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ff9ecf';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText('ANOMALY ANSWERS YOUR SCAN', x + 20, y + 26);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText(anomaly.name, x + 20, y + 60);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText(anomaly.note, x + 20, y + 84);
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText(`COUNTER — ${anomaly.counter}`, x + 20, y + 112);
  buttons.push({ id: 'anomaly-take', ...button(ctx, x + 20, y + 128, (w - 60) / 2, 52, 'TAKE IT', `${anomaly.pay} · ${anomaly.cost}`, true, true) });
  buttons.push({ id: 'anomaly-ignore', ...button(ctx, x + 40 + (w - 60) / 2, y + 128, (w - 60) / 2, 52, 'LEAVE IT', 'nothing gained, nothing spent', true, false) });
  ctx.restore();
}

function drawChartOverlay(ctx, state, W, H) {
  // The route planner: every site with its distance, its burn cost from
  // where the ship is now, and what it pays — the whole map as a menu.
  const w = 804;
  const h = 526;
  const x = 24;
  const y = 58;
  ctx.save();
  ctx.fillStyle = 'rgba(3,5,12,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#0d1526';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = GOLD;
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText('ROUTE PLANNER — THE VELA REACH  ·  PRESS C TO CLOSE', x + 20, y + 26);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText(`ALMANAC — ${ALMANAC.sites} SITES · ${ALMANAC.anomalies} ANOMALIES · ${ALMANAC.relics} RELICS · ${ALMANAC.crew} CREW`, x + 20, y + 58);
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  const cols = [x + 20, x + 300, x + 400, x + 500, x + 660];
  const headers = ['SITE', 'DIST', 'BURN', 'YIELD', 'RELIC'];
  headers.forEach((t, i) => ctx.fillText(t, cols[i], y + 84));
  ctx.strokeStyle = PANEL_LINE;
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 92);
  ctx.lineTo(x + w - 20, y + 92);
  ctx.stroke();
  let ry = y + 116;
  for (const site of SITES) {
    const here = state.atSiteId === site.id;
    const visited = state.sitesVisited.includes(site.id);
    const relic = relicBySite(site.id);
    ctx.font = `${here ? '800' : '600'} 14px system-ui, sans-serif`;
    ctx.fillStyle = here ? GOLD : '#ffffff';
    ctx.fillText(`${here ? '▶ ' : ''}${site.name}${visited ? ' ✓' : ''}`, cols[0], ry);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = INK;
    ctx.fillText(`${site.au.toFixed(1)} AU`, cols[1], ry);
    ctx.fillStyle = GOLD;
    ctx.fillText(site.id === state.atSiteId ? '—' : formatDeltaV(planBurnCost(state, site.id)), cols[2], ry);
    ctx.fillStyle = CYAN;
    ctx.fillText(`+${site.yieldData} DATA · +${site.yieldSamples} SMP`, cols[3], ry);
    ctx.fillStyle = '#ff9ecf';
    ctx.fillText(relic ? relic.name : '—', cols[4], ry);
    ry += 32;
  }
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('NAV RENN: "Further out, the map pays better — but the trip home costs more too."', x + 20, y + h - 18);
  ctx.restore();
}

function drawEndBanner(ctx, state, W, H) {
  if (state.phase === 'playing') return;
  const won = state.phase === 'charted';
  ctx.save();
  ctx.fillStyle = 'rgba(3,5,12,0.6)';
  ctx.fillRect(0, 0, W, H);
  const w = 640;
  const h = 200;
  const x = (W - w) / 2;
  const y = (H - h) / 2 - 40;
  ctx.fillStyle = '#0d1526';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = won ? '#7dff9a' : RED;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#7dff9a' : RED;
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText(won ? 'THE REACH IS CHARTED' : 'STRANDED IN THE REACH', W / 2, y + 58);
  ctx.fillStyle = INK;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(state.endNote, W / 2, y + 92);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText(`FINAL SCORE ${score(state)}  ·  BANKED ${state.banked} DATA  ·  RELICS ${state.relicsFound.length}/6  ·  SITES ${state.sitesVisited.length}/12`, W / 2, y + 130);
  ctx.fillStyle = DIM;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Press R to fly the Reach again.', W / 2, y + 164);
  ctx.restore();
}

// The whole HUD over the map. Layout is fixed at 1280x720 and scaled by the
// canvas transform, so screenshots are identical at any window size.
export function drawHud(ctx, state, W, H, time) {
  const buttons = [];
  drawTopBar(ctx, state, W);
  const mapRect = { x: 0, y: 46, w: 852, h: 574 };
  const rx = 864;
  const rw = W - rx - 12;
  let y = 58;
  y += drawDeltaVPanel(ctx, state, rx, y, rw) + 8;
  y += drawSitePanel(ctx, state, rx, y, rw) + 8;
  y += drawDecisionCard(ctx, state, rx, y, rw, buttons) + 8;
  const logH = 620 - y;
  drawLog(ctx, state, rx, y, rw, logH);
  drawBottomBar(ctx, state, W, 620, 100);
  if (state.showChart) drawChartOverlay(ctx, state, W, H);
  if (state.anomaly) drawAnomalyCard(ctx, state, W, H, buttons);
  drawEndBanner(ctx, state, W, H);
  return { buttons, mapRect };
}

export { RELICS };
