// VELA DRIFT — flight and actions: burns, scans, beams, boarding.
// One job: turn a player's decision into a priced change of state.

import {
  SCAN_POWER_COST, BEAM_MIN_DATA, DELTA_V_MIN_BURN, siteById, anomalyById, legCost, relicBySite, formatDeltaV,
} from './data.js';
import { logLine, homeCost, driftMargin, bankData, checkEnd } from './state.js';

export function planBurnCost(state, siteId) {
  const site = siteById(siteId);
  if (!site) return null;
  let cost = legCost(state.shipAu, site.au);
  // A slingshotted GRAVITY KNOT pays for itself on the next burn only.
  if (state.nextBurnDiscount) cost = Math.max(DELTA_V_MIN_BURN, cost - state.nextBurnDiscount);
  return Math.round(cost * 100) / 100;
}

export function canBurn(state, siteId) {
  if (state.phase !== 'playing' || state.flight) return false;
  const cost = planBurnCost(state, siteId);
  return cost !== null && state.deltaV >= cost && siteId !== state.atSiteId;
}

// Plot and pay for a burn. The ship flies the leg over a few seconds so the
// thrust and drift are visible; the cost is charged up front, like fuel.
export function startBurn(state, siteId) {
  const site = siteById(siteId);
  if (!site || !canBurn(state, siteId)) return false;
  const cost = planBurnCost(state, siteId);
  state.deltaV = Math.round((state.deltaV - cost) * 100) / 100;
  state.nextBurnDiscount = 0; // a slingshot is spent on the burn it buys
  state.flight = {
    fromAu: state.shipAu,
    toAu: site.au,
    toSiteId: siteId,
    progress: 0,
    cost,
    // Longer legs fly longer: 1.6s + 0.35s per AU, so far burns feel far.
    duration: 1.6 + Math.abs(site.au - state.shipAu) * 0.35,
  };
  logLine(state, `BURN ${formatDeltaV(cost)} → ${site.name}. Margin now ${driftMargin(state).toFixed(2)} Δv.`);
  return true;
}

// Advance the flight; on arrival, mark the site visited and open its scan.
export function updateFlight(state, dt) {
  const f = state.flight;
  if (!f) return;
  f.progress += dt / f.duration;
  state.shipAu = f.fromAu + (f.toAu - f.fromAu) * Math.min(1, f.progress);
  if (f.progress >= 1) {
    state.flight = null;
    state.atSiteId = f.toSiteId;
    state.shipAu = f.toAu;
    state.driftAu = 0;
    const site = siteById(f.toSiteId);
    if (!state.sitesVisited.includes(f.toSiteId)) state.sitesVisited.push(f.toSiteId);
    logLine(state, `ARRIVED ${site.name} (${site.au.toFixed(1)} AU). Scan ready — ${site.note}`);
  }
}

// Scan the site you are standing on: costs power, pays DATA + SAMPLES, and
// may surface a relic or an anomaly card the player must answer.
export function scanSite(state, anomalyId) {
  if (state.phase !== 'playing' || state.flight || state.anomaly) return null;
  const site = siteById(state.atSiteId);
  if (!site || site.id === 'homestead' || state.sitesScanned.includes(site.id)) return null;
  if (state.power < SCAN_POWER_COST) {
    logLine(state, 'SCAN FAILED — array needs 6 POWER. Wait for the solar trickle.');
    return null;
  }
  state.power -= SCAN_POWER_COST;
  state.sitesScanned.push(site.id);
  state.data += site.yieldData;
  state.samples += site.yieldSamples;
  const relic = relicBySite(site.id);
  let found = `SCAN ${site.name}: +${site.yieldData} DATA, +${site.yieldSamples} SAMPLES.`;
  if (relic && !state.relicsFound.includes(relic.id)) {
    state.relicsFound.push(relic.id);
    found += ` RELIC RECOVERED — ${relic.name}.`;
  }
  logLine(state, found);
  // A named anomaly answers the scan, with a priced choice on its card.
  if (anomalyId) {
    state.anomaly = { anomalyId, siteId: site.id };
  }
  checkEnd(state);
  return site;
}

// Answer the open anomaly card. choice is 'take' (pay the cost, take the
// pay) or 'ignore' (walk away, nothing gained, nothing spent).
export function answerAnomaly(state, choice) {
  if (!state.anomaly) return false;
  const anomaly = anomalyById(state.anomaly.anomalyId);
  if (!anomaly) { state.anomaly = null; return false; }
  if (choice === 'take') {
    applyAnomalyPay(state, anomaly);
    logLine(state, `${anomaly.name} — ${anomaly.counter}: ${anomaly.pay} (${anomaly.cost}).`);
  } else {
    logLine(state, `${anomaly.name} — left alone. The Reach keeps its secret.`);
  }
  state.anomaly = null;
  checkEnd(state);
  return true;
}

function applyAnomalyPay(state, anomaly) {
  // Each anomaly's pay is applied by its id: the numbers on the card are
  // the numbers the game charges, never a surprise.
  switch (anomaly.id) {
    case 'whisper': state.data += 120; state.power = Math.max(0, state.power - 6); break;
    case 'knot': state.power = Math.max(0, state.power - 8); state.nextBurnDiscount = 0.3; break;
    case 'ion': state.power = Math.max(0, state.power - 12); break;
    case 'echo': state.data += 90; state.power = Math.max(0, state.power - 4); break;
    case 'dark': state.samples += 2; state.deltaV = Math.max(0, Math.round((state.deltaV - 0.2) * 100) / 100); break;
    case 'choir2': state.data += 70; state.power = Math.max(0, state.power - 5); break;
    case 'cold': state.power = Math.max(0, state.power - 10); break;
    case 'mirror': state.data += 110; state.power = Math.max(0, state.power - 7); break;
    case 'void': state.samples += 3; state.power = Math.max(0, state.power - 9); break;
    default: break;
  }
}

// Beam unbanked DATA home over the relay. Free, but only while the relay
// window is open — after it closes, only flying home banks DATA.
export function beamHome(state) {
  if (state.phase !== 'playing' || state.flight) return 0;
  if (state.relayWindow <= 0) {
    logLine(state, 'BEAM FAILED — relay window closed. Fly home to bank DATA.');
    return 0;
  }
  if (state.data < BEAM_MIN_DATA) {
    logLine(state, `BEAM NEEDS ${BEAM_MIN_DATA} DATA on the tape. Scan something first.`);
    return 0;
  }
  return bankData(state, 'BEAM');
}

// Fly home: a burn like any other, then docking banks the tape on arrival.
export function flyHome(state) {
  if (state.atSiteId === 'homestead') {
    return bankData(state, 'DOCKED');
  }
  return startBurn(state, 'homestead');
}

// The Silent Hulk: board it (costs power, risks structure, yields its relic
// and a big DATA haul) or strip it from range (costs delta-v, smaller haul).
export function boardHulk(state) {
  if (state.phase !== 'playing' || state.atSiteId !== 'hulk' || state.flight) return false;
  if (state.power < 12) {
    logLine(state, 'BOARDING NEEDS 12 POWER. The Hulk waits.');
    return false;
  }
  state.power -= 12;
  state.hulkBoarded = true;
  state.hulkStructure = 68;
  state.data += 160;
  const relic = relicBySite('hulk');
  if (relic && !state.relicsFound.includes(relic.id)) {
    state.relicsFound.push(relic.id);
    logLine(state, `BOARDED THE SILENT HULK — structure 68%. RELIC: ${relic.name}. +160 DATA.`);
  } else {
    logLine(state, 'BOARDED THE SILENT HULK — structure 68%. +160 DATA.');
  }
  checkEnd(state);
  return true;
}

export function stripHulk(state) {
  if (state.phase !== 'playing' || state.atSiteId !== 'hulk' || state.flight) return false;
  if (state.deltaV < 0.4) {
    logLine(state, 'STRIP NEEDS 0.40 Δv to hold station. Too poor to strip.');
    return false;
  }
  state.deltaV = Math.round((state.deltaV - 0.4) * 100) / 100;
  state.data += 90;
  logLine(state, `STRIPPED THE HULK from range — 0.40 Δv, +90 DATA. Its relic stays aboard.`);
  checkEnd(state);
  return true;
}

export { homeCost };
