// VELA DRIFT — input: mouse clicks on the map and the HUD buttons, plus the
// keyboard. One job: turn a click or a key into one named game action.

import { SITES, siteById } from './data.js';
import { startBurn, scanSite, beamHome, flyHome, answerAnomaly, boardHulk, stripHulk } from './flight.js';
import { jettisonForDeltaV } from './state.js';
import { sitePoint } from './render.js';

// A click on the map selects the nearest site within its hit radius; a click
// on a HUD button runs that button. Buttons win over the map.
export function handleClick(state, x, y, buttons, mapRect, onAction) {
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      runButton(state, b.id, onAction);
      return;
    }
  }
  if (x < mapRect.x || x > mapRect.x + mapRect.w || y < mapRect.y || y > mapRect.y + mapRect.h) return;
  let best = null;
  let bestD = 34;
  for (const site of SITES) {
    const p = sitePoint(mapRect, site);
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) { bestD = d; best = site; }
  }
  if (best) {
    state.selectedSiteId = best.id;
    onAction('select', best.name);
  }
}

function runButton(state, id, onAction) {
  switch (id) {
    case 'burn': {
      const ok = startBurn(state, state.selectedSiteId);
      onAction('burn', ok ? 'burn started' : 'burn refused');
      break;
    }
    case 'home': {
      const ok = flyHome(state);
      onAction('home', ok !== false ? 'flying home' : 'cannot fly home');
      break;
    }
    case 'scan': {
      // A scan sometimes answers with an anomaly: pick one deterministically
      // from the site, so the same site always answers the same way.
      const site = siteById(state.atSiteId);
      const anomalyIds = ['whisper', 'knot', 'ion', 'echo', 'dark', 'choir2', 'cold', 'mirror', 'void'];
      const pick = site ? anomalyIds[(site.au * 10) % anomalyIds.length] : null;
      const got = scanSite(state, pick);
      onAction('scan', got ? `scanned ${got.name}` : 'scan refused');
      break;
    }
    case 'board': {
      const ok = boardHulk(state);
      onAction('board', ok ? 'boarded the Hulk' : 'boarding refused');
      break;
    }
    case 'strip': {
      const ok = stripHulk(state);
      onAction('strip', ok ? 'stripped the Hulk' : 'strip refused');
      break;
    }
    case 'anomaly-take': {
      answerAnomaly(state, 'take');
      onAction('anomaly', 'took the anomaly');
      break;
    }
    case 'anomaly-ignore': {
      answerAnomaly(state, 'ignore');
      onAction('anomaly', 'left the anomaly');
      break;
    }
    default: break;
  }
}

// Keyboard: arrows nudge the ship's drift, the letters run the priced
// actions, R restarts after an ending. Returns true when the key did work.
export function handleKey(state, key, onAction) {
  const k = key.toLowerCase();
  if (state.phase !== 'playing') {
    if (k === 'r') { onAction('restart', 'new run'); return 'restart'; }
    return null;
  }
  if (state.anomaly) {
    if (k === 'z' || k === 'enter') { answerAnomaly(state, 'take'); onAction('anomaly', 'took the anomaly'); return 'anomaly'; }
    if (k === 'x' || k === 'escape') { answerAnomaly(state, 'ignore'); onAction('anomaly', 'left the anomaly'); return 'anomaly'; }
    return null;
  }
  switch (k) {
    case 'enter': case ' ': {
      if (state.atSiteId === state.selectedSiteId) {
        const site = siteById(state.atSiteId);
        const anomalyIds = ['whisper', 'knot', 'ion', 'echo', 'dark', 'choir2', 'cold', 'mirror', 'void'];
        const pick = site ? anomalyIds[(site.au * 10) % anomalyIds.length] : null;
        scanSite(state, pick);
      } else {
        startBurn(state, state.selectedSiteId);
      }
      onAction('key', k);
      return k;
    }
    case 's': {
      const site = siteById(state.atSiteId);
      const anomalyIds = ['whisper', 'knot', 'ion', 'echo', 'dark', 'choir2', 'cold', 'mirror', 'void'];
      const pick = site ? anomalyIds[(site.au * 10) % anomalyIds.length] : null;
      scanSite(state, pick);
      onAction('scan', 'scan key');
      return 'scan';
    }
    case 'b': beamHome(state); onAction('beam', 'beam key'); return 'beam';
    case 'h': flyHome(state); onAction('home', 'home key'); return 'home';
    case 'j': jettisonForDeltaV(state); onAction('jettison', 'jettison key'); return 'jettison';
    case 'c': state.showChart = !state.showChart; onAction('chart', state.showChart ? 'chart open' : 'chart closed'); return 'chart';
    case 'arrowup': case 'arrowdown': case 'arrowleft': case 'arrowright': {
      // A nudge is drift, not a burn: it moves the ship's marker a touch
      // and costs nothing, so the keys always answer.
      state.driftAu = Math.max(-0.15, Math.min(0.15, state.driftAu + (k === 'arrowup' || k === 'arrowright' ? 0.02 : -0.02)));
      onAction('nudge', k);
      return 'nudge';
    }
    default: return null;
  }
}
