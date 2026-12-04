// VELA DRIFT — game state: resources, position, the discovery log, win/lose.
// One job: hold the truth the renderers draw and the inputs change.

import {
  DELTA_V_START, RELAY_WINDOW_SECONDS, FLARE_AT_SECONDS, WIN_BANKED_DATA,
  JETTISON_SAMPLES, JETTISON_DELTA_V, SITES, HOME_ID, siteById, legCost,
} from './data.js';

export function createInitialState() {
  return {
    // Resources. deltaV is the one number: spent by burns, needed to get home.
    deltaV: DELTA_V_START,
    power: 100,
    data: 0, // unbanked DATA — lost if the relay closes and you never come home
    banked: 0, // banked DATA — the score that wins the game
    samples: 0,
    relicsFound: [],
    sitesVisited: ['homestead'],
    sitesScanned: [],
    // Position and flight.
    atSiteId: HOME_ID,
    shipAu: 0,
    flight: null, // { fromAu, toAu, toSiteId, progress, cost } while burning
    selectedSiteId: 'kethra',
    // Clocks. relayWindow counts down to the beam window closing; flareAt
    // counts down to the solar flare. Both are pressure, not decoration.
    elapsed: 0,
    relayWindow: RELAY_WINDOW_SECONDS,
    flareIn: FLARE_AT_SECONDS,
    flareHit: false,
    // The anomaly card on screen, if one is open: { anomaly, siteId }.
    anomaly: null,
    // Discovery log: newest first, capped so the panel never overflows.
    log: [
      '07:12 — WAYFARER clears HOMESTEAD GATE. Δv 9.40. The Reach is open.',
      '07:11 — NAV RENN: "Further out, the map pays better."',
      '07:10 — RELAY WINDOW opens. Beam DATA home before it closes.',
    ],
    // End state: 'playing' | 'charted' (won) | 'stranded' (lost).
    phase: 'playing',
    endNote: '',
    // Boss state for THE SILENT HULK: structure percent while boarding.
    hulkStructure: 100,
    hulkBoarded: false,
    // One emergency reserve: jettison samples for delta-v, once per game.
    reserveUsed: false,
    // Free-flight nudge from the arrow keys: a small drift offset in AU.
    driftAu: 0,
  };
}

export function logLine(state, text) {
  state.log.unshift(text);
  if (state.log.length > 7) state.log.length = 7;
}

export function currentSite(state) {
  return siteById(state.atSiteId);
}

export function homeCost(state) {
  // Delta-v to fly home from wherever the ship is right now.
  return legCost(state.shipAu, 0);
}

export function driftMargin(state) {
  // The central number: delta-v left after paying the trip home.
  return state.deltaV - homeCost(state);
}

export function score(state) {
  return state.banked + state.relicsFound.length * 150 + state.sitesVisited.length * 25;
}

export function isStranded(state) {
  // Stranded when you cannot pay the trip home and the reserve is spent.
  return state.phase === 'playing' && driftMargin(state) < 0 && state.reserveUsed;
}

export function checkEnd(state) {
  if (state.phase !== 'playing') return;
  if (state.banked >= WIN_BANKED_DATA && state.relicsFound.length >= 6) {
    state.phase = 'charted';
    state.endNote = 'THE REACH IS CHARTED — every relic home, 1,200 DATA banked.';
    logLine(state, 'MISSION COMPLETE — the Vela Reach is charted. Wayfarer, come home.');
    return;
  }
  if (isStranded(state)) {
    state.phase = 'stranded';
    state.endNote = 'STRANDED — not enough Δv to reach home, reserve spent.';
    logLine(state, 'MAYDAY — Δv below the trip home. The Reach keeps the ship.');
  }
}

export function bankData(state, via) {
  if (state.data <= 0) return 0;
  const amount = state.data;
  state.banked += amount;
  state.data = 0;
  logLine(state, `${via}: banked ${amount} DATA. Total banked ${state.banked}.`);
  checkEnd(state);
  return amount;
}

export function jettisonForDeltaV(state) {
  // The priced emergency: 5 samples buy 1.00 Δv, once per game.
  if (state.reserveUsed || state.samples < JETTISON_SAMPLES) return false;
  state.samples -= JETTISON_SAMPLES;
  state.deltaV = Math.round((state.deltaV + JETTISON_DELTA_V) * 100) / 100;
  state.reserveUsed = true;
  logLine(state, `JETTISONED ${JETTISON_SAMPLES} SAMPLES → +${JETTISON_DELTA_V.toFixed(2)} Δv. Reserve spent.`);
  return true;
}

// Advance the mission clocks by dt seconds. Power trickles back near the
// star; the flare hits once when its clock reaches zero.
export function tickClocks(state, dt) {
  if (state.phase !== 'playing') return;
  state.elapsed += dt;
  if (state.relayWindow > 0) state.relayWindow = Math.max(0, state.relayWindow - dt);
  if (!state.flareHit) {
    state.flareIn = Math.max(0, state.flareIn - dt);
    if (state.flareIn <= 0) {
      state.flareHit = true;
      if (state.power < 20) {
        const lost = Math.min(40, state.data);
        state.data -= lost;
        logLine(state, `SOLAR FLARE — array cold, ${lost} DATA burned off the tape.`);
      } else {
        logLine(state, 'SOLAR FLARE — shield held. Array warm, tape intact.');
      }
    }
  }
  // Solar trickle: power regenerates slowly while the ship is not burning.
  if (!state.flight && state.power < 100) {
    state.power = Math.min(100, state.power + dt * 1.5);
  }
}

export function visitableSites() {
  return SITES;
}
